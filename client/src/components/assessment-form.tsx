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
import { ArrowRight, Sparkles, User, Users, Home, Bed, Building, Bus, Car, Bike, Landmark } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { RecommendationResult } from "@/lib/types";

interface AssessmentFormProps {
  onComplete: (result: RecommendationResult) => void;
}

export default function AssessmentForm({ onComplete }: AssessmentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: {
      monthlyBudget: 2000,
      housingIntent: "rent",
      downPayment: undefined,
      destination: "nova-scotia",
      householdSize: "1",
      householdType: "single",
      accommodationType: "1-bedroom",
      housingPriorities: [],
      transportMethod: "transit",
      transportBudget: "100",
      proximities: [],
      lifestyle: ["urban"],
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



  const onSubmit = (data: AssessmentFormData) => {
    console.log("Form submitted with data:", data);
    if (isSubmitting) return; // Prevent double submission
    setIsSubmitting(true);
    createAssessmentMutation.mutate(data);
  };

  const handleGenerateRecommendations = () => {
    console.log("Generate recommendations button clicked");
    try {
      form.handleSubmit(onSubmit)();
    } catch (error) {
      console.error("Form submission error:", error);
      toast({
        title: "Error",
        description: "There was an issue with the form. Please check your inputs and try again.",
        variant: "destructive",
      });
    }
  };



  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="bg-neutral-100 px-6 py-4 border-b border-neutral-200">
        <h2 className="text-2xl font-bold text-neutral-800">Assessment Questionnaire</h2>
        <p className="text-sm text-neutral-600 mt-1">Please provide your preferences and requirements</p>
      </div>

      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-8">
            {/* Monthly Budget */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Monthly Budget</h3>
                <p className="text-sm text-neutral-600">Your best guess of total monthly income available for all living expenses</p>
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
                            placeholder="3,500" 
                            className="pl-8"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Housing Goal */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Housing Goal</h3>
                <p className="text-sm text-neutral-600">Are you looking to rent or buy a home?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="housingIntent"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[
                            { value: "rent", icon: Home, label: "Rent", desc: "Looking to rent a home or apartment" },
                            { value: "buy", icon: Building, label: "Buy", desc: "Planning to purchase a home" },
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
            </div>

            {/* Down Payment (conditional) */}
            {form.watch("housingIntent") === "buy" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
                <div className="lg:col-span-1">
                  <h3 className="text-lg font-semibold text-neutral-800 mb-2">Down Payment Available</h3>
                  <p className="text-sm text-neutral-600">Cash available for down payment (recommended minimum 5-20%)</p>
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
                              placeholder="50,000"
                              className="pl-8"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value) || undefined)}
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

            {/* Region */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Region</h3>
                <p className="text-sm text-neutral-600">Which Nova Scotia region are you most interested in?</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value || "nova-scotia"}>
                          <SelectTrigger>
                            <SelectValue placeholder="All regions" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="nova-scotia">All regions</SelectItem>
                            <SelectItem value="halifax-region">Halifax Regional Municipality</SelectItem>
                            <SelectItem value="cape-breton">Cape Breton Island</SelectItem>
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
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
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
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-1 gap-3">
                          {[
                            { value: "urban", icon: Landmark, label: "Urban Living", desc: "City center, walkable, lots of amenities" },
                            { value: "suburban", icon: Home, label: "Suburban", desc: "Quieter neighborhoods, more space" },
                            { value: "rural", icon: Bike, label: "Rural", desc: "Country living, peace and quiet" },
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
            </div>

            {/* Housing Priorities */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Housing Priorities</h3>
                <p className="text-sm text-neutral-600">Select up to 3 most important features</p>
              </div>
              <div className="lg:col-span-2">
                <FormField
                  control={form.control}
                  name="housingPriorities"
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-3">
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
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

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
            </div>

            {/* Transportation Method */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start border-b border-neutral-200 pb-6">
              <div className="lg:col-span-1">
                <h3 className="text-lg font-semibold text-neutral-800 mb-2">Transportation Method</h3>
                <p className="text-sm text-neutral-600">How do you plan to get around?</p>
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
                            { value: "transit", icon: Bus, label: "Public Transit", desc: "Bus, metro, ferry" },
                            { value: "car", icon: Car, label: "Personal Vehicle", desc: "Own or family car" },
                            { value: "walk", icon: User, label: "Walking", desc: "Primarily on foot" },
                            { value: "bike", icon: Bike, label: "Cycling", desc: "Bicycle as main transport" },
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
                              className={`selection-button text-left ${field.value === option.value ? "selected" : ""}`}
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
                type="button"
                size="lg" 
                className="bg-primary hover:bg-primary/90 px-8"
                onClick={handleGenerateRecommendations}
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