import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Download, HandHeart, CreditCard, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import type { RecommendationResult } from "@/lib/types";

interface ResultsSectionProps {
  results: RecommendationResult;
  onBackToAssessment: () => void;
}

export default function ResultsSection({ results, onBackToAssessment }: ResultsSectionProps) {
  const [sortBy, setSortBy] = useState("match");
  const [priceFilter, setPriceFilter] = useState("all");
  const [availableOnly, setAvailableOnly] = useState(false);
  const { toast } = useToast();

  const handleExportResults = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      let yPosition = 30;

      // Header
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("Budget Buddy - Neighborhood Cost Analysis", margin, yPosition);
      
      yPosition += 20;
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, yPosition);
      
      yPosition += 15;
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Your Assessment Summary", margin, yPosition);
      
      yPosition += 10;
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Monthly Budget: $${results.assessment.monthlyBudget.toLocaleString()}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Destination: ${results.assessment.destination}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Household: ${results.assessment.householdSize} (${results.assessment.householdType})`, margin, yPosition);
      yPosition += 6;
      doc.text(`Accommodation: ${results.assessment.accommodationType}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Transport: ${results.assessment.transportMethod}`, margin, yPosition);

      yPosition += 20;
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Recommended Neighborhoods", margin, yPosition);
      yPosition += 10;

      // Recommendations
      results.recommendations.forEach((rec, index) => {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 30;
        }

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text(`${index + 1}. ${rec.name}`, margin, yPosition);
        yPosition += 8;

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Match Score: ${rec.matchScore}%`, margin, yPosition);
        yPosition += 6;
        doc.text(`Total Monthly Cost: $${rec.totalCost.toLocaleString()}`, margin, yPosition);
        yPosition += 6;

        // Cost breakdown
        doc.text(`  • Rent: $${rec.rentCost.toLocaleString()}`, margin + 10, yPosition);
        yPosition += 5;
        doc.text(`  • Transport: $${rec.transportCost}`, margin + 10, yPosition);
        yPosition += 5;
        doc.text(`  • Groceries: $${rec.groceryCost}`, margin + 10, yPosition);
        yPosition += 5;
        doc.text(`  • Utilities: $${rec.utilityCost}`, margin + 10, yPosition);
        yPosition += 8;

        // Description
        const descWords = rec.description.split(' ');
        let line = '';
        for (let i = 0; i < descWords.length; i++) {
          const testLine = line + descWords[i] + ' ';
          const testWidth = doc.getTextWidth(testLine);
          if (testWidth > pageWidth - 2 * margin) {
            doc.text(line, margin, yPosition);
            line = descWords[i] + ' ';
            yPosition += 5;
          } else {
            line = testLine;
          }
        }
        if (line) {
          doc.text(line, margin, yPosition);
          yPosition += 5;
        }

        yPosition += 10;
      });

      // Save the PDF
      doc.save(`budget-buddy-cost-analysis-${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast({
        title: "Report Downloaded!",
        description: "Your personalized neighborhood cost analysis has been saved as a PDF.",
      });
    } catch (error) {
      toast({
        title: "Export Error",
        description: "Unable to generate the PDF report. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleViewDetails = (neighborhoodId: string) => {
    // TODO: Implement neighborhood details view
    alert(`Viewing detailed cost breakdown for ${neighborhoodId}. This would show comprehensive expense analysis, utility costs, and budget planning information.`);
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
