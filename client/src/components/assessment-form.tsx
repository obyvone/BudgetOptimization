import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { assessmentFormSchema, type AssessmentFormData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Sparkles, User, Users, Home, House, Bed, Building, Bus, Car, Bike, Landmark, Info, Key } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { RecommendationResult } from "@/lib/types";

interface AssessmentFormProps {
  onComplete: (result: RecommendationResult) => void;
}

const TOTAL_STEPS = 7;

export default function AssessmentForm({ onComplete }: AssessmentFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: {
      monthlyBudget: 0,
      housingIntent: "",
      downPayment: undefined,
      destination: "",
      householdSize: "",
      householdType: "",
      accommodationType: "",
      housingPriorities: [],
      transportMethod: "",
      transportBudget: "",
      proximities: [],
      lifestyle: [],
      additionalNotes: "",
    },
  });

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

  const nextStep = () => {
    const currentFields = getFieldsForStep(currentStep);
    form.trigger(currentFields).then((isValid) => {
      if (isValid && currentStep < TOTAL_STEPS) {
        setCurrentStep(currentStep + 1);
      }
    });
  };

  const previousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (data: AssessmentFormData) => {
    console.log("Form submitted with data:", data);
    if (isSubmitting) return; // Prevent double submission
    setIsSubmitting(true);
    createAssessmentMutation.mutate(data);
  };

  const handleGenerateRecommendations = () => {
    console.log("Generate recommendations button clicked");
    form.handleSubmit(onSubmit)();
  };

  const getFieldsForStep = (step: number) => {
    switch (step) {
      case 1: return ["monthlyBudget", "housingIntent"] as const;
      case 2: return ["destination"] as const;
      case 3: return ["lifestyle"] as const;
      case 4: return ["accommodationType", "housingPriorities"] as const;
      case 5: return ["householdSize", "householdType"] as const;
      case 6: return ["transportMethod", "transportBudget"] as const;
      case 7: return [] as const;
      default: return [] as const;
    }
  };

  const progressPercentage = (currentStep / TOTAL_STEPS) * 100;

  return (
    <Card className="overflow-hidden">
      {/* Progress Bar */}
      <div className="bg-neutral-100 px-6 py-4 border-b border-neutral-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-neutral-700">Assessment Progress</span>
          <span className="text-sm text-neutral-600">Step {currentStep} of {TOTAL_STEPS}</span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
      </div>

      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            {/* Step 1: Monthly Budget */}
            {currentStep === 1 && (
              <div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-6">Let's Start with the Basics</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <FormField
                    control={form.control}
                    name="monthlyBudget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          Monthly Budget <span className="text-red-500">*</span>
                          <Info className="h-4 w-4 text-neutral-400" />
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">$</span>
                            <Input 
                              type="number" 
                              placeholder="3,500" 
                              className="pl-8"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </div>
                        </FormControl>
                        <p className="text-sm text-neutral-600">
                          Your best guess of total monthly income available for all living expenses
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="housingIntent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Housing Goal <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-1 gap-3">
                            {[
                              { value: "rent", icon: Home, label: "Rent", desc: "Looking to rent a home or apartment" },
                              { value: "buy", icon: House, label: "Buy", desc: "Planning to purchase a home" },
                            ].map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                className={`selection-button text-left ${field.value === option.value ? "selected" : ""}`}
                                onClick={() => field.onChange(option.value)}
                              >
                                <div className="flex items-start space-x-3">
                                  <option.icon className="text-primary h-5 w-5 mt-1" />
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
                
                {form.watch("housingIntent") === "buy" && (
                  <FormField
                    control={form.control}
                    name="downPayment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Down Payment Available</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">$</span>
                            <Input
                              type="number"
                              placeholder="50,000"
                              className="pl-8"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value) || undefined)}
                            />
                          </div>
                        </FormControl>
                        <p className="text-sm text-neutral-600">
                          Cash available for down payment (recommended minimum 5-20%)
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            )}

            {/* Step 2: Region */}
            {currentStep === 2 && (
              <div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-6">Choose Your Region</h3>
                
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="destination"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Region <span className="text-red-500">*</span></FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value || "nova-scotia"}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="All regions" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="nova-scotia">All regions</SelectItem>
                            <SelectItem value="halifax-region">Halifax Regional Municipality</SelectItem>
                            <SelectItem value="cape-breton">Cape Breton Island</SelectItem>
                            <SelectItem value="south-shore">South Shore</SelectItem>
                            <SelectItem value="annapolis-valley">Annapolis Valley</SelectItem>
                            <SelectItem value="eastern-shore">Eastern Shore</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Step 3: Location & Lifestyle Preferences */}
            {currentStep === 3 && (
              <div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-6">Location & Lifestyle Preferences</h3>
                
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="proximities"
                    render={() => (
                      <FormItem>
                        <FormLabel>Important Proximities (Select all that apply)</FormLabel>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {[
                            "downtown", "universities", "hospitals", "shopping", "cultural", "parks"
                          ].map((proximity) => (
                            <FormField
                              key={proximity}
                              control={form.control}
                              name="proximities"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2 p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50">
                                  <FormControl>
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
                                  </FormControl>
                                  <FormLabel className="text-sm capitalize cursor-pointer">
                                    {proximity === "downtown" ? "Downtown/Landmark Center" :
                                     proximity === "universities" ? "Universities/Colleges" :
                                     proximity === "hospitals" ? "Hospitals/Healthcare" :
                                     proximity === "shopping" ? "Shopping Centers" :
                                     proximity === "cultural" ? "Cultural Communities" :
                                     proximity === "parks" ? "Parks/Recreation" : proximity}
                                  </FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="lifestyle"
                    render={() => (
                      <FormItem>
                        <FormLabel>Lifestyle Preferences (Select all that apply) <span className="text-red-500">*</span></FormLabel>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {[
                            { value: "urban", icon: Landmark, label: "Urban Living", desc: "City center, walkable, lots of amenities" },
                            { value: "suburban", icon: Home, label: "Suburban", desc: "Quieter neighborhoods, more space" },
                          ].map((option) => (
                            <FormField
                              key={option.value}
                              control={form.control}
                              name="lifestyle"
                              render={({ field }) => (
                                <FormItem className="flex items-start space-x-3 p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50">
                                  <FormControl>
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
                                  </FormControl>
                                  <div className="flex items-start space-x-3">
                                    <option.icon className="text-primary h-5 w-5 mt-1" />
                                    <div>
                                      <FormLabel className="font-medium cursor-pointer">{option.label}</FormLabel>
                                      <p className="text-sm text-neutral-600">{option.desc}</p>
                                    </div>
                                  </div>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Step 4: Housing */}
            {currentStep === 4 && (
              <div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-6">Housing Preferences</h3>
                
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="accommodationType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preferred Accommodation Type <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                              { value: "shared", icon: Bed, label: "Shared Housing", desc: "Room in shared house/apartment" },
                              { value: "studio", icon: Building, label: "Studio/Bachelor", desc: "Private small apartment" },
                              { value: "1-bedroom", icon: Home, label: "1-Bedroom Apartment", desc: "Private apartment with separate bedroom" },
                              { value: "2-bedroom", icon: House, label: "2+ Bedroom", desc: "Larger apartment or house" },
                            ].map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                className={`selection-button text-left ${field.value === option.value ? "selected" : ""}`}
                                onClick={() => field.onChange(option.value)}
                              >
                                <div className="flex items-start space-x-3">
                                  <option.icon className="text-primary h-5 w-5 mt-1" />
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

                  <FormField
                    control={form.control}
                    name="housingPriorities"
                    render={() => (
                      <FormItem>
                        <FormLabel>Housing Priorities (Select up to 3)</FormLabel>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {[
                            "affordable", "safe", "furnished", "utilities", "parking", "pet-friendly"
                          ].map((priority) => (
                            <FormField
                              key={priority}
                              control={form.control}
                              name="housingPriorities"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2 p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(priority)}
                                      onCheckedChange={(checked) => {
                                        const current = field.value || [];
                                        if (checked) {
                                          if (current.length < 3) {
                                            field.onChange([...current, priority]);
                                          }
                                        } else {
                                          field.onChange(current.filter((p) => p !== priority));
                                        }
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="text-sm capitalize cursor-pointer">
                                    {priority.replace("-", " ")}
                                  </FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Step 5: Household Details */}
            {currentStep === 5 && (
              <div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-6">Tell Us About Your Household</h3>
                
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="householdSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Household Size <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                              { value: "1", icon: User, label: "Just Me" },
                              { value: "2", icon: Users, label: "2 People" },
                              { value: "3-4", icon: Home, label: "3-4 People" },
                              { value: "5+", icon: House, label: "5+ People" },
                            ].map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                className={`selection-button text-center ${field.value === option.value ? "selected" : ""}`}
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

                  <FormField
                    control={form.control}
                    name="householdType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Household Type <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {[
                              { value: "single", label: "Single Person", desc: "Living independently" },
                              { value: "family", label: "Family", desc: "With children or dependents" },
                              { value: "students", label: "Students", desc: "University or college" },
                            ].map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                className={`selection-button text-left ${field.value === option.value ? "selected" : ""}`}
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
            )}

            {/* Step 6: Transportation */}
            {currentStep === 6 && (
              <div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-6">Transportation Needs</h3>
                
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="transportMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Transportation Method <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                              { value: "public", icon: Bus, label: "Public Transit", desc: "Bus, train, or metro" },
                              { value: "car", icon: Car, label: "Personal Vehicle", desc: "Own or planned car purchase" },
                              { value: "walk", icon: User, label: "Walking/Cycling", desc: "Mostly on foot or bike" },
                            ].map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                className={`selection-button text-left ${field.value === option.value ? "selected" : ""}`}
                                onClick={() => field.onChange(option.value)}
                              >
                                <div className="flex items-start space-x-3">
                                  <option.icon className="text-primary h-5 w-5 mt-1" />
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

                  <FormField
                    control={form.control}
                    name="transportBudget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transportation Budget <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {[
                              { value: "low", label: "Under $150/month", desc: "Minimal transportation costs" },
                              { value: "medium", label: "$150-400/month", desc: "Moderate transportation needs" },
                              { value: "high", label: "$400+/month", desc: "Car payments, insurance, gas" },
                            ].map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                className={`selection-button ${field.value === option.value ? "selected" : ""}`}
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
            )}

            {/* Step 7: Review */}
            {currentStep === 7 && (
              <div>
                <h3 className="text-2xl font-bold text-neutral-800 mb-6">Review & Additional Information</h3>
                
                <div className="space-y-6">
                  <div className="bg-neutral-50 p-4 rounded-lg">
                    <h4 className="font-medium text-neutral-800 mb-3">Assessment Summary</h4>
                    <div className="space-y-2 text-sm text-neutral-600">
                      <div>• Monthly Budget: ${form.watch("monthlyBudget")}</div>
                      <div>• Housing Intent: {form.watch("housingIntent")}</div>
                      <div>• Region: {form.watch("destination")}</div>
                      <div>• Lifestyle: {form.watch("lifestyle")?.join(", ") || "None selected"}</div>
                      <div>• Accommodation: {form.watch("accommodationType")}</div>
                      <div>• Household: {form.watch("householdSize")} person(s), {form.watch("householdType")}</div>
                      <div>• Transportation: {form.watch("transportMethod")}, {form.watch("transportBudget")} budget</div>
                      <div>• Priorities: {form.watch("housingPriorities")?.join(", ") || "None selected"}</div>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="additionalNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Any specific requirements, preferences, or questions you'd like us to consider..."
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
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-neutral-200">
              <Button
                type="button"
                variant="ghost"
                onClick={previousStep}
                className={currentStep === 1 ? "invisible" : ""}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>
              
              <div className="flex space-x-3">
                {currentStep < TOTAL_STEPS ? (
                  <Button type="button" onClick={nextStep}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button 
                    type="button"
                    onClick={handleGenerateRecommendations}
                    className="bg-secondary hover:bg-secondary/90"
                    disabled={createAssessmentMutation.isPending || isSubmitting}
                  >
                    {createAssessmentMutation.isPending || isSubmitting ? (
                      "Generating..."
                    ) : (
                      <>
                        Generate Recommendations
                        <Sparkles className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}