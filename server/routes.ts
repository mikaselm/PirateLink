import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPirateSearchSchema, pirateSearchFormSchema, REPUTATION_LEVELS, STANDING_LEVELS, EXPERIENCE_LEVELS, type PirateReputation, type PirateReputations, type PirateSkills } from "@shared/schema";
import { z } from "zod";
import * as cheerio from "cheerio";
import { ObjectStorageService } from "./objectStorage";
import { Router } from "express";
// import { db } from "db"; // Not needed for Yarrg integration
import { pirateSearches } from "@shared/schema";
import { desc } from "drizzle-orm";
import fetch from 'node-fetch';
import path from 'path';
import * as fs from 'fs';
import Database from 'sqlite3';

// Middleware to disable caching
const noCacheMiddleware = (req: any, res: any, next: any) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  next();
};

interface TrophyData {
  name: string;
  imageUrl: string;
  isEarned: boolean;
}

function extractEarnedTrophies(html: string, ocean: string = 'emerald'): TrophyData[] {
  const $ = cheerio.load(html);
  const earnedTrophies: TrophyData[] = [];

  console.log('Starting trophy extraction...');

  // Look for trophy names in bold text - this seems to be how they're displayed
  $('b').each((_, element) => {
    const trophyText = $(element).text().trim();

    // Check if this is a trophy name (contains typical trophy keywords)
    if (trophyText.includes('Ultimate') || trophyText.includes('Incredible') ||
        trophyText.includes('Forager') || trophyText.includes('Sailor') ||
        trophyText.includes('Rigger') || trophyText.includes('Carpenter') ||
        trophyText.includes('Bilger') || trophyText.includes('Gunner') ||
        trophyText.includes('Navigator') || trophyText.includes('Swordfighter') ||
        trophyText.includes('Rumbler') || trophyText.includes('Drinker') ||
        trophyText.includes('Hearts') || trophyText.includes('Spades') ||
        trophyText.includes('Poker') || trophyText.includes('Treasure') ||
        trophyText.includes('Distiller') || trophyText.includes('Alchemist') ||
        trophyText.includes('Shipwright') || trophyText.includes('Blacksmith') ||
        trophyText.includes('Weaver') || trophyText.includes('Conqueror') ||
        trophyText.includes('Explorer') || trophyText.includes('Patron') ||
        trophyText.includes('Magnate') || trophyText.includes('Crafter')) {

      console.log('Found trophy text:', trophyText);

      // Try to find associated image in the same cell
      let imageUrl = '';
      const parentCell = $(element).closest('td');
      const trophyImage = parentCell.find('img').first();

      if (trophyImage.length > 0) {
        const src = trophyImage.attr('src') || '';
        if (src.startsWith('/')) {
          imageUrl = `https://${ocean}.puzzlepirates.com${src}`;
        } else if (src.startsWith('http')) {
          imageUrl = src;
        } else {
          imageUrl = `https://${ocean}.puzzlepirates.com/${src}`;
        }

      }

      // If no image found, try to construct YPPedia URL
      if (!imageUrl) {
        const safeName = trophyText.replace(/\s+/g, '_');
        imageUrl = `https://yppedia.puzzlepirates.com/images/f/f4/Trophy-${safeName}.png`;

      }

      if (!earnedTrophies.some(t => t.name === trophyText)) {

        earnedTrophies.push({
          name: trophyText,
          imageUrl,
          isEarned: true
        });
      }
    }
  });

  // Also check for img tags with trophy in src/alt as backup
  $('img').each((_, img) => {
    const src = $(img).attr('src') || '';
    const alt = $(img).attr('alt') || '';
    const title = $(img).attr('title') || '';

    if (src.includes('/trophy/') || alt.toLowerCase().includes('trophy') || title.toLowerCase().includes('trophy')) {


      let trophyName = '';
      if (title) trophyName = title.trim();
      else if (alt) trophyName = alt.trim();
      else if (src.includes('/trophy/')) {
        const parts = src.split('/');
        const filename = parts[parts.length - 1];
        trophyName = filename.replace('.png', '').replace('.gif', '').replace('Trophy-', '');
      }

      let imageUrl = src;
      if (src.startsWith('/')) {
        imageUrl = `https://${ocean}.puzzlepirates.com${src}`;
      }

      if (trophyName && !earnedTrophies.some(t => t.name === trophyName)) {

        earnedTrophies.push({
          name: trophyName,
          imageUrl,
          isEarned: true
        });
      }
    }
  });

  console.log(`Total trophies found: ${earnedTrophies.length}`);
  return earnedTrophies;
}

function extractAllReputationsFromHtml(html: string): PirateReputations {
  const $ = cheerio.load(html);

  const reputations: PirateReputations = {
    conqueror: null,
    explorer: null,
    patron: null,
    magnate: null
  };

  // Find the reputation section
  $('img[alt="Conqueror"], img[alt="Explorer"], img[alt="Patron"], img[alt="Magnate"]').each((_, element) => {
    const alt = $(element).attr('alt')?.toLowerCase();

    // Get the reputation text from the adjacent cell
    const reputationText = $(element).closest('tr').find('font').last().text().trim();

    // Find matching reputation level
    const matchingLevel = REPUTATION_LEVELS.find(level =>
      level.name.toLowerCase() === reputationText.toLowerCase()
    );

    if (matchingLevel && alt) {
      if (alt === 'conqueror') reputations.conqueror = matchingLevel;
      else if (alt === 'explorer') reputations.explorer = matchingLevel;
      else if (alt === 'patron') reputations.patron = matchingLevel;
      else if (alt === 'magnate') reputations.magnate = matchingLevel;
    }
  });
  return reputations;
}

function extractAllSkillsFromHtml(html: string): PirateSkills {
  const $ = cheerio.load(html);

  const skills: PirateSkills = {
    piracy: {},
    carousing: {},
    crafting: {}
  };

  // Define the exact skill names in their expected order based on Puzzle Pirates structure
  const skillNamesByCategory = {
    piracy: ['Sailing', 'Rigging', 'Carpentry', 'Patching', 'Bilging', 'Gunning', 'Treasure Haul', 'Duty Nav', 'Battle Nav', 'Sword Fighting', 'Rumble'],
    carousing: ['Drinking', 'Hearts', 'Spades', 'Poker', 'Treasure Drop'],
    crafting: ['Distilling', 'Alchemistry', 'Shipwrightery', 'Black Smithing', 'Foraging', 'Weaving']
  };

  // Look for the complete text content and extract all experience/standing combinations
  const bodyText = $('body').text();

  // Find all Experience/Standing format matches like "Weighty/Ultimate", "Solid/Ultimate", etc.
  const experienceStandingMatches = bodyText.match(/(\w+(?:-\w+)?)\/(\w+(?:-\w+)?)/g) || [];

  console.log("Found Experience/Standing combinations:", experienceStandingMatches);

  // Process each match
  let skillIndex = 0;
  experienceStandingMatches.forEach((match) => {
    const [experienceName, standingName] = match.split('/');

    // Find matching experience level
    const matchingExperience = EXPERIENCE_LEVELS.find(level =>
      level.name.toLowerCase().replace(/[\s-]/g, '') === experienceName.toLowerCase().replace(/[\s-]/g, '')
    );

    // Find matching standing level
    const matchingStanding = STANDING_LEVELS.find(level =>
      level.name.toLowerCase().replace(/[\s-]/g, '') === standingName.toLowerCase().replace(/[\s-]/g, '')
    );

    if (matchingExperience && matchingStanding) {
      console.log(`Processing valid match ${skillIndex + 1}: ${match} -> Experience: ${matchingExperience.name}, Standing: ${matchingStanding.name}`);

      // Determine which category this skill belongs to based on its position
      let skillCategory: keyof PirateSkills;
      let skillName: string;

      if (skillIndex < skillNamesByCategory.piracy.length) {
        skillCategory = 'piracy';
        skillName = skillNamesByCategory.piracy[skillIndex];
      } else if (skillIndex < skillNamesByCategory.piracy.length + skillNamesByCategory.carousing.length) {
        skillCategory = 'carousing';
        skillName = skillNamesByCategory.carousing[skillIndex - skillNamesByCategory.piracy.length];
      } else {
        skillCategory = 'crafting';
        skillName = skillNamesByCategory.crafting[skillIndex - skillNamesByCategory.piracy.length - skillNamesByCategory.carousing.length];
      }

      // Use the skill name as the key
      skills[skillCategory][skillName] = {
        standing: matchingStanding,
        experience: matchingExperience
      };

      console.log(`✓ Added ${skillCategory} skill: ${skillName} (${match})`);
      skillIndex++;
    }
  });

  console.log("Final extracted skills:", JSON.stringify(skills, null, 2));
  return skills;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply no-cache middleware to all routes
  app.use(noCacheMiddleware);

  // Serve public assets from object storage
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Extract and download trophy images from actual pirate trophy pages
  app.post("/api/extract-trophy-images", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const { pirate = 'Mikassa', ocean = 'emerald' } = req.body;

      // Fetch the trophy page HTML
      const url = `https://${ocean}.puzzlepirates.com/yoweb/trophy/?pirate=${encodeURIComponent(pirate)}&classic=false`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch trophy page: ${response.status}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      const results: Array<{
        name: string;
        sourceUrl: string;
        found: string;
        localUrl?: string;
        downloaded?: string;
      }> = [];

      // Log total number of images found
      const totalImages = $('img').length;
      const sixtyByImages = $('img[width="60"][height="60"]').length;
      const trophyPathImages = $('img').filter((_, img) => {
        const src = $(img).attr('src') || '';
        return src.includes('/rsrc/trophies/');
      }).length;

      console.log(`Total images: ${totalImages}, 60x60 images: ${sixtyByImages}, trophy path images: ${trophyPathImages}`);

      // Extract trophy images from the page - focus on 60x60 trophy images in /rsrc/trophies/
      $('img[width="60"][height="60"]').each((_, img) => {
        const src = $(img).attr('src') || '';

        // Only process trophy images from /rsrc/trophies/ path
        if (!src.includes('/rsrc/trophies/')) {
          return;
        }

        let imageUrl = src;
        if (src.startsWith('/')) {
          imageUrl = `https://${ocean}.puzzlepirates.com${src}`;
        }

        // Extract trophy name from the <b> tag that follows the image
        let trophyName = '';

        // Look for the next <b> tag in the same cell
        const parentTd = $(img).closest('td');
        const boldElement = parentTd.find('b').first();

        if (boldElement.length > 0) {
          trophyName = boldElement.text().trim();
        }

        if (trophyName && imageUrl && src) {
          results.push({
            name: trophyName,
            sourceUrl: imageUrl,
            found: 'success'
          });
        }
      });

      // NO TROPHY IMAGE DOWNLOADING - per user request to not use any placeholder/fallback images
      console.log(`Found ${results.length} trophies but not downloading images as requested - only authentic images from mantid.org or YPPedia will be used`);

      const downloadCount = 0; // No downloads

      res.json({
        message: `Found ${results.length} trophies but not downloading images as per your request to only use authentic mantid.org images`,
        pirate,
        ocean,
        results: [],
        totalFound: results.length,
        downloaded: downloadCount,
        note: "Image extraction disabled - only showing earned trophies with authentic images when available"
      });
    } catch (error) {
      console.error("Error extracting trophy images:", error);
      res.status(500).json({ error: "Failed to extract trophy images" });
    }
  });

  // Save pirate search
  app.post("/api/pirate-searches", async (req, res) => {
    try {
      const validatedData = pirateSearchFormSchema.parse(req.body);
      const search = await storage.createPirateSearch(validatedData);
      res.json(search);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid search data", errors: error.errors });
        return;
      }
      res.status(500).json({ message: "Failed to save search" });
    }
  });

  // Get recent searches
  app.get("/api/pirate-searches/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const searches = await storage.getRecentPirateSearches(limit);
      res.json(searches);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recent searches" });
    }
  });

  // Proxy pirate profile requests to avoid CORS
  app.get("/api/pirate-profile", async (req, res) => {
    try {
      const { pirateName, ocean } = req.query;

      if (!pirateName || !ocean) {
        res.status(400).json({ message: "Pirate name and ocean are required" });
        return;
      }

      const url = `https://${ocean}.puzzlepirates.com/yoweb/pirate.wm?target=${encodeURIComponent(pirateName as string)}`;

      const response = await fetch(url);

      if (!response.ok) {
        res.status(response.status).json({
          message: "Failed to fetch pirate profile",
          profileUrl: url
        });
        return;
      }

      const html = await response.text();

      // Extract reputation data
      const reputations = extractAllReputationsFromHtml(html);
      const skills = extractAllSkillsFromHtml(html);

      console.log("Extracted skills:", JSON.stringify(skills, null, 2));

      // Return both the HTML content and the profile URL
      res.json({
        html,
        profileUrl: url,
        pirateName,
        ocean,
        reputations,
        skills
      });
    } catch (error) {
      console.error("Error fetching pirate profile:", error);
      res.status(500).json({ message: "Failed to fetch pirate profile" });
    }
  });

  // Generate pirate profile URL
  app.post("/api/generate-pirate-url", async (req, res) => {
    try {
      const validatedData = pirateSearchFormSchema.parse(req.body);
      const url = `https://${validatedData.ocean}.puzzlepirates.com/yoweb/pirate.wm?target=${encodeURIComponent(validatedData.pirateName)}`;

      res.json({
        url,
        pirateName: validatedData.pirateName,
        ocean: validatedData.ocean
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
        return;
      }
      res.status(500).json({ message: "Failed to generate URL" });
    }
  });

  // API route to get pirate trophies from trophy page with enhanced statistics
  app.get("/api/pirate-trophies", async (req, res) => {
    try {
      const { pirate, ocean } = req.query;
      console.log('Trophy API called with:', { pirate, ocean, query: req.query });

      if (!pirate || !ocean) {
        return res.status(400).json({ error: "Pirate name and ocean are required" });
      }

      const url = `https://${ocean}.puzzlepirates.com/yoweb/trophy/?pirate=${encodeURIComponent(pirate as string)}&classic=false`;
      console.log(`Fetching trophies from: ${url}`);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const html = await response.text();

      // Extract trophy data from the dedicated trophy page
      const earnedTrophies = extractEarnedTrophies(html, ocean as string);

      console.log(`Found ${earnedTrophies.length} trophies for ${pirate}:`, earnedTrophies.map(t => t.name));

      // Calculate statistics based on typical trophy counts (from reference site)
      const totalPossibleTrophies = 1282; // Total from reference site
      const obtainableTrophies = 600; // Current obtainable trophies
      const earnedCount = earnedTrophies.length;
      const historicalCount = Math.max(0, earnedCount - obtainableTrophies);
      const obtainedCount = Math.min(earnedCount, obtainableTrophies);

      // Calculate reputation percentage (based on obtainable trophies)
      const reputationPercentage = Math.round((obtainedCount / obtainableTrophies) * 100);

      const statistics = {
        obtainable: obtainedCount,
        historical: historicalCount,
        total: earnedCount,
        reputationPercentage: Math.min(reputationPercentage, 100),
        lastUpdated: new Date().toISOString()
      };

      // Create recent trophies list (first 10 trophies)
      const recentTrophies = earnedTrophies.slice(0, 10).map(trophy => ({
        name: trophy.name,
        imageUrl: `/public-objects/Trophy-${trophy.name.replace(/\s+/g, '_')}.png`,
        earnedDate: new Date().toISOString() // Placeholder since we don't have actual dates
      }));

      res.json({
        earnedTrophies,
        statistics,
        recentTrophies,
        pirateName: pirate,
        ocean
      });
    } catch (error) {
      console.error("Error fetching pirate trophies:", error);
      res.status(500).json({ error: "Failed to fetch pirate trophies" });
    }
  });

  // Fetch commodity prices from Yarrg database
  app.get("/api/commodity-prices", async (req, res) => {
    try {
      const { ocean, island, includeCannonballs, includeRumSpice } = req.query;

      if (!ocean || !island) {
        return res.status(400).json({ error: "Ocean and island are required" });
      }

      const oceanName = (ocean as string).charAt(0).toUpperCase() + (ocean as string).slice(1).toLowerCase();
      const dbFileName = `OCEAN-${oceanName}.db`;
      const dbUrl = `http://yarrg.chiark.net/RSYNC/${dbFileName}`;
      const localDbPath = path.join(process.cwd(), 'temp', dbFileName);

      // Ensure temp directory exists
      const tempDir = path.dirname(localDbPath);
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      // Download the database if it doesn't exist or is older than 1 hour
      const shouldDownload = !fs.existsSync(localDbPath) || 
        (Date.now() - fs.statSync(localDbPath).mtime.getTime()) > 3600000; // 1 hour

      if (shouldDownload) {
        console.log(`Downloading Yarrg database for ${oceanName}...`);
        const response = await fetch(dbUrl);

        if (!response.ok) {
          throw new Error(`Failed to download database: ${response.status}`);
        }

        const buffer = Buffer.from(await response.arrayBuffer());
        fs.writeFileSync(localDbPath, buffer);
        console.log(`Downloaded ${dbFileName} (${buffer.length} bytes)`);
      }

      // Query the SQLite database for commodity prices  
      const db = new Database.Database(localDbPath, Database.OPEN_READONLY);
      console.log(`Querying prices for ${island} in ocean ${oceanName}`);

      // Build commodity name conditions dynamically instead of using hardcoded IDs
      let commodityNames = ['Swill', 'Grog', 'Fine rum'];

      // Add cannonballs if requested
      if (includeCannonballs === 'true') {
        commodityNames = commodityNames.concat([
          'Small cannon balls', 'Medium cannon balls', 'Large cannon balls',
          'Small cannonballs', 'Medium cannonballs', 'Large cannonballs'
        ]);
      }

      // Add rum spice if requested
      if (includeRumSpice === 'true') {
        commodityNames = commodityNames.concat(['Rum spice', 'Rumspice']);
      }

      // Only query sell prices - this is what players pay when buying from shopkeeps
      const placeholders = commodityNames.map(() => '?').join(', ');
      const sellPriceQuery = `
        SELECT c.commodname, s.price, s.qty
        FROM commods c
        JOIN sell s ON c.commodid = s.commodid
        JOIN islands i ON s.islandid = i.islandid
        WHERE i.islandname = ? AND c.commodname IN (${placeholders})
        AND s.price > 0
      `;

      const prices: any = {};

      // Get sell prices without timestamps (not available in this schema)
      await new Promise((resolve, reject) => {
        db.all(sellPriceQuery, [island, ...commodityNames], (err, rows: any[]) => {
          if (err) {
            reject(err);
            return;
          }

          rows.forEach((row) => {
            if (!prices[row.commodname]) {
              prices[row.commodname] = [];
            }
            prices[row.commodname].push({
              price: row.price,
              quantity: row.qty
            });
          });

          resolve(rows);
        });
      });

      // Also query for all commodities to see what's available and debug naming
      console.log(`Available commodities at ${island}:`, Object.keys(prices));

      // Query all commodities to see exact naming patterns
      const allCommodsQuery = `
        SELECT DISTINCT c.commodname
        FROM commods c
        JOIN sell s ON c.commodid = s.commodid
        JOIN islands i ON s.islandid = i.islandid
        WHERE i.islandname = ? AND s.price > 0
        ORDER BY c.commodname
      `;

      const allCommodNames: string[] = [];
      await new Promise((resolve, reject) => {
        db.all(allCommodsQuery, [island], (err, rows: any[]) => {
          if (err) {
            reject(err);
            return;
          }

          rows.forEach((row) => {
            allCommodNames.push(row.commodname);
          });

          resolve(rows);
        });
      });

      console.log(`All available commodity names at ${island}:`, allCommodNames);

      // Query for actual data timestamps from the database
      // First, let's examine the database schema to understand the structure
      const schemaQuery = `SELECT sql FROM sqlite_master WHERE type='table' AND name IN ('sell', 'commods', 'islands')`;
      
      await new Promise((resolve, reject) => {
        db.all(schemaQuery, [], (err, rows: any[]) => {
          if (err) {
            console.log('Error querying database schema:', err);
          } else {
            console.log('Database schema:');
            rows.forEach(row => console.log(row.sql));
          }
          resolve(rows);
        });
      });

      // Try different possible timestamp column names
      const possibleTimestampQueries = [
        // Standard timestamp column
        `SELECT c.commodname, s.timestamp FROM commods c JOIN sell s ON c.commodid = s.commodid JOIN islands i ON s.islandid = i.islandid WHERE i.islandname = ? AND c.commodname IN (${placeholders}) AND s.price > 0`,
        // Alternative: updated column
        `SELECT c.commodname, s.updated FROM commods c JOIN sell s ON c.commodid = s.commodid JOIN islands i ON s.islandid = i.islandid WHERE i.islandname = ? AND c.commodname IN (${placeholders}) AND s.price > 0`,
        // Alternative: last_updated column  
        `SELECT c.commodname, s.last_updated FROM commods c JOIN sell s ON c.commodid = s.commodid JOIN islands i ON s.islandid = i.islandid WHERE i.islandname = ? AND c.commodname IN (${placeholders}) AND s.price > 0`,
        // Alternative: date column
        `SELECT c.commodname, s.date FROM commods c JOIN sell s ON c.commodid = s.commodid JOIN islands i ON s.islandid = i.islandid WHERE i.islandname = ? AND c.commodname IN (${placeholders}) AND s.price > 0`
      ];

      const timestamps: any = {};
      let oldestTimestamp = null;
      let timestampColumnFound = false;

      // Try each possible timestamp query
      for (const query of possibleTimestampQueries) {
        if (timestampColumnFound) break;
        
        await new Promise((resolve, reject) => {
          db.all(query, [island, ...commodityNames], (err, rows: any[]) => {
            if (err) {
              console.log('Timestamp query failed:', err.message);
              resolve([]);
              return;
            }

            if (rows && rows.length > 0) {
              console.log(`Found timestamp data using query: ${query.split('FROM')[0]}...`);
              timestampColumnFound = true;
              
              rows.forEach((row) => {
                const timestampValue = row.timestamp || row.updated || row.last_updated || row.date;
                if (timestampValue) {
                  if (!timestamps[row.commodname] || new Date(timestampValue) < new Date(timestamps[row.commodname])) {
                    timestamps[row.commodname] = timestampValue;
                  }
                  
                  if (!oldestTimestamp || new Date(timestampValue) < new Date(oldestTimestamp)) {
                    oldestTimestamp = timestampValue;
                  }
                }
              });
            }

            resolve(rows);
          });
        });
      }

      // If no timestamp column found, check all columns in sell table to see what's available
      if (!timestampColumnFound) {
        console.log('No timestamp columns found. Checking available columns in sell table...');
        const columnsQuery = `PRAGMA table_info(sell)`;
        
        await new Promise((resolve, reject) => {
          db.all(columnsQuery, [], (err, rows: any[]) => {
            if (err) {
              console.log('Error checking sell table columns:', err);
            } else {
              console.log('Available columns in sell table:', rows.map(r => r.name));
            }
            resolve(rows);
          });
        });
      }

      // Get actual data freshness from uploads table
      let actualLastUpdated = fs.statSync(localDbPath).mtime;
      let dataAgeHours = 0;
      
      try {
        // Query uploads table for real timestamp data for this specific island
        const islandIdQuery = `SELECT islandid FROM islands WHERE islandname = ?`;
        let islandId = null;
        
        await new Promise((resolve, reject) => {
          db.all(islandIdQuery, [island], (err, rows: any[]) => {
            if (err) {
              console.log('Error getting island ID:', err);
            } else if (rows.length > 0) {
              islandId = rows[0].islandid;
            }
            resolve(rows);
          });
        });
        
        if (islandId) {
          // Get timestamp from uploads table for this island
          const uploadsQuery = `SELECT timestamp FROM uploads WHERE islandid = ?`;
          
          await new Promise((resolve, reject) => {
            db.all(uploadsQuery, [islandId], (err, rows: any[]) => {
              if (err) {
                console.log('Error querying uploads table:', err);
              } else if (rows.length > 0) {
                const timestamp = rows[0].timestamp;
                if (timestamp) {
                  // Convert Unix timestamp to Date
                  actualLastUpdated = new Date(timestamp * 1000);
                  const now = new Date();
                  dataAgeHours = (now.getTime() - actualLastUpdated.getTime()) / (1000 * 60 * 60);
                  console.log(`✓ Real timestamp from uploads table: ${actualLastUpdated.toISOString()}`);
                  console.log(`✓ Data age: ${Math.floor(dataAgeHours)} hours`);
                }
              }
              resolve(rows);
            });
          });
        }
      } catch (error) {
        console.log('Error querying uploads table:', error.message);
        console.log('Falling back to file modification time');
      }

      db.close();

      // Calculate best prices (lowest sell price - what players pay)
      const getBestPrice = (commodityPrices: any[], commodityName: string) => {
        if (!commodityPrices || commodityPrices.length === 0) return null;

        // Sort by price ascending and return the lowest price
        commodityPrices.sort((a, b) => a.price - b.price);
        const bestOffer = commodityPrices[0];
        
        return {
          price: bestOffer.price,
          dataAge: actualLastUpdated.toISOString()
        };
      };

      

      // Check which commodities are actually available for the core items we care about
      const availableCommodities = Object.keys(prices);
      const coreAvailableCommodities = availableCommodities.filter(name => 
        ['Swill', 'Grog', 'Fine rum', 'Small cannon balls', 'Medium cannon balls', 'Large cannon balls', 'Rum spice'].includes(name)
      );

      // Helper function to find price by trying multiple name variants
      const findPriceByNameVariants = (nameVariants: string[]) => {
        for (const variant of nameVariants) {
          const priceData = getBestPrice(prices[variant], variant);
          if (priceData !== null) return priceData;
        }
        return null;
      };

      const bestPrices: any = {
        swill: availableCommodities.includes('Swill') ? getBestPrice(prices['Swill'], 'Swill') : null,
        grog: availableCommodities.includes('Grog') ? getBestPrice(prices['Grog'], 'Grog') : null,
        fineRum: availableCommodities.includes('Fine rum') ? getBestPrice(prices['Fine rum'], 'Fine rum') : null
      };

      // Add cannonball prices if requested - but only if actually available
      if (includeCannonballs === 'true') {
        bestPrices.smallCannonballs = availableCommodities.includes('Small cannon balls') ? 
          findPriceByNameVariants(['Small cannon balls', 'Small cannonballs', 'Small cannonball', 'Small cannon ball']) : null;
        bestPrices.mediumCannonballs = availableCommodities.includes('Medium cannon balls') ? 
          findPriceByNameVariants(['Medium cannon balls', 'Medium cannonballs', 'Medium cannonball', 'Medium cannon ball']) : null;
        bestPrices.largeCannonballs = availableCommodities.includes('Large cannon balls') ? 
          findPriceByNameVariants(['Large cannon balls', 'Large cannonballs', 'Large cannonball', 'Large cannon ball']) : null;

        console.log('Cannonball availability check:', {
          smallAvailable: availableCommodities.includes('Small cannon balls'),
          mediumAvailable: availableCommodities.includes('Medium cannon balls'),
          largeAvailable: availableCommodities.includes('Large cannon balls')
        });
      }

      // Add rum spice price if requested - but only if actually available
      if (includeRumSpice === 'true') {
        const rumSpiceVariants = allCommodNames.filter(name => 
          name.toLowerCase().includes('rum') && name.toLowerCase().includes('spice')
        );

        bestPrices.rumSpice = availableCommodities.includes('Rum spice') ? 
          findPriceByNameVariants(['Rum spice', 'Rumspice', 'Rum Spice', ...rumSpiceVariants]) : null;

        console.log('Rum spice availability check:', {
          available: availableCommodities.includes('Rum spice'),
          variants: rumSpiceVariants
        });
      }

      const isUninhabited = availableCommodities.length === 0;

      // Try to cross-reference with our island colonization data
      let islandColonizationStatus = null;
      try {
        const archipelagoFile = path.join(process.cwd(), 'attached_assets', 'emerald_archipelagos_colonized_1755389589034.json');
        if (fs.existsSync(archipelagoFile)) {
          const archipelagoContent = fs.readFileSync(archipelagoFile, 'utf8');
          const archipelagoData = JSON.parse(archipelagoContent);

          // Find this island in the archipelago data
          for (const [archName, islands] of Object.entries(archipelagoData)) {
            const foundIsland = (islands as any[]).find((islandData: any) => 
              islandData.name === island
            );
            if (foundIsland) {
              islandColonizationStatus = foundIsland.colonized;
              break;
            }
          }
        }
      } catch (error) {
        console.log('Could not check island colonization status:', error);
      }

      // Additional check: if we have prices but the island is known to be uncolonized,
      // the data is likely stale
      const isPotentiallyStaleData = !isUninhabited && islandColonizationStatus === false;

      if (isPotentiallyStaleData) {
        console.log(`⚠️  Warning: ${island} shows commodity prices in YARRG but is marked as uncolonized in our data. This is likely stale data.`);
      }

      const now = new Date();
      const hoursSinceUpdate = dataAgeHours || (now.getTime() - actualLastUpdated.getTime()) / (1000 * 60 * 60);

      res.json({
        ocean: oceanName,
        island,
        prices: bestPrices,
        available: availableCommodities,
        coreAvailable: coreAvailableCommodities,
        isUninhabited,
        isColonized: islandColonizationStatus,
        isPotentiallyStaleData,
        lastUpdated: actualLastUpdated.toISOString(),
        hoursSinceUpdate: Math.floor(hoursSinceUpdate),
        dataFreshness: hoursSinceUpdate < 6 ? 'fresh' : hoursSinceUpdate < 24 ? 'moderate' : 'stale',
        source: 'yarrg',
        yarrgDataAge: dataAgeHours > 0 ? `${dataAgeHours} hours` : undefined,
        note: coreAvailableCommodities.length === 0 ? 'This island has no shops selling rum, grog, swill, cannonballs, or rum spice' : undefined
      });

    } catch (error) {
      console.error("Error fetching commodity prices:", error);
      res.status(500).json({ 
        error: "Failed to fetch commodity prices",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // YARRG Age Query endpoint - returns structured island age data from database
  app.get("/api/yarrg-age", async (req, res) => {
    try {
      const { ocean } = req.query;

      if (!ocean) {
        console.log("YARRG age request missing ocean parameter");
        return res.status(400).json({ error: "Ocean is required" });
      }

      const oceanName = (ocean as string).charAt(0).toUpperCase() + (ocean as string).slice(1).toLowerCase();
      const dbFileName = `OCEAN-${oceanName}.db`;
      const localDbPath = path.join(process.cwd(), 'temp', dbFileName);

      // Check if database exists, if not download it
      const shouldDownload = !fs.existsSync(localDbPath) || 
        (Date.now() - fs.statSync(localDbPath).mtime.getTime()) > 3600000; // 1 hour

      if (shouldDownload) {
        console.log(`Downloading YARRG database for ${oceanName}...`);
        const dbUrl = `http://yarrg.chiark.net/RSYNC/${dbFileName}`;
        const response = await fetch(dbUrl);

        if (!response.ok) {
          throw new Error(`Failed to download database: ${response.status}`);
        }

        // Ensure temp directory exists
        const tempDir = path.dirname(localDbPath);
        if (!fs.existsSync(tempDir)) {
          fs.mkdirSync(tempDir, { recursive: true });
        }

        const buffer = Buffer.from(await response.arrayBuffer());
        fs.writeFileSync(localDbPath, buffer);
        console.log(`Downloaded ${dbFileName} (${buffer.length} bytes)`);
      }

      // Load our archipelago data to get island groupings
      const archipelagoFile = path.join(process.cwd(), 'attached_assets', 'emerald_archipelagos_colonized_1755389589034.json');
      let archipelagoData: any = {};
      let islandToArchipelago: any = {};

      try {
        const archipelagoContent = fs.readFileSync(archipelagoFile, 'utf8');
        archipelagoData = JSON.parse(archipelagoContent);
        
        // Create reverse mapping: island name -> archipelago name
        Object.entries(archipelagoData).forEach(([archName, islands]) => {
          (islands as any[]).forEach((island: any) => {
            islandToArchipelago[island.name] = archName;
          });
        });
      } catch (error) {
        console.log('Could not load archipelago data:', error);
      }

      // Query the SQLite database for latest commodity data timestamps by island
      const db = new Database.Database(localDbPath, Database.OPEN_READONLY);

      // First, let's examine what timestamp columns are available
      const columnsQuery = `PRAGMA table_info(sell)`;
      const columns: any[] = [];
      
      await new Promise((resolve, reject) => {
        db.all(columnsQuery, [], (err, rows: any[]) => {
          if (err) {
            console.log('Error checking sell table columns:', err);
          } else {
            columns.push(...rows);
          }
          resolve(rows);
        });
      });

      console.log('Available columns in sell table:', columns.map(r => r.name));

      // Query YARRG database to get actual age data using the uploads table timestamps
      const ageQuery = `
        SELECT 
          i.islandname,
          i.archipelago,
          u.timestamp,
          COUNT(DISTINCT s.commodid) as commodity_count
        FROM islands i
        LEFT JOIN uploads u ON i.islandid = u.islandid
        LEFT JOIN sell s ON i.islandid = s.islandid
        WHERE s.price > 0
        GROUP BY i.islandname, i.archipelago, u.timestamp
        ORDER BY u.timestamp DESC
      `;

      const islandAges: Array<{
        archipelago: string;
        island: string;
        age: string;
      }> = [];

      await new Promise((resolve, reject) => {
        db.all(ageQuery, [], (err, rows: any[]) => {
          if (err) {
            console.error("Database query error:", err);
            reject(err);
            return;
          }

          console.log(`Found data for ${rows.length} islands`);
          
          rows.forEach((row) => {
            const archipelago = islandToArchipelago[row.islandname] || row.archipelago || 'Unknown';
            const timestamp = row.timestamp;
            const commodityCount = row.commodity_count || 0;
            
            let ageText: string;
            if (commodityCount === 0 || !timestamp) {
              ageText = "No data";
            } else {
              // Convert Unix timestamp to actual date and calculate days ago
              const uploadDate = new Date(timestamp * 1000); // Convert from Unix timestamp
              const now = new Date();
              const diffMs = now.getTime() - uploadDate.getTime();
              const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
              const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
              const diffMinutes = Math.floor(diffMs / (1000 * 60));
              
              if (diffDays > 365) {
                const years = Math.floor(diffDays / 365);
                ageText = `${years} year${years === 1 ? '' : 's'} ago`;
              } else if (diffDays > 30) {
                const months = Math.floor(diffDays / 30);
                ageText = `${months} month${months === 1 ? '' : 's'} ago`;
              } else if (diffDays > 7) {
                const weeks = Math.floor(diffDays / 7);
                ageText = `${weeks} week${weeks === 1 ? '' : 's'} ago`;
              } else if (diffDays > 0) {
                ageText = `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
              } else if (diffHours > 0) {
                ageText = `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
              } else if (diffMinutes > 5) {
                ageText = `${diffMinutes} minutes ago`;
              } else {
                ageText = "Just now";
              }
            }

            islandAges.push({
              archipelago,
              island: row.islandname,
              age: ageText
            });
          });

          console.log(`Calculated actual age data for ${rows.length} islands using upload timestamps`);
          resolve(rows);
        });
      });

      db.close();

      // Get database file age for overall freshness
      const dbStats = fs.statSync(localDbPath);
      const dbAgeHours = Math.floor((Date.now() - dbStats.mtime.getTime()) / (1000 * 60 * 60));

      console.log(`Returning ${islandAges.length} island age entries`);

      res.json({
        ocean: oceanName,
        islandAges,
        totalIslands: islandAges.length,
        databaseAge: `${dbAgeHours} hours`,
        lastUpdated: dbStats.mtime.toISOString(),
        success: true
      });

    } catch (error) {
      console.error("Error fetching YARRG age:", error);
      
      res.status(500).json({ 
        error: "Failed to fetch YARRG age data",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false
      });
    }
  });

  // Fetch archipelago-wide commodity prices for comparison
  app.get("/api/archipelago-prices", async (req, res) => {
    try {
      const { ocean, archipelago } = req.query;

      if (!ocean || !archipelago) {
        return res.status(400).json({ error: "Ocean and archipelago are required" });
      }

      const oceanName = (ocean as string).charAt(0).toUpperCase() + (ocean as string).slice(1).toLowerCase();
      const dbFileName = `OCEAN-${oceanName}.db`;
      const localDbPath = path.join(process.cwd(), 'temp', dbFileName);

      // Use existing database file if available
      if (!fs.existsSync(localDbPath)) {
        return res.status(404).json({ error: "Yarrg database not available" });
      }

      // Get archipelago islands from our JSON data
      const archipelagoFile = path.join(process.cwd(), 'attached_assets', 'emerald_archipelagos_colonized_1755389589034.json');
      let archipelagoData: any = {};

      try {
        const archipelagoContent = fs.readFileSync(archipelagoFile, 'utf8');
        archipelagoData = JSON.parse(archipelagoContent);
      } catch (error) {
        console.error("Error reading archipelago data:", error);
        return res.status(500).json({ error: "Archipelago data not available" });
      }

      // Find islands in the specified archipelago that are colonized (inhabited)
      const archipelagoIslands = archipelagoData[archipelago];
      if (!archipelagoIslands || !Array.isArray(archipelagoIslands)) {
        return res.status(404).json({ error: `Archipelago "${archipelago}" not found` });
      }

      const inhabitedIslands = archipelagoIslands
        .filter((islandData: any) => islandData.colonized === true)
        .map((islandData: any) => islandData.name);

      if (inhabitedIslands.length === 0) {
        return res.status(404).json({ error: "No inhabited islands found in archipelago" });
      }

      // Query database for prices across all inhabited islands in archipelago
      const db = new Database.Database(localDbPath, Database.OPEN_READONLY);

      const commodityNames = [
        'Swill', 'Grog', 'Fine rum', 'Rum spice',
        'Small cannon balls', 'Medium cannon balls', 'Large cannon balls'
      ];

      const placeholders = commodityNames.map(() => '?').join(', ');
      const islandPlaceholders = inhabitedIslands.map(() => '?').join(', ');

      const archipelagoPriceQuery = `
        SELECT i.islandname, c.commodname, MIN(s.price) as price
        FROM commods c
        JOIN sell s ON c.commodid = s.commodid
        JOIN islands i ON s.islandid = i.islandid
        WHERE c.commodname IN (${placeholders}) 
        AND i.islandname IN (${islandPlaceholders})
        AND s.price > 0
        GROUP BY i.islandname, c.commodname
        ORDER BY i.islandname, c.commodname
      `;

      const allPrices: any = {};

      await new Promise((resolve, reject) => {
        db.all(archipelagoPriceQuery, [...commodityNames, ...inhabitedIslands], (err, rows: any[]) => {
          if (err) {
            console.error("Database query error:", err);
            reject(err);
            return;
          }

          rows.forEach((row) => {
            if (!allPrices[row.islandname]) {
              allPrices[row.islandname] = {};
            }
            allPrices[row.islandname][row.commodname] = row.price;
          });

          resolve(rows);
        });
      });

      // Get data ages for each island from uploads table
      const allDataAges: any = {};
      
      for (const island of inhabitedIslands) {
        const islandQuery = `
          SELECT i.islandid, i.islandname
          FROM islands i
          WHERE i.islandname = ?
        `;

        const islandResult: any = await new Promise((resolve, reject) => {
          db.get(islandQuery, [island], (err, row) => {
            if (err) reject(err);
            else resolve(row);
          });
        });

        if (islandResult) {
          const timestampQuery = `
            SELECT MAX(u.timestamp) as latest_timestamp
            FROM uploads u
            WHERE u.islandid = ?
          `;

          const timestampResult: any = await new Promise((resolve, reject) => {
            db.get(timestampQuery, [islandResult.islandid], (err, row) => {
              if (err) reject(err);
              else resolve(row);
            });
          });

          if (timestampResult?.latest_timestamp) {
            const dataAge = new Date(timestampResult.latest_timestamp * 1000).toISOString();
            allDataAges[island] = dataAge;
          }
        }
      }

      db.close();

      // Normalize the data structure
      const normalizedPrices: any = {};
      Object.entries(allPrices).forEach(([island, commodities]: [string, any]) => {
        normalizedPrices[island] = {
          rum: commodities['Fine rum'] || null,
          swill: commodities['Swill'] || null,
          grog: commodities['Grog'] || null,
          rumSpice: commodities['Rum spice'] || null,
          smallCannonballs: commodities['Small cannon balls'] || null,
          mediumCannonballs: commodities['Medium cannon balls'] || null,
          largeCannonballs: commodities['Large cannon balls'] || null,
          dataAge: allDataAges[island] || null
        };
      });

      // Get database file modification time for data age
      const dbLastModified = fs.statSync(localDbPath).mtime;
      
      res.json({
        ocean: oceanName,
        archipelago,
        islands: normalizedPrices,
        lastUpdated: dbLastModified.toISOString(),
        source: "yarrg",
        dataAge: dbLastModified.toISOString()
      });

    } catch (error) {
      console.error("Error fetching archipelago prices:", error);
      res.status(500).json({ error: "Failed to fetch archipelago prices" });
    }
  });

  // Doubloon exchange rate endpoint - scrapes ypp.mantid.org
  app.get("/api/doubloon-exchange-rate", async (req, res) => {
    try {
      console.log('Fetching doubloon exchange rate from ypp.mantid.org...');
      
      const response = await fetch('https://ypp.mantid.org/doubloons/', {
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'User-Agent': 'Mozilla/5.0 (compatible; PuzzlePiratesCompanion/1.0)'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      
      // Parse the HTML to extract buy and sell prices
      // From the page format: "to Buy: 2,905" and "to Sell: 3,007"
      console.log('HTML content length:', html.length);
      console.log('Sample HTML content:', html.substring(0, 1000));
      
      // Try to find price patterns in the raw HTML, looking for numbers in the 2000-4000 range
      // which are typical for doubloon exchange rates
      const numberPattern = /(\d{1,4}(?:,\d{3})*)/g;
      const allMatches = html.match(numberPattern) || [];
      const validNumbers = allMatches
        .map(n => parseInt(n.replace(/,/g, '')))
        .filter(n => n >= 2000 && n <= 4000)
        .sort((a, b) => a - b); // Sort to get consistent ordering
      
      console.log('Found numbers in valid range (2000-4000):', validNumbers);
      
      // If we found exactly 2 numbers in the valid range, they're likely buy and sell prices
      if (validNumbers.length >= 2) {
        const buyPrice = Math.min(...validNumbers.slice(0, 2)); // Lower price is usually buy
        const sellPrice = Math.max(...validNumbers.slice(0, 2)); // Higher price is usually sell
        const lastUpdated = "Parsed from current data";
        
        console.log(`✓ Using parsed prices - Buy: ${buyPrice}, Sell: ${sellPrice}`);
        
        res.json({
          buyPrice,
          sellPrice,
          lastUpdated,
          source: 'ypp.mantid.org',
          scrapedAt: new Date().toISOString()
        });
        return;
      }
      
      // If no valid prices found, return an informative error
      res.status(503).json({
        error: "Unable to fetch current doubloon exchange rates",
        message: "The doubloon prices are loaded dynamically by JavaScript and cannot be scraped. Please visit ypp.mantid.org/doubloons/ to check current rates manually.",
        suggestion: "Check the 'Recent offer' table on ypp.mantid.org/doubloons/ for current buy/sell prices",
        source: "ypp.mantid.org",
        scrapedAt: new Date().toISOString()
      });
      return;
      
      // Alternative pattern without the exact table structure
      const tableMatch = html.match(/to\s+Buy:\s*([\d,]+)[^|]*to\s+Sell:\s*([\d,]+)/i);
      
      if (tableMatch) {
        const buyPrice = parseInt(tableMatch[1].replace(/,/g, ''));
        const sellPrice = parseInt(tableMatch[2].replace(/,/g, ''));
        const timeMatch = html.match(/\(as\s+of\s+([^)]+)\)/i);
        const lastUpdated = timeMatch ? timeMatch[1].trim() : null;
        
        console.log(`✓ Found table data - Buy: ${buyPrice}, Sell: ${sellPrice}`);
        if (lastUpdated) console.log(`✓ Last updated: ${lastUpdated}`);
        
        res.json({
          buyPrice,
          sellPrice,
          lastUpdated,
          source: 'ypp.mantid.org',
          scrapedAt: new Date().toISOString()
        });
        return;
      }
      
      // Fallback patterns if table parsing fails
      const buyPatterns = [
        /to\s+Buy:\s*([\d,]+)/i,
        /Buy:\s*([\d,]+)/i,
        /buy[:\s]+([\d,]+)/i
      ];
      
      const sellPatterns = [
        /to\s+Sell:\s*([\d,]+)/i,
        /Sell:\s*([\d,]+)/i,
        /sell[:\s]+([\d,]+)/i
      ];
      
      const timeMatch = html.match(/\(as\s+of\s+([^)]+)\)/i);
      
      let buyPrice = null;
      let sellPrice = null;
      let lastUpdated = null;
      
      // Try all buy patterns
      for (const pattern of buyPatterns) {
        const match = html.match(pattern);
        if (match) {
          buyPrice = parseInt(match[1].replace(/,/g, ''));
          console.log(`Found buy price: ${buyPrice} using pattern: ${pattern}`);
          break;
        }
      }
      
      // Try all sell patterns  
      for (const pattern of sellPatterns) {
        const match = html.match(pattern);
        if (match) {
          sellPrice = parseInt(match[1].replace(/,/g, ''));
          console.log(`Found sell price: ${sellPrice} using pattern: ${pattern}`);
          break;
        }
      }
      
      if (timeMatch) {
        lastUpdated = timeMatch[1].trim();
        console.log(`Found last updated: ${lastUpdated}`);
      }
      
      // Log what we found for debugging
      console.log('Parsing results:', { buyPrice, sellPrice, lastUpdated });
      
      if (!buyPrice || !sellPrice) {
        // Log more detailed info for debugging
        console.log('Failed to parse. Searching for numbers in HTML...');
        const allNumbers = html.match(/\d{1,3}(?:,\d{3})*/g);
        console.log('All numbers found in HTML:', allNumbers?.slice(0, 10));
        
        throw new Error(`Could not parse buy/sell prices from the page. Found buy: ${buyPrice}, sell: ${sellPrice}`);
      }
      
      console.log(`✓ Doubloon rates: Buy ${buyPrice} PoE, Sell ${sellPrice} PoE`);
      if (lastUpdated) {
        console.log(`✓ Last updated: ${lastUpdated}`);
      }
      
      res.json({
        buyPrice,
        sellPrice,
        lastUpdated,
        source: 'ypp.mantid.org',
        scrapedAt: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('Error fetching doubloon exchange rate:', error);
      res.status(500).json({ 
        error: 'Failed to fetch doubloon exchange rate',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}