import { useEffect } from "react";
import { ArrowLeft, ArrowRight, CheckCircle, Edit, DollarSign, MapPin, Users, Home, Car, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/hooks/use-language";
import type { RecommendationResult } from "@/lib/types";

interface PreviewSectionProps {
  results: RecommendationResult;
  onBackToAssessment: () => void;
  onProceedToResults: () => void;
}

export default function PreviewSection({ 
  results, 
  onBackToAssessment, 
  onProceedToResults 
}: PreviewSectionProps) {
  const { t } = useLanguage();
  const { assessment } = results;

  // Handle case where assessment might be undefined
  if (!assessment) {
    return (
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-lg text-neutral-600">Loading assessment data...</p>
        <Button onClick={onBackToAssessment} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Assessment
        </Button>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getRegionLabel = (region: string) => {
    const regionMap: Record<string, string> = {
      'nova-scotia': 'All regions',
      'halifax-region': 'Halifax Regional Municipality',
      'cape-breton': 'Cape Breton Island',
      'south-shore': 'South Shore',
      'annapolis-valley': 'Annapolis Valley',
      'eastern-shore': 'Eastern Shore',
    };
    return regionMap[region] || region;
  };

  const getHouseholdTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      'single': t.single,
      'couple': t.couple,
      'family': t.family,
    };
    return typeMap[type] || type;
  };

  const getAccommodationTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
      'apartment': t.apartment,
      'condo': t.condo,
      'house': t.house,
    };
    return typeMap[type] || type;
  };

  const getTransportMethodLabel = (method: string) => {
    if (!method) return 'Not specified';
    const methodMap: Record<string, string> = {
      'public-transit': t.publicTransit,
      'car': t.car,
      'walking': t.walking,
      'cycling': t.cycling,
      'combination': 'Combination',
    };
    return methodMap[method] || method;
  };

  const getLifestyleLabels = (lifestyles: string[]) => {
    const lifestyleMap: Record<string, string> = {
      'urban': t.urban,
      'suburban': t.suburban,
      'rural': t.rural,
    };
    return lifestyles.map(lifestyle => lifestyleMap[lifestyle] || lifestyle);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={onBackToAssessment}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t.backToAssessment}
        </Button>
        
        <div className="text-center mb-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-neutral-800 mb-2">Assessment Complete!</h2>
          <p className="text-lg text-neutral-600">
            Review your information before we generate your personalized affordability analysis
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Budget & Housing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              {t.budgetStepTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="font-medium">{t.monthlyBudget}:</span>
              <span className="ml-2">{formatCurrency(assessment.monthlyBudget)}</span>
            </div>
            <div>
              <span className="font-medium">{t.housingIntent}:</span>
              <Badge variant="secondary" className="ml-2">
                {assessment.housingIntent === 'rent' ? t.rent : t.buy}
              </Badge>
            </div>
            {assessment.housingIntent === 'buy' && assessment.downPayment && (
              <div>
                <span className="font-medium">{t.downPayment}:</span>
                <span className="ml-2">{formatCurrency(assessment.downPayment)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Location */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-secondary" />
              {t.locationStepTitle}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <span className="font-medium">{t.destination}:</span>
              <Badge variant="outline" className="ml-2">
                {getRegionLabel(assessment.destination)}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Household */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-accent" />
              {t.householdStepTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="font-medium">{t.householdSize}:</span>
              <span className="ml-2">
                {assessment.householdSize === "1" ? "1 person" : `${assessment.householdSize} people`}
              </span>
            </div>
            <div>
              <span className="font-medium">{t.householdType}:</span>
              <Badge variant="secondary" className="ml-2">
                {getHouseholdTypeLabel(assessment.householdType)}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Housing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-5 w-5 text-primary" />
              {t.housingStepTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="font-medium">{t.accommodationType}:</span>
              <Badge variant="outline" className="ml-2">
                {getAccommodationTypeLabel(assessment.accommodationType)}
              </Badge>
            </div>
            {assessment.housingPriorities && assessment.housingPriorities.length > 0 && (
              <div>
                <span className="font-medium">{t.housingPriorities}:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {assessment.housingPriorities.map((priority, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {priority}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transportation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5 text-secondary" />
              {t.transportStepTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="font-medium">{t.transportMethod}:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {(() => {
                  const methods = (assessment.transportMethods || []).filter(Boolean);
                  const legacyMethod = (assessment as any).transportMethod;
                  const allMethods = methods.length > 0 ? methods : (legacyMethod ? [legacyMethod] : []);
                  
                  return allMethods.length > 0 ? (
                    allMethods.map((method: string, index: number) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {getTransportMethodLabel(method)}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="secondary" className="ml-2">Not specified</Badge>
                  );
                })()}
              </div>
            </div>
            {assessment.transportBudget && (
              <div>
                <span className="font-medium">{t.transportBudget}:</span>
                <span className="ml-2">{typeof assessment.transportBudget === 'number' ? formatCurrency(assessment.transportBudget) : assessment.transportBudget}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lifestyle */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-accent" />
              {t.lifestyleStepTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {assessment.proximities && assessment.proximities.length > 0 && (
              <div>
                <span className="font-medium">{t.proximities}:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {assessment.proximities.map((proximity, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {proximity}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {assessment.lifestyle && assessment.lifestyle.length > 0 && (
              <div>
                <span className="font-medium">{t.lifestyle}:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {getLifestyleLabels(assessment.lifestyle).map((lifestyle, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {lifestyle}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {assessment.additionalNotes && (
              <div>
                <span className="font-medium">{t.additionalNotes}:</span>
                <p className="text-sm text-neutral-600 mt-1">{assessment.additionalNotes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="bg-white p-6 rounded-lg border border-neutral-200 shadow-sm">
        <div className="text-center mb-4">
          <h4 className="text-lg font-semibold text-neutral-800 mb-2">Ready to see your personalized results?</h4>
          <p className="text-neutral-600">Click below to generate your affordability analysis based on your preferences.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="outline" onClick={onBackToAssessment} className="w-full sm:w-auto">
            <Edit className="mr-2 h-4 w-4" />
            Edit Assessment
          </Button>
          
          <Button 
            onClick={onProceedToResults} 
            className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto px-8 py-3 text-lg font-medium"
            size="lg"
          >
            Generate My Analysis
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
