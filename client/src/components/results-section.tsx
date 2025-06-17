import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Download, HandHeart, CreditCard, Users } from "lucide-react";
import type { RecommendationResult } from "@/lib/types";

interface ResultsSectionProps {
  results: RecommendationResult;
  onBackToAssessment: () => void;
}

export default function ResultsSection({ results, onBackToAssessment }: ResultsSectionProps) {
  const [sortBy, setSortBy] = useState("match");
  const [priceFilter, setPriceFilter] = useState("all");
  const [availableOnly, setAvailableOnly] = useState(false);

  const handleExportResults = () => {
    // TODO: Implement PDF/CSV export functionality
    alert("Exporting your personalized recommendations report...");
  };

  const handleViewDetails = (neighborhoodId: string) => {
    // TODO: Implement neighborhood details view
    alert(`Viewing details for ${neighborhoodId}. This would navigate to a detailed view with listings, amenities, and more information.`);
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return "text-secondary";
    if (score >= 80) return "text-accent";
    return "text-neutral-600";
  };

  const getMatchIndicatorColor = (score: number) => {
    if (score >= 90) return "bg-secondary";
    if (score >= 80) return "bg-accent";
    return "bg-neutral-400";
  };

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
        
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-neutral-800">Your Personalized Recommendations</h2>
            <p className="text-neutral-600 mt-2">Based on your budget and preferences, here are the best neighborhoods for you</p>
          </div>
          <Button onClick={handleExportResults} className="bg-accent hover:bg-accent/90">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>

        {/* Filter and Sort */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Sort by:</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="match">Best Match</SelectItem>
                    <SelectItem value="cost">Lowest Cost</SelectItem>
                    <SelectItem value="rating">Highest Rating</SelectItem>
                    <SelectItem value="distance">Closest to Downtown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Price Range:</label>
                <Select value={priceFilter} onValueChange={setPriceFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Prices</SelectItem>
                    <SelectItem value="under-1500">Under $1,500</SelectItem>
                    <SelectItem value="1500-2500">$1,500 - $2,500</SelectItem>
                    <SelectItem value="over-2500">$2,500+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="available-only" 
                  checked={availableOnly}
                  onCheckedChange={(checked) => setAvailableOnly(checked as boolean)}
                />
                <label htmlFor="available-only" className="text-sm text-neutral-600">Available listings only</label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {results.recommendations.map((recommendation) => (
          <Card key={recommendation.id} className="overflow-hidden hover:shadow-xl transition-shadow">
            <img 
              src={recommendation.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6"} 
              alt={`${recommendation.name} neighborhood`}
              className="w-full h-48 object-cover"
            />
            
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xl font-bold text-neutral-800">{recommendation.name}</h3>
                <div className="flex items-center space-x-1">
                  <div className={`w-3 h-3 rounded-full ${getMatchIndicatorColor(recommendation.matchScore)}`}></div>
                  <span className={`text-sm font-medium ${getMatchScoreColor(recommendation.matchScore)}`}>
                    {recommendation.matchScore}% Match
                  </span>
                </div>
              </div>
              
              <p className="text-neutral-600 text-sm mb-4">{recommendation.description}</p>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-600">Estimated Monthly Cost:</span>
                  <span className="font-bold text-primary">${recommendation.totalCost.toLocaleString()}</span>
                </div>
                
                <div className="bg-neutral-50 rounded-lg p-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Rent:</span>
                      <span className="font-medium">${recommendation.rentCost.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Transport:</span>
                      <span className="font-medium">${recommendation.transportCost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Groceries:</span>
                      <span className="font-medium">${recommendation.groceryCost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Utilities:</span>
                      <span className="font-medium">${recommendation.utilityCost}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {recommendation.tags.map((tag) => (
                  <span 
                    key={tag}
                    className="px-2 py-1 bg-primary/10 text-primary rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              
              <Button 
                onClick={() => handleViewDetails(recommendation.name.toLowerCase().replace(/\s+/g, '-'))}
                className="w-full"
              >
                View Details & Listings
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Resources */}
      <Card>
        <CardHeader>
          <h3 className="text-xl font-bold text-neutral-800">Additional Resources for Newcomers</h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border border-neutral-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer">
              <HandHeart className="text-primary h-8 w-8 mb-3" />
              <h4 className="font-medium text-neutral-800 mb-2">Settlement Services</h4>
              <p className="text-sm text-neutral-600">Find local organizations that help newcomers with housing, employment, and integration support.</p>
              <button className="text-primary text-sm font-medium mt-2 hover:underline">Learn More →</button>
            </div>
            
            <div className="p-4 border border-neutral-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer">
              <CreditCard className="text-primary h-8 w-8 mb-3" />
              <h4 className="font-medium text-neutral-800 mb-2">Financial Assistance</h4>
              <p className="text-sm text-neutral-600">Discover subsidies, grants, and low-income housing programs available in your area.</p>
              <button className="text-primary text-sm font-medium mt-2 hover:underline">Explore Options →</button>
            </div>
            
            <div className="p-4 border border-neutral-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer">
              <Users className="text-primary h-8 w-8 mb-3" />
              <h4 className="font-medium text-neutral-800 mb-2">Community Networks</h4>
              <p className="text-sm text-neutral-600">Connect with local cultural communities and volunteer programs to build your social network.</p>
              <button className="text-primary text-sm font-medium mt-2 hover:underline">Connect Now →</button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
