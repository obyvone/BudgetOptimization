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
        {results.marketInsights.warnings.length > 0 && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Budget Reality Check</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              {results.marketInsights.warnings.map((warning, index) => (
                <li key={index}>• {warning}</li>
              ))}
            </ul>
          </div>
        )}
        
        {results.marketInsights.recommendations.length > 0 && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">💡 Smart Recommendations</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              {results.marketInsights.recommendations.map((rec, index) => (
                <li key={index}>• {rec}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
          <div className="p-3 bg-white rounded-lg border">
            <p className="text-xs text-neutral-600">Housing</p>
            <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.housing)}</p>
            <p className="text-xs text-blue-600">From rental sites</p>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <p className="text-xs text-neutral-600">Groceries</p>
            <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.groceries)}</p>
            <p className="text-xs text-green-600">From store flyers</p>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <p className="text-xs text-neutral-600">Transport</p>
            <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.transport)}</p>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <p className="text-xs text-neutral-600">Utilities</p>
            <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.utilities)}</p>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <p className="text-xs text-neutral-600">Buffer</p>
            <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.miscellaneous)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}