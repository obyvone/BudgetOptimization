import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Download, HandHeart, CreditCard, Users, DollarSign, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import type { RecommendationResult } from "@/lib/types";
import MarketInsights from "./market-insights";
import EmailReportDialog from "./email-report-dialog";
import { formatRegionName } from "@/lib/regions";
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
      "public-transit": { multiplier: 0.7, label: "Public Transit", icon: "" },
      "car": { multiplier: 1.5, label: "Personal Vehicle", icon: "" },
      "walking": { multiplier: 0.1, label: "Walking", icon: "" },
      "cycling": { multiplier: 0.2, label: "Cycling", icon: "" },
      "combination": { multiplier: 1.0, label: "Combination", icon: "" }
    };
    
    const estimate = costEstimates[method] || { multiplier: 1.0, label: method, icon: "" };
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

  const handleExportResults = async () => {
    try {
      const { default: jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      let yPosition = 30;

      // Header
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("NIntel - Neighbourhood Cost Analysis", margin, yPosition);
      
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
      doc.text(`Destination: ${formatRegionName(results.assessment.destination)}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Household: ${results.assessment.householdSize} (${results.assessment.householdType})`, margin, yPosition);
      yPosition += 6;
      doc.text(`Housing Intent: ${results.assessment.housingIntent === 'buy' ? 'Buy' : 'Rent'}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Transport: ${(results.assessment.transportMethods || []).join(', ') || 'Not specified'}`, margin, yPosition);

      yPosition += 20;
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Recommended Neighbourhoods", margin, yPosition);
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
        doc.text(`Estimated compatibility score: ${rec.matchScore}%`, margin, yPosition);
        yPosition += 6;
        doc.text(`Total Monthly Cost: $${rec.totalCost.toLocaleString()}`, margin, yPosition);
        yPosition += 6;

        // Cost breakdown
        doc.text(`  ? Rent: $${rec.rentCost.toLocaleString()}`, margin + 10, yPosition);
        yPosition += 5;
        doc.text(`  ? Transport: $${rec.transportCost}`, margin + 10, yPosition);
        yPosition += 5;
        doc.text(`  ? Groceries: $${rec.groceryCost}`, margin + 10, yPosition);
        yPosition += 5;
        doc.text(`  ? Utilities: $${rec.utilityCost}`, margin + 10, yPosition);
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
      doc.save(`nintel-neighbourhood-analysis-${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast({
        title: "Report Downloaded!",
        description: "Your personalized neighbourhood cost analysis has been saved as a PDF.",
      });
    } catch (error) {
      toast({
        title: "Export Error",
        description: "Unable to generate the PDF report. Please try again.",
        variant: "destructive",
      });
    }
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
          description: "You can compare up to 3 neighbourhoods at once.",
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
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button 
            variant="outline" 
            onClick={onBackToAssessment}
            className="w-full border-blue-600 text-blue-600 hover:bg-blue-50 sm:w-auto"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Edit Assessment
          </Button>
          {onStartOver && (
            <Button 
              variant="outline" 
              onClick={onStartOver}
              className="w-full border-blue-600 text-blue-600 hover:bg-blue-50 sm:w-auto"
            >
              Start Fresh Assessment
            </Button>
          )}
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{t.resultsTitle}</h1>
          <p className="mt-2 max-w-3xl text-base text-slate-600">{t.resultsSubtitle}</p>
        </div>
        
        {/* Smart Affordability Preview - Bold, larger, left-aligned */}
        <div className="mb-6 rounded-md border border-slate-200 bg-white p-4">
          <p className="text-base font-medium text-slate-700">
            Smart Affordability Preview: Showing top 3 communities that match your criteria. Get the complete analysis of up to 10 communities with our detailed email report!
          </p>
        </div>

        {/* Budget Breakdown & Cost Analysis */}
        <Card className="mb-6 border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <DollarSign className="h-5 w-5" />
              Budget Breakdown & Cost Analysis
            </CardTitle>
            <p className="mt-2 text-sm text-slate-600">
              Planning estimates showing what your {formatCurrency(results.assessment.monthlyBudget)} budget may access using available Nova Scotia market information
            </p>
            <p className="mt-2 text-sm text-slate-600">
              These results are estimates, not financial advice. Independently confirm housing and living costs before making a decision. The estimated compatibility score combines budget fit, lifestyle preferences, and requested proximities.
            </p>
          </CardHeader>
          <CardContent>
            {/* Budget Status */}
            <div className="mb-6 rounded-md border border-slate-200 bg-white p-4">
              <div className="grid grid-cols-1 gap-0 divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
                <div className="p-4">
                  <h2 className="font-semibold text-green-700">Communities You Can Afford</h2>
                  <p className="text-2xl font-bold text-green-600">{getCommunitiesInBudget().length}</p>
                  <p className="text-sm text-green-600">out of {results.recommendations.length} total</p>
                </div>
                <div className="p-4 md:pl-6">
                  <h2 className="font-semibold text-slate-700">Most Affordable Option</h2>
                  <p className="text-lg font-semibold tabular-nums text-slate-950">
                    {getAffordableCommunities().length > 0 ? formatCurrency(
                      results.assessment.housingIntent === 'buy' 
                        ? calculateMonthlyBuyingCost(getAffordableCommunities()[0])
                        : calculateMonthlyRentingCost(getAffordableCommunities()[0])
                    ) : 'N/A'}
                  </p>
                  <p className="text-sm text-slate-600">
                    {getAffordableCommunities().length > 0 ? getAffordableCommunities()[0].name : 'No options'}
                  </p>
                </div>
                <div className="p-4 md:pl-6">
                  <h2 className="font-semibold text-slate-700">Higher-Cost Communities</h2>
                  <p className="text-lg font-semibold tabular-nums text-slate-950">
                    {getPremiumCommunities().length > 0 ? formatCurrency(getPremiumRange().min) : 'N/A'}
                  </p>
                  <p className="text-sm text-slate-600">
                    {getPremiumCommunities().length > 0 ? 
                      (results.assessment.monthlyBudget >= getPremiumRange().min ? 
                        'These higher-cost locations fit your budget.' :
                        'Entry point for most desirable areas'
                      ) : 'No higher-cost options available'}
                  </p>
                </div>
              </div>
            </div>

            {/* Most Affordable Options */}
            {getCommunitiesInBudget().length > 0 && (
              <div className="mb-8">
                <h2 className="mb-4 font-semibold text-slate-900">Your most affordable options</h2>
                <p className="text-sm text-neutral-600 mb-4">Communities that fit comfortably within your ${results.assessment.monthlyBudget.toLocaleString()} budget:</p>
                
                {/* Budget Reality Check - moved here */}
                {results.marketInsights?.warnings && results.marketInsights.warnings.length > 0 && (
                  <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h2 className="mb-2 font-semibold text-yellow-900">Budget reality check</h2>
                    <ul className="text-sm text-yellow-700 space-y-1">
                      {results.marketInsights.warnings.map((warning: string, index: number) => (
                        <li key={index}>? {warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {/* Smart Recommendations - moved here */}
                {results.marketInsights?.recommendations && results.marketInsights.recommendations.length > 0 && (
                  <div className="mb-4 rounded-md border border-slate-200 bg-slate-50 p-3">
                    <h2 className="mb-2 font-semibold text-slate-900">Recommendations</h2>
                    <ul className="space-y-1 text-sm text-slate-700">
                      {results.marketInsights.recommendations.map((rec: string, index: number) => (
                        <li key={index}>? {rec}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Cost breakdown blocks - moved here */}
                {results.marketInsights?.breakdown && (
                  <div className="mb-6 grid grid-cols-2 overflow-hidden rounded-md border border-slate-200 bg-white md:grid-cols-5">
                    <div className="border-b border-r border-slate-200 p-3 md:border-b-0">
                      <p className="text-xs text-neutral-600">Housing</p>
                      <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.housing)}</p>
                      <p className="text-xs text-blue-600">From rental sites</p>
                    </div>
                    <div className="border-b border-slate-200 p-3 md:border-b-0 md:border-r">
                      <p className="text-xs text-neutral-600">Groceries</p>
                      <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.groceries)}</p>
                      <p className="text-xs text-green-600">From store flyers</p>
                    </div>
                    <div className="border-b border-r border-slate-200 p-3 md:border-b-0">
                      <p className="text-xs text-neutral-600">Transport</p>
                      <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.transport)}</p>
                    </div>
                    <div className="border-b border-slate-200 p-3 md:border-b-0 md:border-r">
                      <p className="text-xs text-neutral-600">Utilities</p>
                      <p className="font-bold text-lg">{formatCurrency(results.marketInsights.breakdown.utilities)}</p>
                    </div>
                    <div className="p-3">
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
                      <div key={index} className="rounded-md border border-slate-200 border-l-4 border-l-green-600 bg-white p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-neutral-700">{community.name}</h3>
                          <span className="rounded bg-green-50 px-2 py-1 text-xs font-medium text-green-800">
                            {((results.assessment.monthlyBudget / totalCost - 1) * 100).toFixed(0)}% under budget
                          </span>
                        </div>
                        
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex justify-between">
                            <span>{results.assessment.housingIntent === 'buy' ? 'Mortgage, taxes and insurance' : 'Rent'}</span>
                            <span className="font-medium">{formatCurrency(housingCost)}</span>
                          </div>
                          
                          {/* Transportation Costs by Selected Methods */}
                          <div className="rounded border border-slate-200 bg-slate-50 p-2">
                            <p className="mb-1 text-xs font-medium text-slate-700">Transportation by method</p>
                            {getTransportMethods().length > 0 ? (
                              <div className="space-y-1">
                                {getTransportMethods().map((method: string) => {
                                  const transportInfo = getTransportCostByMethod(method, community.transportCost);
                                  return (
                                    <div key={method} className="flex justify-between text-xs" data-testid={`transport-${method}-${community.id}`}>
                                      <span className="text-slate-600">{transportInfo.label}</span>
                                      <span className="font-medium tabular-nums text-slate-900">{formatCurrency(transportInfo.cost)}/mo</span>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="flex justify-between text-xs">
                                <span>Estimated transportation</span>
                                <span className="font-medium">{formatCurrency(community.transportCost)}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex justify-between">
                            <span>Groceries</span>
                            <span className="font-medium">{formatCurrency(community.groceryCost)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Utilities</span>
                            <span className="font-medium">{formatCurrency(community.utilityCost)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span>Miscellaneous (15%)</span>
                            <span className="font-medium">{formatCurrency(miscBuffer)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2 font-semibold">
                            <span>Total monthly cost</span>
                            <span className="tabular-nums text-green-700">{formatCurrency(totalCost)}</span>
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
                          <h4 className="font-medium text-sm mb-2">Access to Transit & Services</h4>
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
                            <p className="mb-1 text-xs font-medium text-neutral-700">Transit options</p>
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
                          <h4 className="mb-2 text-sm font-medium">Available services</h4>
                          
                          {/* Hospitals */}
                          {community.hospitals && community.hospitals.length > 0 && community.hospitals[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-hospitals-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Hospitals</p>
                              <p className="text-xs text-neutral-600">{community.hospitals.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Walk-in Clinics */}
                          {community.walkInClinics && community.walkInClinics.length > 0 && community.walkInClinics[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-clinics-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Walk-in clinics</p>
                              <p className="text-xs text-neutral-600">{community.walkInClinics.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Grocery Stores */}
                          {community.groceryStores && community.groceryStores.length > 0 && (
                            <div className="mb-2" data-testid={`services-grocery-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Grocery stores</p>
                              <p className="text-xs text-neutral-600">{community.groceryStores.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Restaurants */}
                          {community.restaurants && community.restaurants.length > 0 && (
                            <div className="mb-2" data-testid={`services-restaurants-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Restaurants</p>
                              <p className="text-xs text-neutral-600">{community.restaurants.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Universities */}
                          {community.universities && community.universities.length > 0 && community.universities[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-universities-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Universities</p>
                              <p className="text-xs text-neutral-600">{community.universities.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* English Schools */}
                          {community.englishSchools && community.englishSchools.length > 0 && community.englishSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-english-schools-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">English schools</p>
                              <p className="text-xs text-neutral-600">{community.englishSchools.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* French Acadian Schools */}
                          {community.frenchAcadianSchools && community.frenchAcadianSchools.length > 0 && community.frenchAcadianSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-french-acadian-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">French-Acadian schools</p>
                              <p className="text-xs text-neutral-600">{community.frenchAcadianSchools.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* French Immersion Schools */}
                          {community.frenchImmersionSchools && community.frenchImmersionSchools.length > 0 && community.frenchImmersionSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-french-immersion-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">French-immersion schools</p>
                              <p className="text-xs text-neutral-600">{community.frenchImmersionSchools.join('; ')}</p>
                            </div>
                          )}
                        </div>

                        </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Higher-cost/stretch budget options */}
            <div className="mb-8">
              <h2 className="font-semibold text-neutral-800 mb-4">Higher-Cost and Stretch-Budget Options</h2>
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
                      <div key={index} className="rounded-md border border-slate-200 border-l-4 border-l-red-600 bg-white p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-neutral-700">{community.name}</h3>
                          <span className="rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-800">
                            {formatCurrency(overBudget)} over budget
                          </span>
                        </div>
                        
                        <div className="space-y-2 text-sm mb-4">
                          <div className="flex justify-between">
                            <span>{results.assessment.housingIntent === 'buy' ? 'Mortgage, taxes and insurance' : 'Rent'}</span>
                            <span className="font-medium">{formatCurrency(housingCost)}</span>
                          </div>
                          
                          {/* Transportation Costs by Selected Methods */}
                          <div className="rounded border border-slate-200 bg-slate-50 p-2">
                            <p className="mb-1 text-xs font-medium text-slate-700">Transportation by method</p>
                            {getTransportMethods().length > 0 ? (
                              <div className="space-y-1">
                                {getTransportMethods().map((method: string) => {
                                  const transportInfo = getTransportCostByMethod(method, community.transportCost);
                                  return (
                                    <div key={method} className="flex justify-between text-xs" data-testid={`transport-premium-${method}-${community.id}`}>
                                      <span className="text-slate-600">{transportInfo.label}</span>
                                      <span className="font-medium tabular-nums text-slate-900">{formatCurrency(transportInfo.cost)}/mo</span>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="flex justify-between text-xs">
                                <span>Estimated transportation</span>
                                <span className="font-medium">{formatCurrency(community.transportCost)}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex justify-between">
                            <span>Groceries</span>
                            <span className="font-medium">{formatCurrency(community.groceryCost)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Utilities</span>
                            <span className="font-medium">{formatCurrency(community.utilityCost)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2">
                            <span>Miscellaneous (15%)</span>
                            <span className="font-medium">{formatCurrency(miscBuffer)}</span>
                          </div>
                          <div className="flex justify-between border-t pt-2 font-semibold">
                            <span>Total monthly cost</span>
                            <span className="tabular-nums text-red-700">{formatCurrency(totalCost)}</span>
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
                          <h4 className="font-medium text-sm mb-2">Access to Transit & Services</h4>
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
                            <p className="mb-1 text-xs font-medium text-neutral-700">Transit options</p>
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
                          <h4 className="mb-2 text-sm font-medium">Available services</h4>
                          
                          {/* Hospitals */}
                          {community.hospitals && community.hospitals.length > 0 && community.hospitals[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-hospitals-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Hospitals</p>
                              <p className="text-xs text-neutral-600">{community.hospitals.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Walk-in Clinics */}
                          {community.walkInClinics && community.walkInClinics.length > 0 && community.walkInClinics[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-clinics-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Walk-in clinics</p>
                              <p className="text-xs text-neutral-600">{community.walkInClinics.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Grocery Stores */}
                          {community.groceryStores && community.groceryStores.length > 0 && (
                            <div className="mb-2" data-testid={`services-grocery-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Grocery stores</p>
                              <p className="text-xs text-neutral-600">{community.groceryStores.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Restaurants */}
                          {community.restaurants && community.restaurants.length > 0 && (
                            <div className="mb-2" data-testid={`services-restaurants-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Restaurants</p>
                              <p className="text-xs text-neutral-600">{community.restaurants.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* Universities */}
                          {community.universities && community.universities.length > 0 && community.universities[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-universities-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">Universities</p>
                              <p className="text-xs text-neutral-600">{community.universities.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* English Schools */}
                          {community.englishSchools && community.englishSchools.length > 0 && community.englishSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-english-schools-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">English schools</p>
                              <p className="text-xs text-neutral-600">{community.englishSchools.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* French Acadian Schools */}
                          {community.frenchAcadianSchools && community.frenchAcadianSchools.length > 0 && community.frenchAcadianSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-french-acadian-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">French-Acadian schools</p>
                              <p className="text-xs text-neutral-600">{community.frenchAcadianSchools.join('; ')}</p>
                            </div>
                          )}
                          
                          {/* French Immersion Schools */}
                          {community.frenchImmersionSchools && community.frenchImmersionSchools.length > 0 && community.frenchImmersionSchools[0] !== 'None' && (
                            <div className="mb-2" data-testid={`services-french-immersion-${community.id}`}>
                              <p className="text-xs font-medium text-slate-700">French-immersion schools</p>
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
              <h2 className="mb-2 font-semibold text-yellow-900">Additional costs to consider</h2>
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
            <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
              <Button 
                onClick={handleExportResults} 
                variant="outline"
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                <Download className="mr-2 h-4 w-4" />
                {t.exportReport}
              </Button>
              <Button 
                onClick={() => setShowEmailDialog(true)}
                variant="outline" 
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                Email Detailed Report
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
                Neighbourhood Comparison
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
                      <td className="p-2 font-medium">Estimated compatibility score</td>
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
      />
    </div>
  );
}
