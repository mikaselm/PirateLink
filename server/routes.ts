import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPirateSearchSchema, pirateSearchFormSchema, REPUTATION_LEVELS, type PirateReputation } from "@shared/schema";
import { z } from "zod";
import * as cheerio from "cheerio";

function extractReputationFromHtml(html: string): PirateReputation | null {
  const $ = cheerio.load(html);
  
  // Look for reputation text in the HTML
  const reputationText = $('body').text().toLowerCase();
  
  // Find which reputation level matches
  for (const rep of REPUTATION_LEVELS) {
    if (reputationText.includes(rep.name.toLowerCase())) {
      return rep;
    }
  }
  
  return null;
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
      const reputation = extractReputationFromHtml(html);
      
      // Return both the HTML content and the profile URL
      res.json({
        html,
        profileUrl: url,
        pirateName,
        ocean,
        reputation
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
