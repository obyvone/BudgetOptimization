import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAssessmentSchema, type Neighborhood } from "@shared/schema";
import { z } from "zod";
import { realTimeDataService } from "./services/realTimeDataService";
import { sendDetailedReport } from "./services/emailService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get neighborhoods (Nova Scotia focus)
  app.get("/api/neighborhoods", async (req, res) => {
    try {
      // Always return Nova Scotia neighborhoods only
      const neighborhoods = await storage.getNeighborhoodsByProvince("nova-scotia");
      res.json(neighborhoods);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch neighborhoods" });
    }
  });

  // Get real-time market analysis for a location
  app.get("/api/market-analysis/:location", async (req, res) => {
    try {
      const { location } = req.params;
      const { budget, householdSize, housingIntent, downPayment } = req.query;
      
      if (!budget) {
        return res.status(400).json({ message: "Budget parameter is required" });
      }

      const analysis = await realTimeDataService.analyzeBudget(
        parseInt(budget as string),
        location,
        householdSize as string || "1",
        housingIntent as 'rent' | 'buy' || 'rent',
        downPayment ? parseInt(downPayment as string) : undefined
      );

      const locationData = await realTimeDataService.getLocationAnalysis(location);
      const advice = realTimeDataService.getDetailedAdvice(analysis, location);

      res.json({
        location,
        analysis,
        locationData,
        advice,
        lastUpdated: new Date()
      });
    } catch (error) {
      console.error('Market analysis error:', error);
      res.status(500).json({ message: "Failed to fetch market analysis" });
    }
  });

  // Create assessment and get recommendations
  app.post("/api/assessments", async (req, res) => {
    try {
      const validatedData = insertAssessmentSchema.parse(req.body);
      const assessment = await storage.createAssessment(validatedData);
      console.log("Assessment stored successfully");
      
      // Get neighborhoods based on destination - use region-specific filtering for accuracy
      let neighborhoods: Neighborhood[] = [];
      
      // Map destinations to specific regions for accurate geographic targeting
      const regionMap: Record<string, string> = {
        "halifax-regional-municipality": "halifax-regional-municipality",
        "cape-breton-island": "cape-breton-island", 
        "south-shore": "south-shore",
        "bay-of-fundy-annapolis-valley": "bay-of-fundy-annapolis-valley",
        "eastern-shore": "eastern-shore",
        "northumberland-shore": "northumberland-shore",
        "yarmouth-acadian-shores": "yarmouth-acadian-shores"
      };
      
      if (regionMap[validatedData.destination]) {
        neighborhoods = await storage.getNeighborhoodsByRegion(regionMap[validatedData.destination]);
      } else {
        // Fallback to all Nova Scotia neighborhoods
        neighborhoods = await storage.getNeighborhoodsByProvince("nova-scotia");
      }
      
      // Get real-time market data for enhanced analysis
      let realTimeAnalysis = null;
      try {
        realTimeAnalysis = await realTimeDataService.analyzeBudget(
          validatedData.monthlyBudget,
          validatedData.destination || "halifax",
          validatedData.householdSize,
          (validatedData.housingIntent as 'rent' | 'buy') || 'rent',
          validatedData.downPayment ?? undefined
        );
      } catch (error) {
        console.log('Using planning estimates because current market information is unavailable');
      }
      
      // Enhanced recommendation algorithm for renters and buyers
      const recommendations = neighborhoods
        .map(neighborhood => {
          let housingCost, totalCost;
          
          if (validatedData.housingIntent === "buy") {
            // Calculate mortgage payment using basic formula
            const purchasePrice = neighborhood.purchasePrice || 500000;
            const downPayment = validatedData.downPayment || 0;
            const mortgageAmount = purchasePrice - downPayment;
            
            // Assume 5.5% interest rate, 25 year amortization for Canadian market
            const monthlyRate = 0.055 / 12;
            const numPayments = 25 * 12;
            
            let monthlyMortgage = 0;
            if (mortgageAmount > 0) {
              monthlyMortgage = mortgageAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                (Math.pow(1 + monthlyRate, numPayments) - 1);
            }
            
            const monthlyPropertyTax = (neighborhood.propertyTax || 4000) / 12;
            const monthlyInsurance = (neighborhood.homeInsurance || 1200) / 12;
            
            housingCost = Math.round(monthlyMortgage + monthlyPropertyTax + monthlyInsurance);
            totalCost = housingCost + neighborhood.transportCost + neighborhood.groceryCost + neighborhood.utilityCost;
          } else {
            // Rental calculation
            housingCost = neighborhood.rentCost;
            totalCost = neighborhood.rentCost + neighborhood.transportCost + neighborhood.groceryCost + neighborhood.utilityCost;
          }
          
          let score = 0;
          
          // Budget compatibility (50% weight)
          // Add 15% buffer for miscellaneous expenses to total cost for fair comparison
          const totalCostWithBuffer = totalCost + Math.round(validatedData.monthlyBudget * 0.15);
          const budgetRatio = validatedData.monthlyBudget / totalCostWithBuffer;
          
          if (budgetRatio >= 1.1) score += 50; // Well within budget
          else if (budgetRatio >= 0.95) score += 40; // Within budget
          else if (budgetRatio >= 0.85) score += 20; // Slightly over budget
          else score += 0; // Over budget
          
          // Lifestyle match (30% weight) - flexible matching
          const userLifestyles = validatedData.lifestyle || [];
          let lifestyleMatch = false;
          
          for (const userLifestyle of userLifestyles) {
            if (userLifestyle.toLowerCase().includes('urban') && neighborhood.lifestyle === 'urban') {
              lifestyleMatch = true;
              break;
            }
            if (userLifestyle.toLowerCase().includes('suburban') && neighborhood.lifestyle === 'suburban') {
              lifestyleMatch = true;
              break;
            }
            if (userLifestyle.toLowerCase().includes('rural') && neighborhood.lifestyle === 'rural') {
              lifestyleMatch = true;
              break;
            }
          }
          
          if (lifestyleMatch) {
            score += 30;
          }
          
          // Proximity preferences (20% weight)
          const userProximities = validatedData.proximities || [];
          const matchingProximities = userProximities.filter((p: string) => 
            neighborhood.proximities.includes(p)
          );
          const proximityScore = (matchingProximities.length / Math.max(userProximities.length, 1)) * 20;
          score += proximityScore;
          
          const finalScore = Math.min(100, Math.round(score));
          return {
            ...neighborhood,
            housingCost,
            totalCost,
            matchScore: finalScore,
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore);

      console.log(`Generated ${recommendations.length} anonymous recommendation candidates`);
      
      // Always show top results, even if over budget - users need to see options
      // Filter to show matches with some compatibility, but ensure at least 3 results
      const filteredRecommendations = recommendations.filter(n => n.matchScore > 0);
      const resultsToShow = filteredRecommendations.length >= 3 
        ? filteredRecommendations 
        : recommendations.slice(0, Math.max(6, recommendations.length)); // Show at least 6 if filtering removes too many
      
      // Show 3 communities on main page, keep full 10 for email report
      const mainRecommendations = resultsToShow.slice(0, 3);
      const fullRecommendations = resultsToShow.slice(0, 10);
      
      res.json({ 
        assessment, 
        recommendations: mainRecommendations, // Only 3 for main display
        fullRecommendations, // Full 10 for email report
        realTimeAnalysis,
        totalCommunities: fullRecommendations.length,
        marketInsights: realTimeAnalysis ? {
          warnings: realTimeAnalysis.warnings,
          recommendations: realTimeAnalysis.recommendations,
          breakdown: realTimeAnalysis.breakdown
        } : null
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.warn("Assessment validation failed", { issueCount: error.errors.length });
        res.status(400).json({ 
          message: "Invalid assessment data", 
          errors: error.errors.map(e => ({ path: e.path, message: e.message }))
        });
      } else {
        console.error("Assessment processing failed");
        res.status(500).json({ message: "Failed to create assessment" });
      }
    }
  });

  // Test email service configuration
  app.get("/api/email-test", async (req, res) => {
    try {
      const hasApiKey = !!process.env.SENDGRID_API_KEY;
      res.json({ 
        configured: hasApiKey,
        message: hasApiKey ? "SendGrid API key is configured" : "SendGrid API key is missing"
      });
    } catch (error) {
      res.status(500).json({ message: "Error checking email configuration" });
    }
  });

  // Send detailed email report
  app.post("/api/send-report", async (req, res) => {
    try {
      const { email, results } = req.body;
      
      if (!email || !results) {
        return res.status(400).json({ message: "Email and results are required" });
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email address" });
      }

      console.log("Email report request received");
      
      // Ensure we have full recommendations data for the email
      const emailResults = {
        ...results,
        fullRecommendations: results.fullRecommendations || results.recommendations || [],
        totalCommunities: results.totalCommunities || (results.fullRecommendations?.length || results.recommendations?.length || 0)
      };

      await sendDetailedReport({ email, results: emailResults });
      
      res.json({ 
        success: true, 
        message: "Detailed report sent successfully"
      });
    } catch (error) {
      console.error("Email report request failed");
      
      if (error instanceof Error && error.message.includes('unavailable')) {
        return res.status(503).json({
          message: "Email is currently unavailable. You can still view your results on this page."
        });
      }
      
      res.status(500).json({ 
        message: "Failed to send email report. Please try again." 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
