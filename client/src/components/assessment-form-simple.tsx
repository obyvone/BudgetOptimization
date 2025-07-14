import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { assessmentFormSchema, type AssessmentFormData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowRight, Sparkles, User, Users, Home, Bed, Building, Bus, Car, Bike, Landmark, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { RecommendationResult } from "@/lib/types";

interface AssessmentFormProps {
  onComplete: (result: RecommendationResult) => void;
  initialData?: RecommendationResult;
}

export default function AssessmentFormSimple({ onComplete, initialData }: AssessmentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const defaultFormValues = {
    monthlyBudget: 2000,
    housingIntent: "rent" as const,
    downPayment: undefined,
    destination: "nova-scotia",
    householdSize: "1",
    householdType: "single",
    accommodationType: "1-bedroom",
    housingPriorities: [] as string[],
    transportMethod: "transit",
    transportBudget: "100",
    proximities: [] as string[],
    lifestyle: ["urban"] as string[],
    additionalNotes: "",
  };

  const emptyFormValues = {
    monthlyBudget: 0,
    housingIntent: "" as const,
    downPayment: undefined,
    destination: "",
    householdSize: "",
    householdType: "",
    accommodationType: "",
    housingPriorities: [] as string[],
    transportMethod: "",
    transportBudget: "",
    proximities: [] as string[],
    lifestyle: [] as string[],
    additionalNotes: "",
  };

  const form = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: emptyFormValues,
  });

  // Effect to populate form with initial data when provided
  useEffect(() => {
    if (initialData?.assessment) {
      const assessment = initialData.assessment;
      form.setValue("monthlyBudget", assessment.monthlyBudget);
      form.setValue("housingIntent", assessment.housingIntent);
      form.setValue("downPayment", assessment.downPayment);
      form.setValue("destination", assessment.destination);
      form.setValue("householdSize", assessment.householdSize);
      form.setValue("householdType", assessment.householdType);
      form.setValue("accommodationType", assessment.accommodationType);
      form.setValue("housingPriorities", assessment.housingPriorities || []);
      form.setValue("transportMethod", assessment.transportMethod);
      form.setValue("transportBudget", assessment.transportBudget);
      form.setValue("proximities", assessment.proximities || []);
      form.setValue("lifestyle", assessment.lifestyle || []);
      form.setValue("additionalNotes", assessment.additionalNotes || "");
      
      // Show success message to indicate data was loaded
      toast({
        title: "Assessment Data Loaded",
        description: "Your previous responses have been restored for editing.",
      });
    }
  }, [initialData, form, toast]);

  const createAssessmentMutation = useMutation({
    mutationFn: async (data: AssessmentFormData) => {
      const response = await apiRequest("POST", "/api/assessments", data);
      const result = await response.json();
      return result as RecommendationResult;
    },
    onSuccess: (result) => {
      setIsSubmitting(false);
      onComplete(result);
    },
    onError: () => {
      setIsSubmitting(false);
      toast({
        title: "Error",
        description: "Failed to generate recommendations. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AssessmentFormData) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    // If we have initial data (editing mode), check if this is the same data
    if (initialData?.assessment) {
      // Compare current form data with initial data to see if anything changed
      const hasChanges = (
        data.monthlyBudget !== initialData.assessment.monthlyBudget ||
        data.housingIntent !== initialData.assessment.housingIntent ||
        data.downPayment !== initialData.assessment.downPayment ||
        data.destination !== initialData.assessment.destination ||
        data.householdSize !== initialData.assessment.householdSize ||
        data.householdType !== initialData.assessment.householdType ||
        data.accommodationType !== initialData.assessment.accommodationType ||
        data.transportMethod !== initialData.assessment.transportMethod ||
        data.transportBudget !== initialData.assessment.transportBudget ||
        JSON.stringify(data.housingPriorities) !== JSON.stringify(initialData.assessment.housingPriorities || []) ||
        JSON.stringify(data.proximities) !== JSON.stringify(initialData.assessment.proximities || []) ||
        JSON.stringify(data.lifestyle) !== JSON.stringify(initialData.assessment.lifestyle || []) ||
        data.additionalNotes !== (initialData.assessment.additionalNotes || "")
      );

      // If no changes were made, proceed with existing results instead of making API call
      if (!hasChanges) {
        setIsSubmitting(false);
        onComplete(initialData);
        toast({
          title: "Using Existing Results",
          description: "No changes detected, proceeding with your current recommendations.",
        });
        return;
      }
    }
    
    // Proceed with API call for new or changed data
    createAssessmentMutation.mutate(data);
  };

  const handleGenerateRecommendations = () => {
    form.handleSubmit(onSubmit)();
  };

  const handleReset = () => {
    // Reset form to completely empty values
    form.reset(emptyFormValues);
    form.clearErrors();
    
    // Force a re-render by setting empty values explicitly
    form.setValue("monthlyBudget", 0);
    form.setValue("housingIntent", "");
    form.setValue("downPayment", undefined);
    form.setValue("destination", "");
    form.setValue("householdSize", "");
    form.setValue("householdType", "");
    form.setValue("accommodationType", "");
    form.setValue("housingPriorities", []);
    form.setValue("transportMethod", "");
    form.setValue("transportBudget", "");
    form.setValue("proximities", []);
    form.setValue("lifestyle", []);
    form.setValue("additionalNotes", "");
    
    toast({
      title: "Form Reset",
      description: "All fields have been cleared to start fresh.",
    });
  };

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="bg-neutral-100 px-6 py-4 border-b border-neutral-200">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-neutral-800">Assessment Questionnaire</h2>
            <p className="text-sm text-neutral-600 mt-1">
              {initialData?.assessment 
                ? "Editing your previous assessment - modify any fields as needed" 
                : "Please provide your preferences and requirements"
              }
            </p>
          </div>
          <Button 
            type="button" 
            variant="outline" 
            size="sm"
            onClick={handleReset}
            className="flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Form
          </Button>
        </div>
      </div>

      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

            {/* Monthly Budget */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Monthly Budget</h3>
                <p className="text-sm text-neutral-600">Your best guesstimate for monthly living costs</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="monthlyBudget"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">$</span>
                          <Input 
                            type="number" 
                            placeholder="2000"
                            className="pl-8 text-lg"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Housing Intent */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Housing Intent</h3>
                <p className="text-sm text-neutral-600">Are you planning to rent or buy?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="housingIntent"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { value: "rent", label: "Rent", desc: "Looking for rental housing" },
                            { value: "buy", label: "Buy", desc: "Planning to purchase a home" },
                          ].map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`p-4 border rounded-lg text-left hover:bg-neutral-50 transition-colors ${
                                field.value === option.value 
                                  ? "border-blue-500 bg-blue-50" 
                                  : "border-neutral-200"
                              }`}
                              onClick={() => field.onChange(option.value)}
                            >
                              <span className="block font-medium mb-1">{option.label}</span>
                              <span className="text-sm text-neutral-600">{option.desc}</span>
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Destination */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Nova Scotia Region</h3>
                <p className="text-sm text-neutral-600">Which region interests you most?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a region" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="nova-scotia">All Nova Scotia</SelectItem>
                            <SelectItem value="halifax">Halifax Regional Municipality</SelectItem>
                            <SelectItem value="cape-breton">Cape Breton</SelectItem>
                            <SelectItem value="south-shore">South Shore</SelectItem>
                            <SelectItem value="annapolis-valley">Annapolis Valley</SelectItem>
                            <SelectItem value="eastern-shore">Eastern Shore</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Down Payment (only for buyers) */}
            {form.watch("housingIntent") === "buy" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
                <div className="lg:col-span-1">
                  <h3 className="text-lg font-semibold text-neutral-800 mb-2">Down Payment</h3>
                  <p className="text-sm text-neutral-600">How much do you have available for a down payment?</p>
                </div>
                <div className="lg:col-span-2">
                  <FormField
                    control={form.control}
                    name="downPayment"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">$</span>
                            <Input 
                              type="number" 
                              placeholder="50000"
                              className="pl-8"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Household Size */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Household Size</h3>
                <p className="text-sm text-neutral-600">How many people will be living together?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="householdSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-4 gap-3">
                          {[
                            { value: "1", icon: User, label: "Just Me" },
                            { value: "2", icon: Users, label: "2 People" },
                            { value: "3-4", icon: Home, label: "3-4 People" },
                            { value: "5+", icon: Building, label: "5+ People" },
                          ].map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`p-4 border rounded-lg text-center hover:bg-neutral-50 transition-colors ${
                                field.value === option.value 
                                  ? "border-blue-500 bg-blue-50" 
                                  : "border-neutral-200"
                              }`}
                              onClick={() => field.onChange(option.value)}
                            >
                              <option.icon className="h-8 w-8 text-neutral-600 mb-2 mx-auto" />
                              <span className="block text-sm font-medium">{option.label}</span>
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Household Type */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Household Type</h3>
                <p className="text-sm text-neutral-600">What best describes your household?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="householdType"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-1 gap-3">
                          {[
                            { value: "single", icon: User, label: "Single Person", desc: "Living alone" },
                            { value: "couple", icon: Users, label: "Couple", desc: "Two adults" },
                            { value: "family", icon: Home, label: "Family", desc: "Parents with children" },
                            { value: "shared", icon: Building, label: "Shared Housing", desc: "Roommates or friends" },
                          ].map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`p-4 border rounded-lg text-left hover:bg-neutral-50 transition-colors ${
                                field.value === option.value 
                                  ? "border-blue-500 bg-blue-50" 
                                  : "border-neutral-200"
                              }`}
                              onClick={() => field.onChange(option.value)}
                            >
                              <div className="flex items-start space-x-3">
                                <option.icon className="text-blue-600 h-5 w-5 mt-1" />
                                <div>
                                  <span className="block font-medium mb-1">{option.label}</span>
                                  <span className="text-sm text-neutral-600">{option.desc}</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Accommodation Type */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Accommodation Type</h3>
                <p className="text-sm text-neutral-600">What type of housing are you looking for?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="accommodationType"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { value: "shared", icon: Bed, label: "Shared Housing", desc: "Room in shared house/apartment" },
                            { value: "studio", icon: Building, label: "Studio/Bachelor", desc: "Private small apartment" },
                            { value: "1-bedroom", icon: Home, label: "1-Bedroom Apartment", desc: "Private apartment with separate bedroom" },
                            { value: "2-bedroom", icon: Building, label: "2+ Bedroom", desc: "Larger apartment or house" },
                          ].map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`p-4 border rounded-lg text-left hover:bg-neutral-50 transition-colors ${
                                field.value === option.value 
                                  ? "border-blue-500 bg-blue-50" 
                                  : "border-neutral-200"
                              }`}
                              onClick={() => field.onChange(option.value)}
                            >
                              <div className="flex items-start space-x-3">
                                <option.icon className="text-blue-600 h-5 w-5 mt-1" />
                                <div>
                                  <span className="block font-medium mb-1">{option.label}</span>
                                  <span className="text-sm text-neutral-600">{option.desc}</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Housing Priorities */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Housing Priorities</h3>
                <p className="text-sm text-neutral-600">Select all important features</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="housingPriorities"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            "affordable", "safe", "furnished", "utilities", "parking", "pet-friendly"
                          ].map((priority) => (
                            <div key={priority} className="flex items-center space-x-2 p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50">
                              <Checkbox
                                checked={field.value?.includes(priority)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  if (checked) {
                                    field.onChange([...current, priority]);
                                  } else {
                                    field.onChange(current.filter((p) => p !== priority));
                                  }
                                }}
                              />
                              <label className="text-sm capitalize cursor-pointer">
                                {priority.replace("-", " ")}
                              </label>
                            </div>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Transportation Method */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Transportation Method</h3>
                <p className="text-sm text-neutral-600">How do you prefer to get around?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="transportMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { value: "transit", icon: Bus, label: "Public Transit", desc: "Buses, trains, transit systems" },
                            { value: "car", icon: Car, label: "Personal Vehicle", desc: "Own car or regular car access" },
                            { value: "walking", icon: User, label: "Walking", desc: "Prefer to walk most places" },
                            { value: "cycling", icon: Bike, label: "Cycling", desc: "Bicycle as primary transport" },
                          ].map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`p-4 border rounded-lg text-left hover:bg-neutral-50 transition-colors ${
                                field.value === option.value 
                                  ? "border-blue-500 bg-blue-50" 
                                  : "border-neutral-200"
                              }`}
                              onClick={() => field.onChange(option.value)}
                            >
                              <div className="flex items-start space-x-3">
                                <option.icon className="text-blue-600 h-5 w-5 mt-1" />
                                <div>
                                  <span className="block font-medium mb-1">{option.label}</span>
                                  <span className="text-sm text-neutral-600">{option.desc}</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Transportation Budget */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Transportation Budget</h3>
                <p className="text-sm text-neutral-600">Monthly budget for transportation costs</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="transportBudget"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { value: "50", label: "Under $50", desc: "Minimal transport costs" },
                            { value: "100", label: "$50-$100", desc: "Public transit pass" },
                            { value: "200", label: "$100-$200", desc: "Moderate transport budget" },
                            { value: "300+", label: "$200+", desc: "Car payments, gas, insurance" },
                          ].map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              className={`p-4 border rounded-lg text-left hover:bg-neutral-50 transition-colors ${
                                field.value === option.value 
                                  ? "border-blue-500 bg-blue-50" 
                                  : "border-neutral-200"
                              }`}
                              onClick={() => field.onChange(option.value)}
                            >
                              <div>
                                <span className="block font-medium mb-1">{option.label}</span>
                                <span className="text-sm text-neutral-600">{option.desc}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Important Proximities */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Important Proximities</h3>
                <p className="text-sm text-neutral-600">Select all locations and services that are important to be near</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="proximities"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            "downtown", "universities", "hospitals", "shopping", "cultural", "parks",
                            "bus-station", "elementary-school-english", "elementary-school-french", 
                            "high-school-english", "high-school-french", "daycares", "community-centers"
                          ].map((proximity) => (
                            <div key={proximity} className="flex items-center space-x-2 p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50">
                              <Checkbox
                                checked={field.value?.includes(proximity)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  if (checked) {
                                    field.onChange([...current, proximity]);
                                  } else {
                                    field.onChange(current.filter((p) => p !== proximity));
                                  }
                                }}
                              />
                              <label className="text-sm capitalize cursor-pointer">
                                {proximity === "downtown" ? "Downtown/Landmark Center" :
                                 proximity === "universities" ? "Universities/Colleges" :
                                 proximity === "hospitals" ? "Hospitals/Healthcare" :
                                 proximity === "shopping" ? "Shopping Centers" :
                                 proximity === "cultural" ? "Cultural Communities" :
                                 proximity === "parks" ? "Parks/Recreation" :
                                 proximity === "bus-station" ? "Bus Station/Terminal" :
                                 proximity === "elementary-school-english" ? "Elementary School (English)" :
                                 proximity === "elementary-school-french" ? "Elementary School (French)" :
                                 proximity === "high-school-english" ? "High School (English)" :
                                 proximity === "high-school-french" ? "High School (French)" :
                                 proximity === "daycares" ? "Daycares" :
                                 proximity === "community-centers" ? "Community Centers" : proximity}
                              </label>
                            </div>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Lifestyle Preferences */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Lifestyle Preferences</h3>
                <p className="text-sm text-neutral-600">Select all lifestyle types that appeal to you</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="lifestyle"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-1 gap-3">
                          {[
                            { value: "urban", icon: Landmark, label: "Urban Living", desc: "City center, walkable, lots of amenities" },
                            { value: "suburban", icon: Home, label: "Suburban", desc: "Quieter neighborhoods, more space" },
                            { value: "rural", icon: Bike, label: "Rural", desc: "Country living, peace and quiet" },
                          ].map((option) => (
                            <div key={option.value} className="flex items-start space-x-3 p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50">
                              <Checkbox
                                checked={field.value?.includes(option.value)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  if (checked) {
                                    field.onChange([...current, option.value]);
                                  } else {
                                    field.onChange(current.filter((item) => item !== option.value));
                                  }
                                }}
                              />
                              <div className="flex items-start space-x-3">
                                <option.icon className="text-blue-600 h-5 w-5 mt-1" />
                                <div>
                                  <label className="font-medium cursor-pointer">{option.label}</label>
                                  <p className="text-sm text-neutral-600">{option.desc}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Additional Notes</h3>
                <p className="text-sm text-neutral-600">Any other preferences or requirements?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="additionalNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea 
                          placeholder="Any special considerations, accessibility needs, or other preferences..."
                          className="min-h-[100px]"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-8 border-t border-neutral-200">
              <Button 
                type="submit"
                size="lg" 
                className="bg-primary hover:bg-primary/90 px-8"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="animate-spin mr-2 h-4 w-4" />
                    Generating Recommendations...
                  </>
                ) : (
                  <>
                    Generate My Recommendations
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>

          </form>
        </Form>
      </CardContent>
    </Card>
  );
}