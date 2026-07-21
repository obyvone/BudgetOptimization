import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/hooks/use-language";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { DollarSign, Home, MapPin, Users, Car, Heart } from "lucide-react";
import type { RecommendationResult } from "@/lib/types";

interface AssessmentFormProps {
  onComplete: (result: RecommendationResult) => void;
  initialData?: RecommendationResult;
}

export default function AssessmentFormOptimized({ onComplete, initialData }: AssessmentFormProps) {
  const { t } = useLanguage();
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    monthlyBudget: initialData?.assessment.monthlyBudget || "",
    housingIntent: initialData?.assessment.housingIntent || "",
    downPayment: initialData?.assessment.downPayment || "",
    destination: initialData?.assessment.destination || "",
    householdSize: initialData?.assessment.householdSize || "",
    householdType: initialData?.assessment.householdType || "",

    housingPriorities: initialData?.assessment.housingPriorities || [],
    transportMethods: initialData?.assessment.transportMethods || [],

    proximities: initialData?.assessment.proximities || [],
    lifestyle: initialData?.assessment.lifestyle || [],
    additionalNotes: initialData?.assessment.additionalNotes || ""
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const requestData = {
        monthlyBudget: parseInt(data.monthlyBudget),
        housingIntent: data.housingIntent,
        downPayment: data.downPayment ? parseInt(data.downPayment) : undefined,
        destination: data.destination,
        householdSize: data.householdSize,
        householdType: data.householdType,

        housingPriorities: data.housingPriorities || [],
        transportMethods: data.transportMethods || [],
        transportBudget: "0",

        proximities: data.proximities || [],
        lifestyle: data.lifestyle || [],
        additionalNotes: data.additionalNotes || ""
      };
      
      const response = await apiRequest("POST", "/api/assessments", requestData);
      return response.json();
    },
    onSuccess: (data) => {
      onComplete(data);
    },
    onError: () => {
      toast({
        title: "Unable to generate recommendations",
        description: "The server could not process your assessment. Your answers are still here; please try again.",
        variant: "destructive"
      });
    }
  });

  const validateForm = () => {
    const errors: Record<string, string> = {};
    const budget = Number(formData.monthlyBudget);

    if (!formData.monthlyBudget) errors.monthlyBudget = "Enter your total monthly budget.";
    else if (!Number.isFinite(budget) || budget < 500) errors.monthlyBudget = "Enter a monthly budget of at least $500.";
    if (!formData.housingIntent) errors.housingIntent = "Select whether you plan to rent or buy.";
    if (!formData.destination) errors.destination = "Select a preferred Nova Scotia region.";
    if (!formData.householdSize) errors.householdSize = "Select your household size.";
    if (!formData.householdType) errors.householdType = "Select your household type.";
    if (formData.transportMethods.length === 0) errors.transportMethods = "Select at least one transportation method.";

    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    setFieldErrors(errors);
    const firstInvalidField = Object.keys(errors)[0];
    if (firstInvalidField) {
      toast({
        title: "Check the highlighted fields",
        description: "Some required information is missing or invalid. Your answers have been preserved.",
        variant: "destructive"
      });
      requestAnimationFrame(() => {
        const target = formRef.current?.querySelector<HTMLElement>(`#${firstInvalidField}`);
        target?.focus();
      });
      return;
    }
    mutation.mutate(formData);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setFieldErrors(prev => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const toggleArrayField = (
    field: "housingPriorities" | "transportMethods" | "proximities" | "lifestyle",
    value: string,
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value]
    }));
    setFieldErrors(prev => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const novaScotiaRegions = [
    { value: "halifax-regional-municipality", label: "Halifax Regional Municipality" },
    { value: "cape-breton-island", label: "Cape Breton Island" },
    { value: "eastern-shore", label: "Eastern Shore" },
    { value: "northumberland-shore", label: "Northumberland Shore" },
    { value: "bay-of-fundy-annapolis-valley", label: "Bay of Fundy & Annapolis Valley" },
    { value: "south-shore", label: "South Shore" },
    { value: "yarmouth-acadian-shores", label: "Yarmouth & Acadian Shores" }
  ];

  const householdTypes = ["single", "couple", "family", "roommates", "multigenerational"];

  const housingPriorities = ["safety", "schools", "transit", "parking", "outdoor-space", "modern-appliances", "pet-friendly"];
  const transportMethods = ["public-transit", "car", "walking", "cycling", "combination"];
  const proximityOptions = [
    "Schools & childcare",
    "Grocery & everyday shopping", 
    "Restaurants / cafés",
    "Parks & green space",
    "Healthcare (clinics, hospitals)",
    "Transit hubs / major bus stops"
  ];
  const lifestyleOptions = [
    "Urban Core (Downtown, nightlife, high density)",
    "Suburban Residential (Quiet streets, single-family homes, parks)",
    "Small-Town / Rural (Low density, village or countryside living)"
  ];

  return (
    <div className="min-h-screen min-w-0 bg-gradient-to-br from-blue-50 to-indigo-100 p-0 sm:p-4">
      <div className="max-w-6xl min-w-0 mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment</h1>
          <p className="text-lg text-gray-600">Tell us about your needs and budget to get personalized Nova Scotia recommendations</p>
          <div className="mt-4 flex justify-center">
            <div className="bg-white px-4 py-2 rounded-full shadow-sm border">
              <span className="text-sm text-gray-600">🕒 Takes 3-5 minutes • Get instant results</span>
            </div>
          </div>
        </div>

        <details className="lg:hidden mb-4 rounded-lg border bg-white p-4">
          <summary className="min-h-11 cursor-pointer font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
            Assessment overview
          </summary>
          <div className="mt-3 text-sm text-gray-600">
            <p>Budget and housing; location and household; transportation; lifestyle and preferences.</p>
            <p className="mt-2">You’ll receive community recommendations, planning cost estimates, affordability analysis, and transportation insights.</p>
          </div>
        </details>

        <div className="grid min-w-0 lg:grid-cols-4 gap-4 lg:gap-8">
          {/* Progress Sidebar */}
          <div className="hidden lg:block lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg">Assessment Steps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    <div>
                      <div className="font-medium text-sm">Budget & Housing</div>
                      <div className="text-xs text-gray-500">Financial foundation</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                    <MapPin className="h-5 w-5 text-blue-600" />
                    <div>
                      <div className="font-medium text-sm">Location & Household</div>
                      <div className="text-xs text-gray-500">Where & with whom</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                    <Car className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-sm">Transportation</div>
                      <div className="text-xs text-gray-500">How you'll get around</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg border-l-4 border-pink-500">
                    <Heart className="h-5 w-5 text-pink-600" />
                    <div>
                      <div className="font-medium text-sm">Lifestyle</div>
                      <div className="text-xs text-gray-500">Your preferences</div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border">
                  <h2 className="font-semibold text-gray-800 mb-2">What You'll Get:</h2>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Personalized community recommendations</li>
                    <li>• Planning cost estimates</li>
                    <li>• Housing affordability analysis</li>
                    <li>• Transportation insights</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Form */}
          <div className="min-w-0 lg:col-span-3">
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <CardTitle className="text-xl">Complete Assessment</CardTitle>
                <p className="text-blue-100">All fields help us provide accurate recommendations</p>
              </CardHeader>
              
              <CardContent className="p-4 sm:p-8">
                <form ref={formRef} onSubmit={handleSubmit} className="min-w-0 space-y-10 sm:space-y-12" noValidate>
                  
                  {/* Section 1: Budget & Housing */}
                  <section className="space-y-6">
                    <div className="border-l-4 border-green-500 pl-4">
                      <div className="flex items-center gap-3 mb-4">
                        <DollarSign className="h-6 w-6 text-green-600" />
                        <h2 className="text-xl font-bold text-gray-800">Budget & Housing Intent</h2>
                      </div>
                      <p className="text-gray-600 mb-6">Start with your financial foundation and housing goals</p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="monthlyBudget" className="text-sm font-medium">
                            Total Monthly Budget (CAD) <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="monthlyBudget"
                            type="number"
                            placeholder="3000"
                            value={formData.monthlyBudget}
                            onChange={(e) => updateFormData("monthlyBudget", e.target.value)}
                            min={500}
                            required
                            aria-invalid={!!fieldErrors.monthlyBudget}
                            aria-describedby={fieldErrors.monthlyBudget ? "monthlyBudget-error" : undefined}
                            className="mt-1 min-h-11"
                            data-testid="input-monthly-budget"
                          />
                          {fieldErrors.monthlyBudget && <p id="monthlyBudget-error" className="mt-1 text-sm font-medium text-red-700">{fieldErrors.monthlyBudget}</p>}
                          <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-xs text-blue-700 font-medium mb-1">✓ Your budget covers everything:</p>
                            <div className="text-xs text-blue-600 space-y-1">
                              <div className="flex justify-between">
                                <span>• Housing (rent/mortgage + utilities)</span>
                                <span>~60-70%</span>
                              </div>
                              <div className="flex justify-between">
                                <span>• Groceries & food</span>
                                <span>~10-15%</span>
                              </div>
                              <div className="flex justify-between">
                                <span>• Transportation</span>
                                <span>~5-15%</span>
                              </div>
                              <div className="flex justify-between">
                                <span>• Miscellaneous (phone, clothes, etc.)</span>
                                <span>~10-20%</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="housingIntent" className="text-sm font-medium">
                            Housing Intent <span className="text-red-500">*</span>
                          </Label>
                          <Select value={formData.housingIntent} onValueChange={(value) => updateFormData("housingIntent", value)}>
                            <SelectTrigger id="housingIntent" aria-invalid={!!fieldErrors.housingIntent} aria-describedby={fieldErrors.housingIntent ? "housingIntent-error" : undefined} className="mt-1 min-h-11" data-testid="select-housing-intent">
                              <SelectValue placeholder="Select housing intent" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="rent">Rent</SelectItem>
                              <SelectItem value="buy">Buy</SelectItem>
                            </SelectContent>
                          </Select>
                          {fieldErrors.housingIntent && <p id="housingIntent-error" className="mt-1 text-sm font-medium text-red-700">{fieldErrors.housingIntent}</p>}
                        </div>

                        {formData.housingIntent === "buy" && (
                          <div>
                            <Label htmlFor="downPayment" className="text-sm font-medium">Down Payment Available (CAD)</Label>
                            <Input
                              id="downPayment"
                              type="number"
                              placeholder="50000"
                              value={formData.downPayment}
                              onChange={(e) => updateFormData("downPayment", e.target.value)}
                              className="mt-1 min-h-11"
                            />
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="destination" className="text-sm font-medium">
                            Preferred Nova Scotia Region <span className="text-red-500">*</span>
                          </Label>
                          <Select value={formData.destination} onValueChange={(value) => updateFormData("destination", value)}>
                            <SelectTrigger id="destination" aria-invalid={!!fieldErrors.destination} aria-describedby={fieldErrors.destination ? "destination-error" : undefined} className="mt-1 min-h-11" data-testid="select-destination">
                              <SelectValue placeholder="Select a region" />
                            </SelectTrigger>
                            <SelectContent>
                              {novaScotiaRegions.map((region) => (
                                <SelectItem key={region.value} value={region.value}>
                                  {region.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {fieldErrors.destination && <p id="destination-error" className="mt-1 text-sm font-medium text-red-700">{fieldErrors.destination}</p>}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Section 2: Household Information */}
                  <section className="space-y-6">
                    <div className="border-l-4 border-blue-500 pl-4">
                      <div className="flex items-center gap-3 mb-4">
                        <Users className="h-6 w-6 text-blue-600" />
                        <h2 className="text-xl font-bold text-gray-800">Household & Accommodation</h2>
                      </div>
                      <p className="text-gray-600 mb-6">Tell us about your living situation and housing preferences</p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="householdSize" className="text-sm font-medium">Household Size <span className="text-red-500">*</span></Label>
                          <Select value={formData.householdSize} onValueChange={(value) => updateFormData("householdSize", value)}>
                            <SelectTrigger id="householdSize" aria-invalid={!!fieldErrors.householdSize} aria-describedby={fieldErrors.householdSize ? "householdSize-error" : undefined} className="mt-1 min-h-11">
                              <SelectValue placeholder="Select size" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">1 person</SelectItem>
                              <SelectItem value="2">2 people</SelectItem>
                              <SelectItem value="3-4">3-4 people</SelectItem>
                              <SelectItem value="5+">5+ people</SelectItem>
                            </SelectContent>
                          </Select>
                          {fieldErrors.householdSize && <p id="householdSize-error" className="mt-1 text-sm font-medium text-red-700">{fieldErrors.householdSize}</p>}
                        </div>

                        <div>
                          <Label htmlFor="householdType" className="text-sm font-medium">Household Type <span className="text-red-500">*</span></Label>
                          <Select value={formData.householdType} onValueChange={(value) => updateFormData("householdType", value)}>
                            <SelectTrigger id="householdType" aria-invalid={!!fieldErrors.householdType} aria-describedby={fieldErrors.householdType ? "householdType-error" : undefined} className="mt-1 min-h-11">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              {householdTypes.map((type) => (
                                <SelectItem key={type} value={type}>
                                  {type.charAt(0).toUpperCase() + type.slice(1)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {fieldErrors.householdType && <p id="householdType-error" className="mt-1 text-sm font-medium text-red-700">{fieldErrors.householdType}</p>}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <div id="housingPriorities-label" className="text-sm font-medium mb-3">Housing Priorities (select all that apply)</div>
                          <div role="group" aria-labelledby="housingPriorities-label" className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                            {housingPriorities.map((priority) => (
                              <div key={priority} className="flex min-h-11 items-center space-x-2">
                                <Checkbox
                                  id={`priority-${priority}`}
                                  className="h-5 w-5"
                                  checked={formData.housingPriorities.includes(priority)}
                                  onCheckedChange={() => toggleArrayField("housingPriorities", priority)}
                                />
                                <Label htmlFor={`priority-${priority}`} className="flex min-h-11 flex-1 items-center text-sm cursor-pointer">
                                  {priority.charAt(0).toUpperCase() + priority.slice(1).replace('-', ' ')}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Section 3: Transportation */}
                  <section className="space-y-6">
                    <div className="border-l-4 border-purple-500 pl-4">
                      <div className="flex items-center gap-3 mb-4">
                        <Car className="h-6 w-6 text-purple-600" />
                        <h2 className="text-xl font-bold text-gray-800">Transportation</h2>
                      </div>
                      <p className="text-gray-600 mb-6">How will you get around your new community?</p>
                    </div>
                    
                    <div className="max-w-xl">
                      <div id="transportMethods-label" className="text-sm font-medium mb-3">
                        Transportation Methods <span className="text-red-500">*</span>
                        <span className="text-gray-500 font-normal ml-2">(select all that apply)</span>
                      </div>
                      <div id="transportMethods" role="group" aria-labelledby="transportMethods-label" aria-invalid={!!fieldErrors.transportMethods} aria-describedby={fieldErrors.transportMethods ? "transportMethods-error" : undefined} tabIndex={-1} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                        {transportMethods.map((method) => {
                          const icons: Record<string, string> = {
                            "public-transit": "🚌",
                            "car": "🚗",
                            "walking": "🚶",
                            "cycling": "🚴",
                            "combination": "🔄"
                          };
                          const labels: Record<string, string> = {
                            "public-transit": "Public Transit",
                            "car": "Personal Vehicle",
                            "walking": "Walking",
                            "cycling": "Cycling",
                            "combination": "Combination"
                          };
                          return (
                            <label 
                              key={method} 
                              htmlFor={`transport-${method}`}
                              className={`flex min-h-11 items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                                formData.transportMethods.includes(method)
                                  ? "border-purple-500 bg-purple-50"
                                  : "border-gray-200 hover:border-purple-300"
                              }`}
                            >
                              <Checkbox
                                id={`transport-${method}`}
                                className="h-5 w-5"
                                checked={formData.transportMethods.includes(method)}
                                onCheckedChange={() => toggleArrayField("transportMethods", method)}
                                data-testid={`checkbox-transport-${method}`}
                              />
                              <span className="text-sm flex items-center gap-2">
                                <span>{icons[method] || "🚗"}</span>
                                {labels[method] || method.charAt(0).toUpperCase() + method.slice(1).replace('-', ' ')}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      {fieldErrors.transportMethods && <p id="transportMethods-error" className="mt-1 text-sm font-medium text-red-700">{fieldErrors.transportMethods}</p>}
                      <p className="text-xs text-gray-500 mt-2">
                        Select all transportation methods you plan to use. We'll show cost estimates for each option.
                      </p>
                    </div>
                  </section>

                  {/* Section 4: Lifestyle & Proximities */}
                  <section className="space-y-6">
                    <div className="border-l-4 border-pink-500 pl-4">
                      <div className="flex items-center gap-3 mb-4">
                        <Heart className="h-6 w-6 text-pink-600" />
                        <h2 className="text-xl font-bold text-gray-800">Lifestyle & Preferences</h2>
                      </div>
                      <p className="text-gray-600 mb-6">What's important to you in your ideal community?</p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <div id="proximities-label" className="text-sm font-medium mb-3">Important Proximities (select all that apply)</div>
                        <div role="group" aria-labelledby="proximities-label" className="grid grid-cols-1 gap-1 max-h-64 overflow-y-auto border rounded-lg p-3">
                          {proximityOptions.map((proximity, index) => (
                            <div key={proximity} className="flex min-h-11 items-center space-x-2">
                              <Checkbox
                                id={`proximity-${index}`}
                                className="h-5 w-5"
                                checked={formData.proximities.includes(proximity)}
                                onCheckedChange={() => toggleArrayField("proximities", proximity)}
                              />
                              <Label htmlFor={`proximity-${index}`} className="flex min-h-11 flex-1 items-center text-sm cursor-pointer">
                                {proximity.charAt(0).toUpperCase() + proximity.slice(1).replace('-', ' ')}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div id="lifestyle-label" className="text-sm font-medium mb-3">Lifestyle Preferences (select all that apply)</div>
                        <div role="group" aria-labelledby="lifestyle-label" className="grid grid-cols-1 gap-1 max-h-64 overflow-y-auto border rounded-lg p-3">
                          {lifestyleOptions.map((lifestyle, index) => (
                            <div key={lifestyle} className="flex min-h-11 items-center space-x-2">
                              <Checkbox
                                id={`lifestyle-${index}`}
                                className="h-5 w-5"
                                checked={formData.lifestyle.includes(lifestyle)}
                                onCheckedChange={() => toggleArrayField("lifestyle", lifestyle)}
                              />
                              <Label htmlFor={`lifestyle-${index}`} className="flex min-h-11 flex-1 items-center text-sm cursor-pointer">
                                {lifestyle.charAt(0).toUpperCase() + lifestyle.slice(1).replace('-', ' ')}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="additionalNotes" className="text-sm font-medium">Additional Notes (Optional)</Label>
                      <Textarea
                        id="additionalNotes"
                        placeholder="Any specific requirements, concerns, or preferences..."
                        value={formData.additionalNotes}
                        onChange={(e) => updateFormData("additionalNotes", e.target.value)}
                        className="mt-1 min-h-24"
                        rows={3}
                      />
                    </div>
                  </section>

                  {/* Submit Section */}
                  <div className="border-t pt-8">
                    <div className="mb-4 text-sm text-gray-600 space-y-2">
                      <p>
                        Your assessment information is stored so the service can generate and retain your results. Do not include sensitive personal information in the notes field.
                      </p>
                      <p>
                        Results are planning estimates and should be independently confirmed. Buying estimates assume a 5.5% mortgage interest rate over 25 years, and affordability comparisons include a 15% allowance for miscellaneous expenses. Rental, grocery, transport, utility, tax, and insurance amounts use the available market information and stored planning estimates.
                      </p>
                    </div>
                    <div className="flex justify-center">
                      <Button 
                        type="submit" 
                        disabled={mutation.isPending}
                        data-testid="button-submit-assessment"
                        className="min-h-11 w-full sm:w-auto bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-5 sm:px-8 py-3 text-base sm:text-lg font-semibold whitespace-normal"
                      >
                        {mutation.isPending ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Analyzing Your Budget...
                          </div>
                        ) : (
                          "Get My Personalized Recommendations"
                        )}
                      </Button>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
