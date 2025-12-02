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

  // Get transportation methods from assessment (support both old and new format)
  const getTransportMethods = () => {
    const methods = (results.assessment.transportMethods || []).filter(Boolean);
    // Fallback for old single method format
    if (methods.length === 0 && (results.assessment as any).transportMethod) {
      return [(results.assessment as any).transportMethod].filter(Boolean);
    }
    return methods;
  };

  // Calculate transportation cost by method
  const getTransportCostByMethod = (method: string, baseTransportCost: number) => {
    // Cost multipliers and base estimates for different transport methods
    const costEstimates: Record<string, { multiplier: number; label: string; icon: string }> = {
      "public-transit": { multiplier: 0.7, label: "Public Transit", icon: "🚌" },
      "car": { multiplier: 1.5, label: "Personal Vehicle", icon: "🚗" },
      "walking": { multiplier: 0.1, label: "Walking", icon: "🚶" },
      "cycling": { multiplier: 0.2, label: "Cycling", icon: "🚴" },
      "combination": { multiplier: 1.0, label: "Combination", icon: "🔄" }
    };
    
    const estimate = costEstimates[method] || { multiplier: 1.0, label: method, icon: "🚗" };
    return {
      ...estimate,
      cost: Math.round(baseTransportCost * estimate.multiplier)
    };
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
      doc.text("BoS App - Neighborhood Cost Analysis", margin, yPosition);
      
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
      doc.text(`Housing Intent: ${results.assessment.housingIntent === 'buy' ? 'Buy' : 'Rent'}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Transport: ${(results.assessment.transportMethods || []).join(', ') || 'Not specified'}`, margin, yPosition);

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
        {/* Navigation Buttons - Above heading */}
        <div className="flex justify-end gap-3 mb-4">
          <Button 
            variant="outline" 
            onClick={onBackToAssessment}
            className="text-blue-600 border-blue-600 hover:bg-blue-50"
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

        {/* Page Header - Centered */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-neutral-800">{t.resultsTitle}</h2>
          <p className="text-base text-neutral-500 mt-2 italic">{t.resultsSubtitle}</p>
        </div>
        
        {/* Smart Affordability Preview - Bold, larger, left-aligned */}
        <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
          <p className="text-blue-800 text-lg font-bold">
            Smart Affordability Preview: Showing top 3 communities that match your criteria. Get the complete analysis of up to 10 communities with our detailed email report!
          </p>
        </div>

        {/* Budget Breakdown & Cost Analysis */}
        <Card className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <DollarSign className="h-5 w-5" />
              Budget Breakdown & Cost Analysis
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

            {/* Most Affordable Options */}
            {getCommunitiesInBudget().length > 0 && (
              <div className="mb-8">
                <h4 className="font-semibold text-neutral-800 mb-4">🟢 Your Most Affordable Options</h4>
                <p className="text-sm text-neutral-600 mb-4">Communities that fit comfortably within your ${results.assessment.monthlyBudget.toLocaleString()} budget:</p>
                
                {/* Budget Reality Check - moved here */}
                {results.marketInsights?.warnings && results.marketInsights.warnings.length > 0 && (
                  <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Budget Reality Check</h4>
                    <ul className="text-sm text-yellow-700 space-y-1">
                      {results.marketInsights.warnings.map((warning: string, index: number) => (
                        <li key={index}>• {warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {/* Smart Recommendations - moved here */}
                {results.marketInsights?.recommendations && results.marketInsights.recommendations.length > 0 && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">💡 Smart Recommendations</h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      {results.marketInsights.recommendations.map((rec: string, index: number) => (
                        <li key={index}>• {rec}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Cost breakdown blocks - moved here */}
                {results.marketInsights?.breakdown && (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center mb-6">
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
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getCommunitiesInBudget().slice(0, 6).map((community, index) => {
                    const housingCost = results.assessment.housingIntent === 'buy' 
                      ? calculateHousingCost(community) 
                      : community.rentCost;
                    const totalCost = results.assessment.housingIntent === 'buy' 
                      ? calculateMonthlyBuyingCost(community) 
                      : calculateMonthlyRentingCost(community);
                    const miscBuffer = (housingCost + community.transportCost + community.groceryCost + community.utilityCost) * 0.15;
                    
                    return (
                      <div key={index} className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-semibold text-neutral-700">{community.name}</h5>
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            {((results.assessment.monthlyBudget / totalCost - 1) * 100).toFixed(0)}% under budget
                          </span>
                        </div>
                        
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex justify-between">
                            <span>🏠 {results.assessment.housingIntent === 'buy' ? 'Mortgage + Taxes + Insurance' : 'Rent'}:</span>
                            <span className="font-medium">{formatCurrency(housingCost)}</span>
                          </div>
                          
                          {/* Transportation Costs by Selected Methods */}
                          <div className="border rounded-lg p-2 bg-purple-50">
                            <p className="text-xs font-medium text-purple-800 mb-1">🚗 Transportation by Method:</p>
                            {getTransportMethods().length > 0 ? (
                              <div className="space-y-1">
                                {getTransportMethods().map((method: string) => {
                                  const transportInfo = getTransportCostByMethod(method, community.transportCost);
                                  return (
                                    <div key={method} className="flex justify-between text-xs" data-testid={`transport-${method}-${community.id}`}>
                                      <span className="text-purple-700">{transportInfo.icon} {transportInfo.label}:</span>
                                      <span className="font-medium text-purple-900">{formatCurrency(transportInfo.cost)}/mo</span>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="flex justify-between text-xs">
                                <span>🚗 Est. Transportation:</span>
                                <span className="font-medium">{formatCurrency(community.transportCost)}</span>
                              </div>
                            )}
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
                            <span className="text-green-600">{formatCurrency(totalCost)}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Remaining from your budget:</span>
                            <span className="text-green-600 font-medium">
                              {formatCurrency(results.assessment.monthlyBudget - totalCost)}
                            </span>
                          </div>
                        </div>

                        {/* Access to Transit & Services */}
                        <div className="bg-white rounded-lg p-3 mb-3">
                          <h6 className="font-medium text-sm mb-2">Access to Transit & Services</h6>
                          <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                            <div className="flex items-center justify-between">
                              <span className="text-neutral-600">Transit Score:</span>
                              <div className="flex items-center gap-1">
                                <div className="flex">
                                  {[1, 2, 3, 4, 5].map(star => (
                                    <div 
                                      key={star}
                                      className={`w-2 h-2 rounded-full ${
                                        star <= community.walkabilityScore 
                                          ? 'bg-blue-500' 
                                          : 'bg-neutral-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="font-medium">
                                  {community.walkabilityScore === 5 ? 'Excellent' :
                                   community.walkabilityScore >= 4 ? 'Very Good' :
                                   community.walkabilityScore >= 3 ? 'Good' : 'Limited'}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-neutral-600">Safety:</span>
                              <span className="font-medium">{community.safetyRating}/5</span>
                            </div>
                          </div>
                          
                          {/* Transit Options */}
                          <div className="mb-3">
                            <p className="text-xs font-medium text-neutral-700 mb-1">🚌 Transit Options:</p>
                            <div className="flex flex-wrap gap-1">
                              <span className={`text-xs px-2 py-1 rounded ${community.localBus === 'Yes' ? 'bg-green-100 text-green-800' : community.localBus === 'Partial' ? 'bg-yellow-100 text-yellow-800' : 'bg-neutral-100 text-neutral-500'}`} data-testid={`transit-localbus-${community.id}`}>
                                Local Bus: {community.localBus || 'No'}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded ${community.communityShuttle === 'Yes' ? 'bg-green-100 text-green-800' : community.communityShuttle === 'Limited' ? 'bg-yellow-100 text-yellow-800' : 'bg-neutral-100 text-neutral-500'}`} data-testid={`transit-shuttle-${community.id}`}>
                                Shuttle: {community.communityShuttle || 'No'}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded ${community.intercityBus === 'Yes' ? 'bg-green-100 text-green-800' : community.intercityBus === 'Nearby' ? 'bg-yellow-100 text-yellow-800' : 'bg-neutral-100 text-neutral-500'}`} data-testid={`transit-intercity-${community.id}`}>
                                Intercity: {community.intercityBus || 'No'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Available Services Section */}
                        <div className="bg-white rounded-lg p-3">
                          <h6 className="font-medium text-sm mb-2">📍 Available Services</h6>
                          
                          {/* Hospitals */}
                          {community.hospitals && community.hospitals.length > 0 && community.hospitals[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-hospitals-${community.id}`}>
                              <p className="text-xs font-medium text-red-700">🏥 Hospitals:</p>
                              <p className="text-xs text-neutral-600">{community.hospitals.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Walk-in Clinics */}
                          {community.walkInClinics && community.walkInClinics.length > 0 && community.walkInClinics[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-clinics-${community.id}`}>
                              <p className="text-xs font-medium text-pink-700">🩺 Walk-in Clinics:</p>
                              <p className="text-xs text-neutral-600">{community.walkInClinics.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Grocery Stores */}
                          {community.groceryStores && community.groceryStores.length > 0 && (
                            <div className="mb-2" data-testid={`services-grocery-${community.id}`}>
                              <p className="text-xs font-medium text-green-700">🛒 Grocery Stores:</p>
                              <p className="text-xs text-neutral-600">{community.groceryStores.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Restaurants */}
                          {community.restaurants && community.restaurants.length > 0 && (
                            <div className="mb-2" data-testid={`services-restaurants-${community.id}`}>
                              <p className="text-xs font-medium text-orange-700">🍽️ Restaurants:</p>
                              <p className="text-xs text-neutral-600">{community.restaurants.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Universities */}
                          {community.universities && community.universities.length > 0 && community.universities[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-universities-${community.id}`}>
                              <p className="text-xs font-medium text-purple-700">🎓 Universities:</p>
                              <p className="text-xs text-neutral-600">{community.universities.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* English Schools */}
                          {community.englishSchools && community.englishSchools.length > 0 && community.englishSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-english-schools-${community.id}`}>
                              <p className="text-xs font-medium text-blue-700">📚 English Schools:</p>
                              <p className="text-xs text-neutral-600">{community.englishSchools.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* French Acadian Schools */}
                          {community.frenchAcadianSchools && community.frenchAcadianSchools.length > 0 && community.frenchAcadianSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-french-acadian-${community.id}`}>
                              <p className="text-xs font-medium text-indigo-700">🇫🇷 French-Acadian Schools:</p>
                              <p className="text-xs text-neutral-600">{community.frenchAcadianSchools.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* French Immersion Schools */}
                          {community.frenchImmersionSchools && community.frenchImmersionSchools.length > 0 && community.frenchImmersionSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-french-immersion-${community.id}`}>
                              <p className="text-xs font-medium text-cyan-700">🌐 French-Immersion Schools:</p>
                              <p className="text-xs text-neutral-600">{community.frenchImmersionSchools.join('; ')}</p>
                            </div>
                          )}
                        </div>

                        </div>
                    );
                  })}
                </div>
                
                {/* Communities count - centered below cards */}
                <p className="text-neutral-600 text-center mt-6">
                  Showing {filteredRecommendations.length} of {results.recommendations.length} {t.resultsDescription}
                  {budgetFilter !== "all" || transitFilter !== "all" ? " (filtered)" : ""}
                </p>
              </div>
            )}

            {/* Premium/Stretch Budget Options */}
            <div className="mb-8">
              <h4 className="font-semibold text-neutral-800 mb-4">🟡 Premium & Stretch Budget Options</h4>
              <p className="text-sm text-neutral-600 mb-4">Higher-end communities that may require stretching your budget or considering as future goals:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRecommendations
                  .filter(community => {
                    const totalCost = results.assessment.housingIntent === 'buy' 
                      ? calculateMonthlyBuyingCost(community) 
                      : calculateMonthlyRentingCost(community);
                    return totalCost > results.assessment.monthlyBudget;
                  })
                  .slice(0, 6)
                  .map((community, index) => {
                    const housingCost = results.assessment.housingIntent === 'buy' 
                      ? calculateHousingCost(community) 
                      : community.rentCost;
                    const totalCost = results.assessment.housingIntent === 'buy' 
                      ? calculateMonthlyBuyingCost(community) 
                      : calculateMonthlyRentingCost(community);
                    const miscBuffer = (housingCost + community.transportCost + community.groceryCost + community.utilityCost) * 0.15;
                    const overBudget = totalCost - results.assessment.monthlyBudget;
                    
                    return (
                      <div key={index} className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-semibold text-neutral-700">{community.name}</h5>
                          <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                            {formatCurrency(overBudget)} over budget
                          </span>
                        </div>
                        
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex justify-between">
                            <span>🏠 {results.assessment.housingIntent === 'buy' ? 'Mortgage + Taxes + Insurance' : 'Rent'}:</span>
                            <span className="font-medium">{formatCurrency(housingCost)}</span>
                          </div>
                          
                          {/* Transportation Costs by Selected Methods */}
                          <div className="border rounded-lg p-2 bg-purple-50">
                            <p className="text-xs font-medium text-purple-800 mb-1">🚗 Transportation by Method:</p>
                            {getTransportMethods().length > 0 ? (
                              <div className="space-y-1">
                                {getTransportMethods().map((method: string) => {
                                  const transportInfo = getTransportCostByMethod(method, community.transportCost);
                                  return (
                                    <div key={method} className="flex justify-between text-xs" data-testid={`transport-premium-${method}-${community.id}`}>
                                      <span className="text-purple-700">{transportInfo.icon} {transportInfo.label}:</span>
                                      <span className="font-medium text-purple-900">{formatCurrency(transportInfo.cost)}/mo</span>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="flex justify-between text-xs">
                                <span>🚗 Est. Transportation:</span>
                                <span className="font-medium">{formatCurrency(community.transportCost)}</span>
                              </div>
                            )}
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
                            <span className="text-orange-600">{formatCurrency(totalCost)}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Additional income needed:</span>
                            <span className="text-orange-600 font-medium">
                              {formatCurrency(overBudget)}/month
                            </span>
                          </div>
                        </div>

                        {/* Access to Transit & Services */}
                        <div className="bg-white rounded-lg p-3 mb-3">
                          <h6 className="font-medium text-sm mb-2">Access to Transit & Services</h6>
                          <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                            <div className="flex items-center justify-between">
                              <span className="text-neutral-600">Transit Score:</span>
                              <div className="flex items-center gap-1">
                                <div className="flex">
                                  {[1, 2, 3, 4, 5].map(star => (
                                    <div 
                                      key={star}
                                      className={`w-2 h-2 rounded-full ${
                                        star <= community.walkabilityScore 
                                          ? 'bg-blue-500' 
                                          : 'bg-neutral-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="font-medium">
                                  {community.walkabilityScore === 5 ? 'Excellent' :
                                   community.walkabilityScore >= 4 ? 'Very Good' :
                                   community.walkabilityScore >= 3 ? 'Good' : 'Limited'}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-neutral-600">Safety:</span>
                              <span className="font-medium">{community.safetyRating}/5</span>
                            </div>
                          </div>
                          
                          {/* Transit Options */}
                          <div className="mb-3">
                            <p className="text-xs font-medium text-neutral-700 mb-1">🚌 Transit Options:</p>
                            <div className="flex flex-wrap gap-1">
                              <span className={`text-xs px-2 py-1 rounded ${community.localBus === 'Yes' ? 'bg-green-100 text-green-800' : community.localBus === 'Partial' ? 'bg-yellow-100 text-yellow-800' : 'bg-neutral-100 text-neutral-500'}`} data-testid={`transit-localbus-${community.id}`}>
                                Local Bus: {community.localBus || 'No'}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded ${community.communityShuttle === 'Yes' ? 'bg-green-100 text-green-800' : community.communityShuttle === 'Limited' ? 'bg-yellow-100 text-yellow-800' : 'bg-neutral-100 text-neutral-500'}`} data-testid={`transit-shuttle-${community.id}`}>
                                Shuttle: {community.communityShuttle || 'No'}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded ${community.intercityBus === 'Yes' ? 'bg-green-100 text-green-800' : community.intercityBus === 'Nearby' ? 'bg-yellow-100 text-yellow-800' : 'bg-neutral-100 text-neutral-500'}`} data-testid={`transit-intercity-${community.id}`}>
                                Intercity: {community.intercityBus || 'No'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Available Services Section */}
                        <div className="bg-white rounded-lg p-3">
                          <h6 className="font-medium text-sm mb-2">📍 Available Services</h6>
                          
                          {/* Hospitals */}
                          {community.hospitals && community.hospitals.length > 0 && community.hospitals[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-hospitals-${community.id}`}>
                              <p className="text-xs font-medium text-red-700">🏥 Hospitals:</p>
                              <p className="text-xs text-neutral-600">{community.hospitals.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Walk-in Clinics */}
                          {community.walkInClinics && community.walkInClinics.length > 0 && community.walkInClinics[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-clinics-${community.id}`}>
                              <p className="text-xs font-medium text-pink-700">🩺 Walk-in Clinics:</p>
                              <p className="text-xs text-neutral-600">{community.walkInClinics.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Grocery Stores */}
                          {community.groceryStores && community.groceryStores.length > 0 && (
                            <div className="mb-2" data-testid={`services-grocery-${community.id}`}>
                              <p className="text-xs font-medium text-green-700">🛒 Grocery Stores:</p>
                              <p className="text-xs text-neutral-600">{community.groceryStores.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Restaurants */}
                          {community.restaurants && community.restaurants.length > 0 && (
                            <div className="mb-2" data-testid={`services-restaurants-${community.id}`}>
                              <p className="text-xs font-medium text-orange-700">🍽️ Restaurants:</p>
                              <p className="text-xs text-neutral-600">{community.restaurants.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Universities */}
                          {community.universities && community.universities.length > 0 && community.universities[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-universities-${community.id}`}>
                              <p className="text-xs font-medium text-purple-700">🎓 Universities:</p>
                              <p className="text-xs text-neutral-600">{community.universities.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* English Schools */}
                          {community.englishSchools && community.englishSchools.length > 0 && community.englishSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-english-schools-${community.id}`}>
                              <p className="text-xs font-medium text-blue-700">📚 English Schools:</p>
                              <p className="text-xs text-neutral-600">{community.englishSchools.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* French Acadian Schools */}
                          {community.frenchAcadianSchools && community.frenchAcadianSchools.length > 0 && community.frenchAcadianSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-french-acadian-${community.id}`}>
                              <p className="text-xs font-medium text-indigo-700">🇫🇷 French-Acadian Schools:</p>
                              <p className="text-xs text-neutral-600">{community.frenchAcadianSchools.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* French Immersion Schools */}
                          {community.frenchImmersionSchools && community.frenchImmersionSchools.length > 0 && community.frenchImmersionSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-french-immersion-${community.id}`}>
                              <p className="text-xs font-medium text-cyan-700">🌐 French-Immersion Schools:</p>
                              <p className="text-xs text-neutral-600">{community.frenchImmersionSchools.join('; ')}</p>
                            </div>
                          )}
                        </div>

                        </div>
                    );
                  })}
              </div>
            </div>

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

            {/* Export Buttons - Matching styles */}
            <div className="flex justify-center gap-4 mt-8 pt-6 border-t border-blue-200">
              <Button 
                onClick={handleExportResults} 
                variant="outline"
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                <Download className="mr-2 h-4 w-4" />
                {t.exportReport}
              </Button>
              <Button 
                onClick={() => {
                  setDownloadCount(prev => prev + 1);
                  setShowEmailDialog(true);
                }}
                variant="outline" 
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                📧 Email Detailed Report
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Live Market Intelligence - At bottom, left-aligned */}
        <MarketInsights results={results} formatCurrency={formatCurrency} />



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
