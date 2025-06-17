import { Calculator, MapPin, Lightbulb, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WelcomeSectionProps {
  onStartAssessment: () => void;
}

export default function WelcomeSection({ onStartAssessment }: WelcomeSectionProps) {
  return (
    <div className="text-center mb-8">
      <img 
        src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
        alt="Diverse group of people planning budget together" 
        className="w-full max-w-2xl mx-auto rounded-xl shadow-lg h-64 object-cover mb-6"
      />
      
      <h2 className="text-3xl font-bold text-neutral-800 mb-4">Welcome to Your New Home Planning Journey</h2>
      <p className="text-lg text-neutral-600 max-w-3xl mx-auto mb-6">
        Finding the right place to live in a new city can be overwhelming. Our tool helps you discover neighborhoods that fit your budget and lifestyle, making your settlement journey smoother and more confident.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Calculator className="text-primary h-6 w-6" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-2">Budget Planning</h3>
          <p className="text-neutral-600 text-sm">Get realistic cost estimates for housing, transportation, and daily expenses</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
          <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <MapPin className="text-secondary h-6 w-6" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-2">Neighborhood Match</h3>
          <p className="text-neutral-600 text-sm">Find communities that align with your preferences and needs</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Lightbulb className="text-accent h-6 w-6" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-2">Smart Recommendations</h3>
          <p className="text-neutral-600 text-sm">Receive personalized tips for saving money and finding resources</p>
        </div>
      </div>
      
      <Button onClick={onStartAssessment} size="lg" className="bg-primary hover:bg-primary/90">
        Start Your Budget Assessment
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
