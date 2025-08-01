import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPirateSearchSchema, pirateSearchFormSchema, REPUTATION_LEVELS, STANDING_LEVELS, EXPERIENCE_LEVELS, type PirateReputation, type PirateReputations, type PirateSkills } from "@shared/schema";
import { z } from "zod";
import * as cheerio from "cheerio";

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
    piracy: null,
    carousing: null,
    crafting: null
  };

  // Look for skill headers
  $('td, th, font').each((_, element) => {
    const text = $(element).text().trim();
    
    // Check for skill category headers
    if (text.match(/piracy skills/i) || text.match(/carousing skills/i) || text.match(/crafting skills/i)) {
      let skillCategory: string | null = null;
      if (text.match(/piracy/i)) skillCategory = 'piracy';
      else if (text.match(/carousing/i)) skillCategory = 'carousing';
      else if (text.match(/crafting/i)) skillCategory = 'crafting';
      
      if (skillCategory && !skills[skillCategory as keyof PirateSkills]) {
        console.log(`Processing ${skillCategory} skills...`);
        
        // Look for skill data in the same row or nearby rows
        const parentRow = $(element).closest('tr');
        const nextRows = parentRow.nextAll('tr').slice(0, 15);
        const allRows = parentRow.add(nextRows);
        
        let bestStanding: PirateReputation | null = null;
        let bestExperience: PirateReputation | null = null;
        
        allRows.each((_, row) => {
          const rowText = $(row).text();
          
          // Look for Experience/Standing format like "Solid/Ultimate"
          const experienceStandingMatch = rowText.match(/(\w+)\/(\w+(?:-\w+)?)/g);
          if (experienceStandingMatch) {
            experienceStandingMatch.forEach(match => {
              const [experienceName, standingName] = match.split('/');
              
              // Find matching experience level
              const matchingExperience = EXPERIENCE_LEVELS.find(level => 
                level.name.toLowerCase() === experienceName.toLowerCase()
              );
              
              // Find matching standing level
              const matchingStanding = STANDING_LEVELS.find(level => 
                level.name.toLowerCase() === standingName.toLowerCase()
              );
              
              // Keep the highest level found
              if (matchingStanding && (!bestStanding || matchingStanding.level > bestStanding.level)) {
                bestStanding = matchingStanding;
                console.log(`Found ${skillCategory} standing: ${standingName} (level ${matchingStanding.level})`);
              }
              
              if (matchingExperience && (!bestExperience || matchingExperience.level > bestExperience.level)) {
                bestExperience = matchingExperience;
                console.log(`Found ${skillCategory} experience: ${experienceName} (level ${matchingExperience.level})`);
              }
            });
          }
        });
        
        if (bestStanding || bestExperience) {
          skills[skillCategory as keyof PirateSkills] = { 
            standing: bestStanding, 
            experience: bestExperience 
          };
          console.log(`Set ${skillCategory} skills:`, { standing: bestStanding, experience: bestExperience });
        }
      }
    }
  });

  console.log("Final extracted skills:", skills);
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

  const httpServer = createServer(app);
  return httpServer;
}
