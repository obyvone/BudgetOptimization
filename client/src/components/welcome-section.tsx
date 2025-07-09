import { Calculator, MapPin, Lightbulb, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import halifaxWaterfrontImage from "@assets/IMG_0189_1752028523269.png";

interface WelcomeSectionProps {
  onStartAssessment: () => void;
}

export default function WelcomeSection({ onStartAssessment }: WelcomeSectionProps) {
  const { t } = useLanguage();
  return (
    <div className="text-center mb-8">
      <img 
        src={halifaxWaterfrontImage} 
        alt="Halifax waterfront with colorful historic houses and downtown skyline showcasing Nova Scotia living opportunities" 
        className="w-full max-w-2xl mx-auto rounded-xl shadow-lg h-64 object-cover mb-6"
      />
      
      <p className="text-lg font-medium text-neutral-800 mb-3">
        From here to there with a plan.
      </p>
      <h2 className="text-4xl font-bold text-neutral-800 mb-4">{t.welcomeTitle}</h2>
      <p className="text-lg text-neutral-600 max-w-3xl mx-auto mb-4">
        {t.welcomeDescription}
      </p>
      <p className="text-base text-neutral-500 max-w-2xl mx-auto mb-6 italic">
        {t.welcomeSubtitle}
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Calculator className="text-primary h-6 w-6" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-2">{t.costEstimation}</h3>
          <p className="text-neutral-600 text-sm">{t.costEstimationDesc}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
          <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <MapPin className="text-secondary h-6 w-6" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-2">{t.areaAnalysis}</h3>
          <p className="text-neutral-600 text-sm">{t.areaAnalysisDesc}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Lightbulb className="text-accent h-6 w-6" />
          </div>
          <h3 className="font-semibold text-neutral-800 mb-2">{t.budgetPlanning}</h3>
          <p className="text-neutral-600 text-sm">{t.budgetPlanningDesc}</p>
        </div>
      </div>
      
      <Button onClick={onStartAssessment} size="lg" className="bg-primary hover:bg-primary/90">
        {t.startAssessment}
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
