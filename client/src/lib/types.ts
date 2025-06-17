import type { Assessment, Neighborhood } from "@shared/schema";

export interface NeighborhoodRecommendation extends Neighborhood {
  matchScore: number;
  totalCost: number;
}

export interface RecommendationResult {
  assessment: Assessment;
  recommendations: NeighborhoodRecommendation[];
}
