import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Download, HandHeart, CreditCard, Users, DollarSign, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import jsPDF from "jspdf";
import type { RecommendationResult } from "@/lib/types";
import MarketInsights from "./market-insights";
import EmailReportDialog from "./email-report-dialog";
import DetailedCostBreakdown from "./detailed-cost-breakdown";

interface ResultsSectionProps {
  results: RecommendationResult;
  onBackToAssessment: () => void;
  onStartOver?: () => void;
}

export default function ResultsSection({ results, onBackToAssessment, onStartOver }: ResultsSectionProps) {
  const [sortBy, setSortBy] = useState("match");
  const [budgetFilter, setBudgetFilter] = useState("all");
  const [transitFilter, setTransitFilter] = useState("all");
  const [selectedNeighborhoods, setSelectedNeighborhoods] = useState<number[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [downloadCount, setDownloadCount] = useState(0);
  const { toast } = useToast();
  const { t } = useLanguage();

  // Helper function to format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Helper function to calculate total monthly living cost for buying
  const calculateMonthlyBuyingCost = (neighborhood: any) => {
    const purchasePrice = neighborhood.purchasePrice || 500000;
    const downPayment = results.assessment.downPayment || 0;
    const mortgageAmount = purchasePrice - downPayment;
    
    // 5.5% interest rate, 25 year amortization
    const monthlyRate = 0.055 / 12;
    const numPayments = 25 * 12;
    
    let monthlyMortgage = 0;
    if (mortgageAmount > 0) {
      monthlyMortgage = mortgageAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                       (Math.pow(1 + monthlyRate, numPayments) - 1);
    }
    
    const monthlyPropertyTax = (neighborhood.propertyTax || 4000) / 12;
    const monthlyInsurance = (neighborhood.homeInsurance || 1200) / 12;
    
    // Total housing costs
    const housingCosts = monthlyMortgage + monthlyPropertyTax + monthlyInsurance;
    
    // Other living expenses
    const otherExpenses = neighborhood.transportCost + neighborhood.groceryCost + neighborhood.utilityCost;
    
    // Add 15% buffer for miscellaneous expenses (personal care, entertainment, savings, etc.)
    const miscellaneousBuffer = (housingCosts + otherExpenses) * 0.15;
    
    return housingCosts + otherExpenses + miscellaneousBuffer;
  };

  // Helper function to calculate total monthly living cost for renting
  const calculateMonthlyRentingCost = (neighborhood: any) => {
    // Total living expenses including rent
    const totalExpenses = neighborhood.rentCost + neighborhood.transportCost + 
                         neighborhood.groceryCost + neighborhood.utilityCost;
    
    // Add 15% buffer for miscellaneous expenses (personal care, entertainment, savings, etc.)
    const miscellaneousBuffer = totalExpenses * 0.15;
    
    return totalExpenses + miscellaneousBuffer;
  };

  // Helper function to calculate just the housing cost portion
  const calculateHousingCost = (neighborhood: any) => {
    if (results.assessment.housingIntent === 'buy') {
      const purchasePrice = neighborhood.purchasePrice || 500000;
      const downPayment = results.assessment.downPayment || 0;
      const mortgageAmount = purchasePrice - downPayment;
      
      const monthlyRate = 0.055 / 12;
      const numPayments = 25 * 12;
      
      let monthlyMortgage = 0;
      if (mortgageAmount > 0) {
        monthlyMortgage = mortgageAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                         (Math.pow(1 + monthlyRate, numPayments) - 1);
      }
      
      const monthlyPropertyTax = (neighborhood.propertyTax || 4000) / 12;
      const monthlyInsurance = (neighborhood.homeInsurance || 1200) / 12;
      
      return monthlyMortgage + monthlyPropertyTax + monthlyInsurance;
    } else {
      return neighborhood.rentCost;
    }
  };

  // Get communities within user's budget
  const getCommunitiesInBudget = () => {
    return results.recommendations.filter(rec => {
      const monthlyCost = results.assessment.housingIntent === 'buy' 
        ? calculateMonthlyBuyingCost(rec) 
        : calculateMonthlyRentingCost(rec);
      return monthlyCost <= results.assessment.monthlyBudget;
    });
  };

  // Get affordable communities (bottom 30% price range)
  const getAffordableCommunities = () => {
    const sortedByCost = [...results.recommendations].sort((a, b) => {
      const aCost = results.assessment.housingIntent === 'buy' 
        ? calculateMonthlyBuyingCost(a) 
        : calculateMonthlyRentingCost(a);
      const bCost = results.assessment.housingIntent === 'buy' 
        ? calculateMonthlyBuyingCost(b) 
        : calculateMonthlyRentingCost(b);
      return aCost - bCost;
    });
    const count = Math.ceil(sortedByCost.length * 0.3);
    return sortedByCost.slice(0, count);
  };

  // Get premium communities (top 30% price range)
  const getPremiumCommunities = () => {
    const sortedByCost = [...results.recommendations].sort((a, b) => {
      const aCost = results.assessment.housingIntent === 'buy' 
        ? calculateMonthlyBuyingCost(a) 
        : calculateMonthlyRentingCost(a);
      const bCost = results.assessment.housingIntent === 'buy' 
        ? calculateMonthlyBuyingCost(b) 
        : calculateMonthlyRentingCost(b);
      return bCost - aCost;
    });
    const count = Math.ceil(sortedByCost.length * 0.3);
    return sortedByCost.slice(0, count);
  };

  // Get affordable price range
  const getAffordableRange = () => {
    const affordable = getAffordableCommunities();
    if (affordable.length === 0) return { min: 0, max: 0 };
    
    const costs = affordable.map(community => 
      results.assessment.housingIntent === 'buy' 
        ? calculateMonthlyBuyingCost(community) 
        : calculateMonthlyRentingCost(community)
    );
    return {
      min: Math.min(...costs),
      max: Math.max(...costs)
    };
  };

  // Get premium price range
  const getPremiumRange = () => {
    const premium = getPremiumCommunities();
    if (premium.length === 0) return { min: 0, max: 0 };
    
    const costs = premium.map(community => 
      results.assessment.housingIntent === 'buy' 
        ? calculateMonthlyBuyingCost(community) 
        : calculateMonthlyRentingCost(community)
    );
    return {
      min: Math.min(...costs),
      max: Math.max(...costs)
    };
  };

  const handleExportResults = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      let yPosition = 30;

      // Header
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("BoT buddy - Neighborhood Cost Analysis", margin, yPosition);
      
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

  // Budget-based filtering logic
  const applyFilters = (recommendations: typeof results.recommendations) => {
    let filtered = [...recommendations];

    // Budget filter
    if (budgetFilter !== "all") {
      const userBudget = results.assessment.monthlyBudget;
      filtered = filtered.filter(r => {
        const ratio = userBudget / r.totalCost;
        if (budgetFilter === "within") return ratio >= 1.0;
        if (budgetFilter === "stretch") return ratio >= 0.8 && ratio < 1.0;
        if (budgetFilter === "tight") return ratio < 0.8;
        return true;
      });
    }

    // Transit accessibility filter
    if (transitFilter !== "all") {
      filtered = filtered.filter(r => {
        if (transitFilter === "excellent") return r.walkabilityScore >= 4;
        if (transitFilter === "good") return r.walkabilityScore >= 3;
        if (transitFilter === "basic") return r.walkabilityScore < 3;
        return true;
      });
    }

    // Sorting
    if (sortBy === "match") {
      filtered.sort((a, b) => b.matchScore - a.matchScore);
    } else if (sortBy === "price") {
      filtered.sort((a, b) => a.totalCost - b.totalCost);
    } else if (sortBy === "transit") {
      filtered.sort((a, b) => b.walkabilityScore - a.walkabilityScore);
    }

    return filtered;
  };

  const filteredRecommendations = applyFilters(results.recommendations);

  // Comparison functionality
  const toggleComparison = (neighborhoodId: number) => {
    setSelectedNeighborhoods(prev => {
      if (prev.includes(neighborhoodId)) {
        return prev.filter(id => id !== neighborhoodId);
      } else if (prev.length < 3) {
        return [...prev, neighborhoodId];
      } else {
        toast({
          title: "Maximum Reached",
          description: "You can compare up to 3 neighborhoods at once.",
          variant: "destructive",
        });
        return prev;
      }
    });
  };

  const getComparisonData = () => {
    return results.recommendations.filter(r => selectedNeighborhoods.includes(r.id));
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex gap-3 mb-4">
          <Button 
            variant="ghost" 
            onClick={onBackToAssessment}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Edit Assessment
          </Button>
          {onStartOver && (
            <Button 
              variant="outline" 
              onClick={onStartOver}
              className="text-blue-600 border-blue-600 hover:bg-blue-50"
            >
              🔄 Start Fresh Assessment
            </Button>
          )}
        </div>
        
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-neutral-800">{t.resultsTitle}</h2>
            <p className="text-base text-neutral-500 mb-2 italic">{t.resultsSubtitle}</p>
            <p className="text-neutral-600 mt-2">
              Showing {filteredRecommendations.length} of {results.recommendations.length} {t.resultsDescription}
              {budgetFilter !== "all" || transitFilter !== "all" ? " (filtered)" : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleExportResults} className="bg-accent hover:bg-accent/90">
              <Download className="mr-2 h-4 w-4" />
              {t.exportReport}
            </Button>
            <Button 
              onClick={() => {
                setDownloadCount(prev => prev + 1);
                setShowEmailDialog(true);
              }}
              variant="outline" 
              className="border-blue-600 text-blue-600 hover:bg-blue-50"
            >
              📧 Email Detailed Report
            </Button>
          </div>
        </div>

        {/* Real-Time Market Analysis */}
        <MarketInsights results={results} formatCurrency={formatCurrency} />

        {/* Budget Breakdown & Cost Analysis */}
        <Card className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <DollarSign className="h-5 w-5" />
              Your Smart Affordability Analysis
            </CardTitle>
            <p className="text-sm text-blue-600 mt-2">
              Real-time breakdown showing what your {formatCurrency(results.assessment.monthlyBudget)} budget can access across Nova Scotia's housing market
            </p>
          </CardHeader>
          <CardContent>
            {/* Budget Status */}
            <div className="mb-6 p-4 bg-white rounded-lg border">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-700">Communities You Can Afford</h4>
                  <p className="text-2xl font-bold text-green-600">{getCommunitiesInBudget().length}</p>
                  <p className="text-sm text-green-600">out of {results.recommendations.length} total</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-700">Most Affordable Option</h4>
                  <p className="text-lg font-bold text-blue-600">
                    {getAffordableCommunities().length > 0 ? formatCurrency(
                      results.assessment.housingIntent === 'buy' 
                        ? calculateMonthlyBuyingCost(getAffordableCommunities()[0])
                        : calculateMonthlyRentingCost(getAffordableCommunities()[0])
                    ) : 'N/A'}
                  </p>
                  <p className="text-sm text-blue-600">
                    {getAffordableCommunities().length > 0 ? getAffordableCommunities()[0].name : 'No options'}
                  </p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-purple-700">High-End Communities</h4>
                  <p className="text-lg font-bold text-purple-600">
                    {getPremiumCommunities().length > 0 ? formatCurrency(getPremiumRange().min) : 'N/A'}
                  </p>
                  <p className="text-sm text-purple-600">
                    {getPremiumCommunities().length > 0 ? 
                      (results.assessment.monthlyBudget >= getPremiumRange().min ? 
                        'You can access premium locations!' : 
                        'Entry point for most desirable areas'
                      ) : 'No premium options available'}
                  </p>
                </div>
              </div>
            </div>

            {/* Detailed Cost Breakdown */}
            {getCommunitiesInBudget().length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-neutral-800 mb-4">Your Top Affordable Options - Detailed Cost Breakdown</h4>
                <p className="text-sm text-neutral-600 mb-4">Here are detailed monthly costs for your best matches within your ${results.assessment.monthlyBudget.toLocaleString()} budget:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getCommunitiesInBudget().slice(0, 4).map((community, index) => {
                    const housingCost = results.assessment.housingIntent === 'buy' 
                      ? calculateHousingCost(community) 
                      : community.rentCost;
                    const totalCost = results.assessment.housingIntent === 'buy' 
                      ? calculateMonthlyBuyingCost(community) 
                      : calculateMonthlyRentingCost(community);
                    const miscBuffer = (housingCost + community.transportCost + community.groceryCost + community.utilityCost) * 0.15;
                    
                    return (
                      <div key={index} className="bg-white p-4 rounded-lg border">
                        <h5 className="font-semibold text-neutral-700 mb-3">{community.name}</h5>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>🏠 {results.assessment.housingIntent === 'buy' ? 'Mortgage + Taxes + Insurance' : 'Rent'}:</span>
                            <span className="font-medium">{formatCurrency(housingCost)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>🚗 Transportation:</span>
                            <span className="font-medium">{formatCurrency(community.transportCost)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>🛒 Groceries:</span>
                            <span className="font-medium">{formatCurrency(community.groceryCost)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>⚡ Utilities:</span>
                            <span className="font-medium">{formatCurrency(community.utilityCost)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span>💡 Miscellaneous (15%):</span>
                            <span className="font-medium">{formatCurrency(miscBuffer)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2 font-semibold">
                            <span>💰 Total Monthly Cost:</span>
                            <span className={totalCost <= results.assessment.monthlyBudget ? 'text-green-600' : 'text-red-600'}>
                              {formatCurrency(totalCost)}
                            </span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Remaining from your budget:</span>
                            <span className={results.assessment.monthlyBudget - totalCost >= 0 ? 'text-green-600' : 'text-red-600'}>
                              {formatCurrency(results.assessment.monthlyBudget - totalCost)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Hidden Costs Warning */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-semibold text-yellow-800 mb-2">💡 Additional Costs to Consider</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-yellow-700">
                <div>
                  <strong>Moving & Setup:</strong>
                  <ul className="ml-4 list-disc">
                    <li>Moving truck/service ($500-2000)</li>
                    <li>Utility deposits ($100-300)</li>
                    <li>Internet setup ($50-100)</li>
                  </ul>
                </div>
                <div>
                  <strong>Monthly Variables:</strong>
                  <ul className="ml-4 list-disc">
                    <li>Personal care ($50-150)</li>
                    <li>Entertainment ($100-300)</li>
                    <li>Emergency fund (5-10% of income)</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filter and Sort Controls */}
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
                    <SelectItem value="price">Lowest Cost</SelectItem>
                    <SelectItem value="transit">Best Transit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Budget Fit:</label>
                <Select value={budgetFilter} onValueChange={setBudgetFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Options</SelectItem>
                    <SelectItem value="within">Within Budget</SelectItem>
                    <SelectItem value="stretch">Stretch Budget</SelectItem>
                    <SelectItem value="tight">Over Budget</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-neutral-600 mb-1">Transit Access:</label>
                <Select value={transitFilter} onValueChange={setTransitFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="excellent">Excellent (4-5)</SelectItem>
                    <SelectItem value="good">Good (3+)</SelectItem>
                    <SelectItem value="basic">Basic (&lt;3)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {selectedNeighborhoods.length > 0 && (
                <Button 
                  onClick={() => setShowComparison(!showComparison)}
                  variant="outline"
                  className="ml-auto"
                >
                  Compare ({selectedNeighborhoods.length})
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Real-time Comparison Panel */}
        {showComparison && selectedNeighborhoods.length > 1 && (
          <Card className="mb-6 border-primary">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Neighborhood Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Feature</th>
                      {getComparisonData().map(neighborhood => (
                        <th key={neighborhood.id} className="text-left p-2 min-w-[120px]">
                          {neighborhood.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Monthly Cost</td>
                      {getComparisonData().map(neighborhood => (
                        <td key={neighborhood.id} className="p-2">
                          ${neighborhood.totalCost.toLocaleString()}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Housing Cost</td>
                      {getComparisonData().map(neighborhood => (
                        <td key={neighborhood.id} className="p-2">
                          ${(neighborhood.housingCost || neighborhood.rentCost).toLocaleString()}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Transit Score</td>
                      {getComparisonData().map(neighborhood => (
                        <td key={neighborhood.id} className="p-2">
                          {neighborhood.walkabilityScore}/5
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Match Score</td>
                      {getComparisonData().map(neighborhood => (
                        <td key={neighborhood.id} className="p-2">
                          <span className={getMatchScoreColor(neighborhood.matchScore)}>
                            {neighborhood.matchScore}%
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Safety Rating</td>
                      {getComparisonData().map(neighborhood => (
                        <td key={neighborhood.id} className="p-2">
                          {neighborhood.safetyRating}/5
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <Button 
                onClick={() => {
                  setSelectedNeighborhoods([]);
                  setShowComparison(false);
                }}
                variant="outline"
                className="mt-4"
              >
                Clear Comparison
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Section Separator */}
      <div className="my-8 text-center">
        <div className="border-t border-neutral-200 mb-4"></div>
        <h3 className="text-2xl font-bold text-neutral-800 mb-2">All Community Options</h3>
        <p className="text-neutral-600">Browse all {filteredRecommendations.length} communities that match your preferences. Use filters to narrow down your search.</p>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {filteredRecommendations.map((recommendation) => (
          <Card key={recommendation.id} className="overflow-hidden hover:shadow-xl transition-shadow">
            <img 
              src={recommendation.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6"} 
              alt={`${recommendation.name} neighborhood`}
              className="w-full h-48 object-cover"
            />
            
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xl font-bold text-neutral-800">{recommendation.name}</h3>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    checked={selectedNeighborhoods.includes(recommendation.id)}
                    onCheckedChange={() => toggleComparison(recommendation.id)}
                    className="data-[state=checked]:bg-primary"
                  />
                  <div className="flex items-center space-x-1">
                    <div className={`w-3 h-3 rounded-full ${getMatchIndicatorColor(recommendation.matchScore)}`}></div>
                    <span className={`text-sm font-medium ${getMatchScoreColor(recommendation.matchScore)}`}>
                      {recommendation.matchScore}% Match
                    </span>
                  </div>
                </div>
              </div>
              
              <p className="text-neutral-600 text-sm mb-4">{recommendation.description}</p>
              
              <div className="space-y-3 mb-4">
                {/* Budget Impact Indicator */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-600">Estimated Monthly Cost:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary">${recommendation.totalCost.toLocaleString()}</span>
                    {(() => {
                      const ratio = results.assessment.monthlyBudget / recommendation.totalCost;
                      if (ratio >= 1.2) return <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Well within budget</span>;
                      if (ratio >= 1.0) return <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Within budget</span>;
                      if (ratio >= 0.8) return <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">Stretch budget</span>;
                      return <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Over budget</span>;
                    })()}
                  </div>
                </div>
                
                <div className="bg-neutral-50 rounded-lg p-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-600">
                        {results.assessment.housingIntent === "buy" ? "Housing:" : "Rent:"}
                      </span>
                      <span className="font-medium">
                        ${(recommendation.housingCost || recommendation.rentCost).toLocaleString()}
                      </span>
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
              
              {/* Transit and Services Access */}
              <div className="bg-blue-50 rounded-lg p-3 mb-4">
                <h4 className="font-medium text-sm mb-2">Access to Transit & Services</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-600">Transit Score:</span>
                    <div className="flex items-center gap-1">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(star => (
                          <div 
                            key={star}
                            className={`w-3 h-3 rounded-full ${
                              star <= recommendation.walkabilityScore 
                                ? 'bg-blue-500' 
                                : 'bg-neutral-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-medium">
                        {recommendation.walkabilityScore === 5 ? 'Excellent' :
                         recommendation.walkabilityScore >= 4 ? 'Very Good' :
                         recommendation.walkabilityScore >= 3 ? 'Good' : 'Limited'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-600">Safety Rating:</span>
                    <div className="flex items-center gap-1">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(star => (
                          <div 
                            key={star}
                            className={`w-3 h-3 rounded-full ${
                              star <= recommendation.safetyRating 
                                ? 'bg-green-500' 
                                : 'bg-neutral-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-medium">{recommendation.safetyRating}/5</span>
                    </div>
                  </div>
                </div>
                
                {/* Service Proximity Indicators */}
                <div className="mt-3 grid grid-cols-3 gap-1 text-xs">
                  {recommendation.proximities.slice(0, 6).map(service => (
                    <span key={service} className="bg-white px-2 py-1 rounded text-center">
                      {service.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  ))}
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

      {/* Email Report Dialog */}
      <EmailReportDialog
        isOpen={showEmailDialog}
        onClose={() => setShowEmailDialog(false)}
        results={results}
        isFirstDownload={downloadCount === 1}
      />
    </div>
  );
}
