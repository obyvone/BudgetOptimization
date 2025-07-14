import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import type { RecommendationResult } from "@/lib/types";

interface PreviewSectionProps {
  results: RecommendationResult;
  onBackToAssessment: () => void;
  onProceedToResults: () => void;
}

export default function PreviewSectionLinear({ 
  results, 
  onBackToAssessment, 
  onProceedToResults 
}: PreviewSectionProps) {
  const { t } = useLanguage();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatRegion = (region: string) => {
    const regionMap: { [key: string]: string } = {
      'halifax': 'Halifax Regional Municipality',
      'cape-breton': 'Cape Breton Regional Municipality', 
      'south-shore': 'South Shore (Lunenburg, Queens)',
      'annapolis-valley': 'Annapolis Valley (Kings, Annapolis)',
      'eastern-shore': 'Eastern Shore (Guysborough, Antigonish)'
    };
    return regionMap[region] || region;
  };

  const formatList = (items: string[]) => {
    if (!items || items.length === 0) return 'None specified';
    return items.map(item => item.charAt(0).toUpperCase() + item.slice(1).replace(/-/g, ' ')).join(', ');
  };

  const formatTransportMethod = (method: string) => {
    return method.replace(/-/g, ' ').split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment Complete</h1>
          <p className="text-lg text-gray-600">Review your responses before generating recommendations</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-8 mb-8">
          <div className="space-y-8 font-mono text-sm">
            
            {/* Budget and Housing Intent */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                ‣ Budget and Housing Intent
              </h3>
              <div className="ml-6 space-y-2">
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Monthly budget:</span>
                  <span className="font-medium">{formatCurrency(results.assessment.monthlyBudget)}</span>
                </div>
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Housing intent:</span>
                  <span className="font-medium capitalize">{results.assessment.housingIntent}</span>
                </div>
                {results.assessment.downPayment && (
                  <div className="flex items-start">
                    <span className="w-48 text-gray-600">• Down payment:</span>
                    <span className="font-medium">{formatCurrency(results.assessment.downPayment)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Region */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                ‣ Region
              </h3>
              <div className="ml-6">
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Preferred region(s):</span>
                  <span className="font-medium">{formatRegion(results.assessment.destination)}</span>
                </div>
              </div>
            </div>

            {/* Household Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                ‣ Household Information
              </h3>
              <div className="ml-6 space-y-2">
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Household size:</span>
                  <span className="font-medium">{results.assessment.householdSize}</span>
                </div>
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Household type:</span>
                  <span className="font-medium capitalize">{results.assessment.householdType}</span>
                </div>
              </div>
            </div>

            {/* Housing Preferences */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                ‣ Housing Preferences
              </h3>
              <div className="ml-6 space-y-2">
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Accommodation type:</span>
                  <span className="font-medium capitalize">{results.assessment.accommodationType}</span>
                </div>
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Housing priorities:</span>
                  <span className="font-medium">{formatList(results.assessment.housingPriorities)}</span>
                </div>
              </div>
            </div>

            {/* Transportation */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                ‣ Transportation
              </h3>
              <div className="ml-6">
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Primary mode:</span>
                  <span className="font-medium">{formatTransportMethod(results.assessment.transportMethod)}</span>
                </div>
              </div>
            </div>

            {/* Lifestyle and Proximity */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                ‣ Lifestyle and Proximity
              </h3>
              <div className="ml-6 space-y-2">
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Important proximities:</span>
                  <span className="font-medium">{formatList(results.assessment.proximities)}</span>
                </div>
                <div className="flex items-start">
                  <span className="w-48 text-gray-600">• Lifestyle prefs:</span>
                  <span className="font-medium">{formatList(results.assessment.lifestyle)}</span>
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            {results.assessment.additionalNotes && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  ‣ Additional Notes
                </h3>
                <div className="ml-6">
                  <div className="flex items-start">
                    <span className="w-48 text-gray-600">•</span>
                    <span className="text-gray-700 flex-1">{results.assessment.additionalNotes}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center">
          <Button 
            variant="outline" 
            onClick={onBackToAssessment}
            className="flex items-center gap-2"
          >
            Edit
          </Button>
          <Button 
            onClick={onProceedToResults}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white flex items-center gap-2 px-8 py-3"
          >
            Generate My Analysis
          </Button>
        </div>
      </div>
    </div>
  );
}