import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Lock, Star, MapPin, DollarSign, Bus, Shield } from "lucide-react";
import type { RecommendationResult } from "@/lib/types";

interface PreviewSectionProps {
  results: RecommendationResult;
  onBackToAssessment: () => void;
  onProceedToResults: () => void;
  onUpgradeToPremium: () => void;
}

export default function PreviewSection({ 
  results, 
  onBackToAssessment, 
  onProceedToResults,
  onUpgradeToPremium 
}: PreviewSectionProps) {
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<number | null>(null);

  return (
    <div>
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={onBackToAssessment}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Assessment
        </Button>
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-neutral-800 mb-4">Your Cost Analysis Results</h2>
          <p className="text-lg text-neutral-600 max-w-3xl mx-auto">
            Based on your budget and preferences, we analyzed {results.recommendations.length} neighborhoods that match your criteria. 
            Here are the estimated living costs for each area:
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <DollarSign className="h-8 w-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold">
                {results.assessment.housingIntent === "buy" ? "Average Housing Cost" : "Average Rent"}
              </h3>
              <p className="text-2xl font-bold text-primary">
                ${Math.round(results.recommendations.reduce((sum, r) => sum + (r.housingCost || r.rentCost), 0) / results.recommendations.length).toLocaleString()}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Star className="h-8 w-8 text-secondary mx-auto mb-2" />
              <h3 className="font-semibold">Best Match</h3>
              <p className="text-2xl font-bold text-secondary">
                {Math.max(...results.recommendations.map(r => r.matchScore))}% Match
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <MapPin className="h-8 w-8 text-accent mx-auto mb-2" />
              <h3 className="font-semibold">Locations Found</h3>
              <p className="text-2xl font-bold text-accent">
                {results.recommendations.length} Areas
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Basic Neighborhood Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {results.recommendations.map((recommendation, index) => (
          <Card 
            key={recommendation.id} 
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedNeighborhood === index ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedNeighborhood(selectedNeighborhood === index ? null : index)}
          >
            <img 
              src={recommendation.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6"} 
              alt={`${recommendation.name} neighborhood`}
              className="w-full h-32 object-cover"
            />
            
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-lg">{recommendation.name}</h3>
                <Badge variant={recommendation.matchScore >= 90 ? "default" : recommendation.matchScore >= 80 ? "secondary" : "outline"}>
                  {recommendation.matchScore}% Match
                </Badge>
              </div>
              
              <p className="text-neutral-600 text-sm mb-3 line-clamp-2">{recommendation.description}</p>
              
              {/* Cost Estimates */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">
                    {results.assessment.housingIntent === "buy" ? "Est. Housing Cost:" : "Est. Rent:"}
                  </span>
                  <span className="font-semibold">${(recommendation.housingCost || recommendation.rentCost).toLocaleString()}/mo</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">Est. Total Cost:</span>
                  <span className="font-semibold text-primary">${recommendation.totalCost.toLocaleString()}/mo</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">Transport Score:</span>
                  <div className="flex items-center gap-1">
                    <Bus className="h-3 w-3" />
                    <span>{recommendation.walkabilityScore}/5</span>
                  </div>
                </div>
              </div>

              {/* Premium Content Teaser */}
              {selectedNeighborhood === index && (
                <div className="mt-4 p-3 bg-neutral-50 rounded-lg border-2 border-dashed border-neutral-300">
                  <div className="flex items-center gap-2 mb-2">
                    <Lock className="h-4 w-4 text-neutral-500" />
                    <span className="text-sm font-medium text-neutral-700">Detailed Cost Analysis Available</span>
                  </div>
                  <ul className="text-xs text-neutral-600 space-y-1">
                    <li>• Utility cost breakdowns & hidden expenses</li>
                    <li>• Detailed safety ratings & neighborhood data</li>
                    <li>• School quality & education costs</li>
                    <li>• Local amenities & service costs</li>
                    <li>• Transportation cost optimization</li>
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Premium Upgrade Section */}
      <Card className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl mb-2">Detailed Report Options</CardTitle>
          <p className="text-neutral-600">
            Choose between basic overview or comprehensive neighborhood analysis
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
            <p className="text-sm text-blue-700 font-medium">
              🧪 Testing Mode: Premium features available for proof of concept evaluation
            </p>
          </div>
        </CardHeader>
        <CardContent className="text-center">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="font-semibold mb-3">Basic Cost Report:</h4>
              <ul className="text-sm text-neutral-600 space-y-1">
                <li>✓ Basic housing cost estimates</li>
                <li>✓ General neighborhood overviews</li>
                <li>✓ Basic transportation costs</li>
                <li>✓ Simple affordability scoring</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Detailed Cost Analysis:</h4>
              <ul className="text-sm text-neutral-600 space-y-1">
                <li>✓ Utility cost breakdowns & hidden expenses</li>
                <li>✓ Detailed safety data & insurance costs</li>
                <li>✓ School costs & education expenses</li>
                <li>✓ Local service costs & amenity pricing</li>
                <li>✓ Transportation cost optimization</li>
                <li>✓ Market trends & budget projections</li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={onProceedToResults}
              variant="outline"
              size="lg"
            >
              View Basic Report
            </Button>
            <Button 
              onClick={onUpgradeToPremium}
              size="lg"
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90"
            >
              <Shield className="mr-2 h-4 w-4" />
              View Detailed Report (Test Mode)
            </Button>
          </div>
          
          <p className="text-xs text-neutral-500 mt-4">
            In production: Detailed reports would require payment for comprehensive market data access
          </p>
        </CardContent>
      </Card>
    </div>
  );
}