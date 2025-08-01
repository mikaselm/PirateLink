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

  // Find skill sections by looking for skill category headers
  $('td').each((_, element) => {
    const text = $(element).text().trim().toLowerCase();
    
    if (text.includes('piracy skills') || text.includes('carousing skills') || text.includes('crafting skills')) {
      const skillCategory = text.includes('piracy') ? 'piracy' : 
                           text.includes('carousing') ? 'carousing' : 'crafting';
      
      // Look for standing and experience in the next rows
      const parentTable = $(element).closest('table');
      const rows = parentTable.find('tr');
      
      let standing: PirateReputation | null = null;
      let experience: PirateReputation | null = null;
      
      rows.each((_, row) => {
        const rowText = $(row).text();
        
        // Look for Standing
        if (rowText.toLowerCase().includes('standing')) {
          const standingText = $(row).find('font').last().text().trim();
          const matchingStanding = STANDING_LEVELS.find(level => 
            level.name.toLowerCase() === standingText.toLowerCase()
          );
          if (matchingStanding) standing = matchingStanding;
        }
        
        // Look for Experience
        if (rowText.toLowerCase().includes('experience')) {
          const experienceText = $(row).find('font').last().text().trim();
          const matchingExperience = EXPERIENCE_LEVELS.find(level => 
            level.name.toLowerCase() === experienceText.toLowerCase()
          );
          if (matchingExperience) experience = matchingExperience;
        }
      });
      
      if (standing || experience) {
        skills[skillCategory as keyof PirateSkills] = { standing, experience };
      }
    }
  });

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
