import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAssessmentSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get neighborhoods
  app.get("/api/neighborhoods", async (req, res) => {
    try {
      const { province } = req.query;
      let neighborhoods;
      
      if (province && typeof province === 'string') {
        neighborhoods = await storage.getNeighborhoodsByProvince(province);
      } else {
        neighborhoods = await storage.getNeighborhoods();
      }
      
      res.json(neighborhoods);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch neighborhoods" });
    }
  });

  // Create assessment and get recommendations
  app.post("/api/assessments", async (req, res) => {
    try {
      const validatedData = insertAssessmentSchema.parse(req.body);
      const assessment = await storage.createAssessment(validatedData);
      
      // Get matching neighborhoods
      const neighborhoods = await storage.getNeighborhoodsByProvince(validatedData.destination);
      
      // Simple recommendation algorithm
      const recommendations = neighborhoods
        .map(neighborhood => {
          let score = 0;
          const totalCost = neighborhood.rentCost + neighborhood.transportCost + neighborhood.groceryCost + neighborhood.utilityCost;
          
          // Budget compatibility (50% weight)
          const budgetRatio = validatedData.monthlyBudget / totalCost;
          if (budgetRatio >= 1.2) score += 50; // Well within budget
          else if (budgetRatio >= 1.0) score += 40; // Within budget
          else if (budgetRatio >= 0.9) score += 20; // Slightly over budget
          
          // Lifestyle match (30% weight)
          const userLifestyles = validatedData.lifestyle || [];
          if (userLifestyles.includes(neighborhood.lifestyle)) {
            score += 30;
          }
          
          // Proximity preferences (20% weight)
          const userProximities = validatedData.proximities || [];
          const matchingProximities = userProximities.filter((p: string) => 
            neighborhood.proximities.includes(p)
          );
          score += (matchingProximities.length / Math.max(userProximities.length, 1)) * 20;
          
          return {
            ...neighborhood,
            totalCost,
            matchScore: Math.min(100, Math.round(score)),
          };
        })
        .filter(n => n.matchScore > 50) // Only show decent matches
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 6); // Top 6 recommendations
      
      res.json({ assessment, recommendations });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid assessment data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create assessment" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
