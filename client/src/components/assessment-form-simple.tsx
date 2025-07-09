import { useState } from "react";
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
}

export default function AssessmentFormSimple({ onComplete }: AssessmentFormProps) {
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

  const form = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: defaultFormValues,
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
    if (isSubmitting) return;
    setIsSubmitting(true);
    createAssessmentMutation.mutate(data);
  };

  const handleGenerateRecommendations = () => {
    form.handleSubmit(onSubmit)();
  };

  const handleReset = () => {
    form.reset(defaultFormValues);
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
            <p className="text-sm text-neutral-600 mt-1">Please provide your preferences and requirements</p>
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