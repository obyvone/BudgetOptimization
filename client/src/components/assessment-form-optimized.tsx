import { useState } from "react";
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
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate recommendations. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.monthlyBudget || !formData.housingIntent || !formData.destination) {
      toast({
        title: "Missing Required Fields",
        description: "Please fill in your Total Monthly Budget, Housing Intent, and Preferred Nova Scotia Region.",
        variant: "destructive"
      });
      return;
    }
    if (formData.transportMethods.length === 0) {
      toast({
        title: "Transportation Required",
        description: "Please select at least one transportation method.",
        variant: "destructive"
      });
      return;
    }
    mutation.mutate(formData);
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Assessment</h1>
          <p className="text-lg text-gray-600">Tell us about your needs and budget to get personalized Nova Scotia recommendations</p>
          <div className="mt-4 flex justify-center">
            <div className="bg-white px-4 py-2 rounded-full shadow-sm border">
              <span className="text-sm text-gray-600">🕒 Takes 3-5 minutes • Get instant results</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Progress Sidebar */}
          <div className="lg:col-span-1">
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
                  <h4 className="font-semibold text-gray-800 mb-2">What You'll Get:</h4>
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
          <div className="lg:col-span-3">
            <Card className="shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <CardTitle className="text-xl">Complete Assessment</CardTitle>
                <p className="text-blue-100">All fields help us provide accurate recommendations</p>
              </CardHeader>
              
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-12">
                  
                  {/* Section 1: Budget & Housing */}
                  <section className="space-y-6">
                    <div className="border-l-4 border-green-500 pl-4">
                      <div className="flex items-center gap-3 mb-4">
                        <DollarSign className="h-6 w-6 text-green-600" />
                        <h3 className="text-xl font-bold text-gray-800">Budget & Housing Intent</h3>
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
                            className="mt-1"
                            data-testid="input-monthly-budget"
                          />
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
                          <Label className="text-sm font-medium">
                            Housing Intent <span className="text-red-500">*</span>
                          </Label>
                          <Select value={formData.housingIntent} onValueChange={(value) => updateFormData("housingIntent", value)}>
                            <SelectTrigger className="mt-1" data-testid="select-housing-intent">
                              <SelectValue placeholder="Select housing intent" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="rent">Rent</SelectItem>
                              <SelectItem value="buy">Buy</SelectItem>
                            </SelectContent>
                          </Select>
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
                              className="mt-1"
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
                            <SelectTrigger className="mt-1" data-testid="select-destination">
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
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Section 2: Household Information */}
                  <section className="space-y-6">
                    <div className="border-l-4 border-blue-500 pl-4">
                      <div className="flex items-center gap-3 mb-4">
                        <Users className="h-6 w-6 text-blue-600" />
                        <h3 className="text-xl font-bold text-gray-800">Household & Accommodation</h3>
                      </div>
                      <p className="text-gray-600 mb-6">Tell us about your living situation and housing preferences</p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-medium">Household Size</Label>
                          <Select value={formData.householdSize} onValueChange={(value) => updateFormData("householdSize", value)}>
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select size" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">1 person</SelectItem>
                              <SelectItem value="2">2 people</SelectItem>
                              <SelectItem value="3-4">3-4 people</SelectItem>
                              <SelectItem value="5+">5+ people</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-sm font-medium">Household Type</Label>
                          <Select value={formData.householdType} onValueChange={(value) => updateFormData("householdType", value)}>
                            <SelectTrigger className="mt-1">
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
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-medium mb-3 block">Housing Priorities (select all that apply)</Label>
                          <div className="grid grid-cols-2 gap-3 max-h-32 overflow-y-auto">
                            {housingPriorities.map((priority) => (
                              <div key={priority} className="flex items-center space-x-2">
                                <Checkbox
                                  id={priority}
                                  checked={formData.housingPriorities.includes(priority)}
                                  onCheckedChange={() => toggleArrayField("housingPriorities", priority)}
                                />
                                <Label htmlFor={priority} className="text-sm">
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
                        <h3 className="text-xl font-bold text-gray-800">Transportation</h3>
                      </div>
                      <p className="text-gray-600 mb-6">How will you get around your new community?</p>
                    </div>
                    
                    <div className="max-w-xl">
                      <Label className="text-sm font-medium mb-3 block">
                        Transportation Methods <span className="text-red-500">*</span>
                        <span className="text-gray-500 font-normal ml-2">(select all that apply)</span>
                      </Label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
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
                              className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                                formData.transportMethods.includes(method)
                                  ? "border-purple-500 bg-purple-50"
                                  : "border-gray-200 hover:border-purple-300"
                              }`}
                            >
                              <Checkbox
                                id={`transport-${method}`}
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
                        <h3 className="text-xl font-bold text-gray-800">Lifestyle & Preferences</h3>
                      </div>
                      <p className="text-gray-600 mb-6">What's important to you in your ideal community?</p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <Label className="text-sm font-medium mb-3 block">Important Proximities (select all that apply)</Label>
                        <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                          {proximityOptions.map((proximity) => (
                            <div key={proximity} className="flex items-center space-x-2">
                              <Checkbox
                                id={proximity}
                                checked={formData.proximities.includes(proximity)}
                                onCheckedChange={() => toggleArrayField("proximities", proximity)}
                              />
                              <Label htmlFor={proximity} className="text-sm">
                                {proximity.charAt(0).toUpperCase() + proximity.slice(1).replace('-', ' ')}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium mb-3 block">Lifestyle Preferences (select all that apply)</Label>
                        <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                          {lifestyleOptions.map((lifestyle) => (
                            <div key={lifestyle} className="flex items-center space-x-2">
                              <Checkbox
                                id={lifestyle}
                                checked={formData.lifestyle.includes(lifestyle)}
                                onCheckedChange={() => toggleArrayField("lifestyle", lifestyle)}
                              />
                              <Label htmlFor={lifestyle} className="text-sm">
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
                        className="mt-1"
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
                        className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-3 text-lg font-semibold"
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
