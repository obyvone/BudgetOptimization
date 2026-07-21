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
    <Card className="mb-6 border-slate-200 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <TrendingUp className="h-5 w-5" />
          Available Market Information
        </CardTitle>
        <p className="mt-2 text-sm text-slate-600">Planning information may include fallback estimates and should be independently confirmed.</p>
      </CardHeader>
      <CardContent>
      </CardContent>
    </Card>
  );
}
