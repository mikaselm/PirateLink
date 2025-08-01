import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPirateSearchSchema, pirateSearchFormSchema, REPUTATION_LEVELS, type PirateReputation, type PirateReputations } from "@shared/schema";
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

  console.log("Searching for reputation images...");

  // Find the reputation section
  $('img[alt="Conqueror"], img[alt="Explorer"], img[alt="Patron"], img[alt="Magnate"]').each((_, element) => {
    const alt = $(element).attr('alt')?.toLowerCase();
    console.log(`Found reputation image with alt: ${alt}`);
    
    // Get the reputation text from the adjacent cell
    const reputationText = $(element).closest('tr').find('font').last().text().trim();
    console.log(`Reputation text for ${alt}: "${reputationText}"`);
    
    // Find matching reputation level
    const matchingLevel = REPUTATION_LEVELS.find(level => 
      level.name.toLowerCase() === reputationText.toLowerCase()
    );

    if (matchingLevel && alt) {
      console.log(`Matched ${alt}: ${matchingLevel.name}`);
      if (alt === 'conqueror') reputations.conqueror = matchingLevel;
      else if (alt === 'explorer') reputations.explorer = matchingLevel;
      else if (alt === 'patron') reputations.patron = matchingLevel;
      else if (alt === 'magnate') reputations.magnate = matchingLevel;
    }
  });

  console.log("Final reputations:", reputations);
  return reputations;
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
      
      // Return both the HTML content and the profile URL
      res.json({
        html,
        profileUrl: url,
        pirateName,
        ocean,
        reputations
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
