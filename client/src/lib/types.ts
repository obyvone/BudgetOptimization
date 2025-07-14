import type { Assessment, Neighborhood } from "@shared/schema";

export interface NeighborhoodRecommendation extends Neighborhood {
  matchScore: number;
  totalCost: number;
  housingCost: number;
}

export interface RecommendationResult {
  assessment: Assessment;
  recommendations: NeighborhoodRecommendation[];
  realTimeAnalysis?: {
    canAffordRent: boolean;
    canAffordMortgage: boolean;
    availableBedroomOptions: number[];
    remainingBudget: number;
    warnings: string[];
    recommendations: string[];
    breakdown: {
      housing: number;
      groceries: number;
      transport: number;
      utilities: number;
      miscellaneous: number;
    };
  };
  marketInsights?: {
    warnings: string[];
    recommendations: string[];
    breakdown: {
      housing: number;
      groceries: number;
      transport: number;
      utilities: number;
      miscellaneous: number;
    };
  };
}
