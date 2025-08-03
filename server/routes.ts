import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPirateSearchSchema, pirateSearchFormSchema, REPUTATION_LEVELS, STANDING_LEVELS, EXPERIENCE_LEVELS, type PirateReputation, type PirateReputations, type PirateSkills } from "@shared/schema";
import { z } from "zod";
import * as cheerio from "cheerio";

interface TrophyData {
  name: string;
  imageUrl: string;
  isEarned: boolean;
}

function extractEarnedTrophies(html: string): TrophyData[] {
  const $ = cheerio.load(html);
  const earnedTrophies: TrophyData[] = [];
  
  // Extract trophy names and images from the trophy page
  $('img').each((_, img) => {
    const src = $(img).attr('src') || '';
    const alt = $(img).attr('alt') || '';
    const title = $(img).attr('title') || ''; // This is the hover-over text with official name
    
    // Check for trophy images in various formats
    if (src.includes('/trophy/') || src.includes('trophy') || alt.includes('Trophy')) {
      let trophyName = '';
      let imageUrl = src;
      
      // Prefer the hover-over title as it contains the official trophy name
      if (title) {
        trophyName = title.trim();
      } else if (src.includes('/trophy/')) {
        // Extract from src path like /yoweb/trophy/Trophy-Forager.png
        const parts = src.split('/');
        const filename = parts[parts.length - 1];
        trophyName = filename.replace('.png', '').replace('.gif', '').replace('Trophy-', '');
      } else if (alt.includes('Trophy')) {
        // Extract from alt text
        trophyName = alt.replace('Trophy-', '').replace('.png', '').replace('.gif', '');
      }
      
      // Create full URL for the image
      if (src.startsWith('/')) {
        const urlParts = src.split('/');
        const ocean = 'emerald'; // Could be dynamic based on request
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

  // API route to get pirate trophies from trophy page
  app.get("/api/pirate-trophies", async (req, res) => {
    try {
      const { pirateName, ocean } = req.query;

      if (!pirateName || !ocean) {
        return res.status(400).json({ error: "Pirate name and ocean are required" });
      }

      const url = `https://${ocean}.puzzlepirates.com/yoweb/trophy/?pirate=${encodeURIComponent(pirateName as string)}&classic=false`;
      console.log(`Fetching trophies from: ${url}`);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const html = await response.text();
      
      // Extract trophy data from the dedicated trophy page
      const earnedTrophies = extractEarnedTrophies(html);
      
      console.log(`Found ${earnedTrophies.length} trophies for ${pirateName}:`, earnedTrophies.map(t => t.name));
      
      res.json({ 
        earnedTrophies,
        pirateName,
        ocean
      });
    } catch (error) {
      console.error("Error fetching pirate trophies:", error);
      res.status(500).json({ error: "Failed to fetch pirate trophies" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
