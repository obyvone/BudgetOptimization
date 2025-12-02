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
    if (!method) return 'Not specified';
    return method.replace(/-/g, ' ').split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const formatTransportMethods = (methods: string[] | undefined) => {
    if (!methods || methods.length === 0) return 'Not specified';
    return methods.map(m => formatTransportMethod(m)).join(', ');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment Complete</h1>
          <p className="text-lg text-gray-600">Review your responses before generating recommendations</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-10 mb-8">
          <div className="space-y-10">
            
            {/* Budget and Housing Intent */}
            <div className="border-l-4 border-green-500 pl-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-green-600 mr-3 text-2xl">‣</span>
                <span>Budget and Housing Intent</span>
              </h3>
              <div className="ml-8 space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Monthly budget:</span>
                  <span className="font-bold text-green-600 text-lg">{formatCurrency(results.assessment.monthlyBudget)}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Housing intent:</span>
                  <span className="font-semibold text-gray-800 capitalize bg-gray-100 px-3 py-1 rounded-full text-sm">{results.assessment.housingIntent}</span>
                </div>
                {results.assessment.downPayment && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">• Down payment:</span>
                    <span className="font-bold text-blue-600 text-lg">{formatCurrency(results.assessment.downPayment)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Region */}
            <div className="border-l-4 border-blue-500 pl-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-blue-600 mr-3 text-2xl">‣</span>
                <span>Region</span>
              </h3>
              <div className="ml-8">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Preferred region:</span>
                  <span className="font-semibold text-blue-600 bg-blue-50 px-4 py-2 rounded-lg">{formatRegion(results.assessment.destination)}</span>
                </div>
              </div>
            </div>

            {/* Household Information */}
            <div className="border-l-4 border-purple-500 pl-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-purple-600 mr-3 text-2xl">‣</span>
                <span>Household Information</span>
              </h3>
              <div className="ml-8 space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Household size:</span>
                  <span className="font-semibold text-purple-600 bg-purple-50 px-3 py-1 rounded-full">{results.assessment.householdSize} people</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Household type:</span>
                  <span className="font-semibold text-gray-800 capitalize bg-gray-100 px-3 py-1 rounded-full text-sm">{results.assessment.householdType}</span>
                </div>
              </div>
            </div>

            {/* Housing Preferences */}
            <div className="border-l-4 border-orange-500 pl-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-orange-600 mr-3 text-2xl">‣</span>
                <span>Housing Preferences</span>
              </h3>
              <div className="ml-8 space-y-3">

                <div className="flex items-start justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Housing priorities:</span>
                  <div className="text-right max-w-md">
                    {results.assessment.housingPriorities && results.assessment.housingPriorities.length > 0 ? (
                      <div className="flex flex-wrap gap-2 justify-end">
                        {results.assessment.housingPriorities.map((priority, index) => (
                          <span key={index} className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs font-medium">
                            {priority}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">None specified</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Transportation */}
            <div className="border-l-4 border-indigo-500 pl-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-indigo-600 mr-3 text-2xl">‣</span>
                <span>Transportation</span>
              </h3>
              <div className="ml-8">
                <div className="flex items-start justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Transportation methods:</span>
                  <div className="text-right max-w-md">
                    {(() => {
                      const methods = results.assessment.transportMethods || [];
                      const legacyMethod = (results.assessment as any).transportMethod;
                      const allMethods = methods.length > 0 ? methods : (legacyMethod ? [legacyMethod] : []);
                      
                      return allMethods.length > 0 ? (
                        <div className="flex flex-wrap gap-2 justify-end">
                          {allMethods.filter(Boolean).map((method: string, index: number) => (
                            <span key={index} className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-xs font-medium">
                              {formatTransportMethod(method)}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">Not specified</span>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Lifestyle and Proximity */}
            <div className="border-l-4 border-pink-500 pl-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-pink-600 mr-3 text-2xl">‣</span>
                <span>Lifestyle and Proximity</span>
              </h3>
              <div className="ml-8 space-y-3">
                <div className="flex items-start justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Important proximities:</span>
                  <div className="text-right max-w-md">
                    <div className="flex flex-wrap gap-2 justify-end">
                      {[
                        "Schools & childcare",
                        "Grocery & everyday shopping", 
                        "Restaurants / cafés",
                        "Parks & green space",
                        "Healthcare (clinics, hospitals)",
                        "Transit hubs / major bus stops"
                      ].map((proximity, index) => (
                        <span key={index} className="bg-pink-100 text-pink-800 px-2 py-1 rounded text-xs font-medium">
                          {proximity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-start justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600 font-medium">• Lifestyle prefs:</span>
                  <div className="text-right max-w-md">
                    {results.assessment.lifestyle && results.assessment.lifestyle.length > 0 ? (
                      <div className="flex flex-wrap gap-2 justify-end">
                        {results.assessment.lifestyle.map((lifestyle, index) => (
                          <span key={index} className="bg-pink-100 text-pink-800 px-2 py-1 rounded text-xs font-medium">
                            {lifestyle.charAt(0).toUpperCase() + lifestyle.slice(1).replace(/-/g, ' ')}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">None specified</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            {results.assessment.additionalNotes && (
              <div className="border-l-4 border-gray-500 pl-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                  <span className="text-gray-600 mr-3 text-2xl">‣</span>
                  <span>Additional Notes</span>
                </h3>
                <div className="ml-8">
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="text-gray-700 leading-relaxed italic">"{results.assessment.additionalNotes}"</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center bg-gradient-to-r from-gray-50 to-blue-50 p-6 rounded-xl border border-gray-200">
          <Button 
            variant="outline" 
            onClick={onBackToAssessment}
            className="flex items-center gap-2 border-2 border-gray-300 hover:border-gray-400 px-6 py-3 font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            Edit
          </Button>
          <Button 
            onClick={onProceedToResults}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white flex items-center gap-3 px-8 py-4 text-lg font-bold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            Generate My Analysis
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}