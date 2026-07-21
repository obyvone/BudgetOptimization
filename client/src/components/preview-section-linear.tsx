import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRegionName } from "@/lib/regions";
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
    <div className="min-h-screen min-w-0 bg-slate-50 p-0 sm:p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-semibold tracking-tight text-slate-950">Assessment complete</h1>
          <p className="text-base text-slate-600">Review your responses before generating recommendations</p>
        </div>

        <div className="preview-summary mb-8 rounded-md border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
          <div className="space-y-8">
            
            {/* Budget and Housing Intent */}
            <div className="border-b border-slate-200 pb-6">
              <h2 className="mb-4 flex items-center text-lg font-semibold text-slate-900">
                <span>Budget and Housing Intent</span>
              </h2>
              <div className="ml-8 space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Monthly budget</span>
                  <span className="text-right text-lg font-semibold tabular-nums text-slate-950">{formatCurrency(results.assessment.monthlyBudget)}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Housing intent</span>
                  <span className="text-right font-medium capitalize text-slate-900">{results.assessment.housingIntent}</span>
                </div>
                {results.assessment.downPayment && (
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="font-medium text-slate-600">Down payment</span>
                    <span className="text-right text-lg font-semibold tabular-nums text-slate-950">{formatCurrency(results.assessment.downPayment)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Region */}
            <div className="border-b border-slate-200 pb-6">
              <h2 className="mb-4 flex items-center text-lg font-semibold text-slate-900">
                <span>Region</span>
              </h2>
              <div className="ml-8">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Preferred region</span>
                  <span className="text-right font-medium text-slate-900">{formatRegionName(results.assessment.destination)}</span>
                </div>
              </div>
            </div>

            {/* Household Information */}
            <div className="border-b border-slate-200 pb-6">
              <h2 className="mb-4 flex items-center text-lg font-semibold text-slate-900">
                <span>Household Information</span>
              </h2>
              <div className="ml-8 space-y-3">
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Household size</span>
                  <span className="text-right font-medium text-slate-900">
                    {results.assessment.householdSize === "1" ? "1 person" : `${results.assessment.householdSize} people`}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Household type</span>
                  <span className="text-right font-medium capitalize text-slate-900">{results.assessment.householdType}</span>
                </div>
              </div>
            </div>

            {/* Housing Preferences */}
            <div className="border-b border-slate-200 pb-6">
              <h2 className="mb-4 flex items-center text-lg font-semibold text-slate-900">
                <span>Housing Preferences</span>
              </h2>
              <div className="ml-8 space-y-3">

                <div className="flex items-start justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Housing priorities</span>
                  <div className="text-right max-w-md">
                    {results.assessment.housingPriorities && results.assessment.housingPriorities.length > 0 ? (
                      <div className="flex flex-wrap gap-2 justify-end">
                        {results.assessment.housingPriorities.map((priority, index) => (
                          <span key={index} className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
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
            <div className="border-b border-slate-200 pb-6">
              <h2 className="mb-4 flex items-center text-lg font-semibold text-slate-900">
                <span>Transportation</span>
              </h2>
              <div className="ml-8">
                <div className="flex items-start justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Transportation methods</span>
                  <div className="text-right max-w-md">
                    {(() => {
                      const methods = results.assessment.transportMethods || [];
                      const legacyMethod = (results.assessment as any).transportMethod;
                      const allMethods = methods.length > 0 ? methods : (legacyMethod ? [legacyMethod] : []);
                      
                      return allMethods.length > 0 ? (
                        <div className="flex flex-wrap gap-2 justify-end">
                          {allMethods.filter(Boolean).map((method: string, index: number) => (
                            <span key={index} className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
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
            <div className="border-b border-slate-200 pb-6">
              <h2 className="mb-4 flex items-center text-lg font-semibold text-slate-900">
                <span>Lifestyle and Proximity</span>
              </h2>
              <div className="ml-8 space-y-3">
                <div className="flex items-start justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Important proximities</span>
                  <div className="text-right max-w-md">
                    {results.assessment.proximities && results.assessment.proximities.length > 0 ? (
                    <div className="flex flex-wrap gap-2 justify-end">
                      {results.assessment.proximities.map((proximity, index) => (
                        <span key={index} className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
                          {proximity}
                        </span>
                      ))}
                    </div>
                    ) : (
                      <span className="text-gray-400 italic">None specified</span>
                    )}
                  </div>
                </div>
                <div className="flex items-start justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-slate-600">Lifestyle preferences</span>
                  <div className="text-right max-w-md">
                    {results.assessment.lifestyle && results.assessment.lifestyle.length > 0 ? (
                      <div className="flex flex-wrap gap-2 justify-end">
                        {results.assessment.lifestyle.map((lifestyle, index) => (
                          <span key={index} className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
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
              <div className="border-b border-slate-200 pb-6">
                <h2 className="mb-4 flex items-center text-lg font-semibold text-slate-900">
                  <span>Additional Notes</span>
                </h2>
                <div className="ml-8">
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="text-gray-700 leading-relaxed italic">"{results.assessment.additionalNotes}"</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-md border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <Button 
            variant="outline" 
            onClick={onBackToAssessment}
            className="min-h-11 w-full sm:w-auto flex items-center gap-2 border-2 border-gray-300 hover:border-gray-400 px-6 py-3 font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            Edit
          </Button>
          <Button 
            onClick={onProceedToResults}
            className="min-h-11 w-full bg-slate-900 px-5 py-4 text-base font-semibold text-white hover:bg-slate-800 sm:w-auto sm:px-8 sm:text-lg whitespace-normal"
          >
            Generate My Analysis
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
