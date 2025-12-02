import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import type { RecommendationResult } from "@/lib/types";

interface MarketInsightsProps {
  results: RecommendationResult;
  formatCurrency: (amount: number) => string;
}

export default function MarketInsights({ results, formatCurrency }: MarketInsightsProps) {
  if (!results.marketInsights) return null;

  return (
    <Card className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-800">
          <TrendingUp className="h-5 w-5" />
          Live Market Intelligence
        </CardTitle>
        <p className="text-sm text-green-600 mt-2">
          Fresh data from Nova Scotia rental sites and grocery stores - updated within 24 hours
        </p>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-neutral-600 text-center py-4">
          Market insights analysis in progress...
        </p>
      </CardContent>
    </Card>
  );
}