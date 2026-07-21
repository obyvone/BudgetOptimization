import { Calculator, MapPin, Lightbulb, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import halifaxWaterfrontImage from "@assets/IMG_0189_1752028523269-1024.webp";
import halifaxWaterfrontImageMobile from "@assets/IMG_0189_1752028523269-640.webp";

interface WelcomeSectionProps {
  onStartAssessment: () => void;
}

export default function WelcomeSection({ onStartAssessment }: WelcomeSectionProps) {
  const { t } = useLanguage();
  return (
    <div className="mb-8">
      <picture>
        <source media="(max-width: 640px)" srcSet={halifaxWaterfrontImageMobile} />
        <img
          src={halifaxWaterfrontImage}
          alt="Halifax waterfront with colorful historic houses and downtown skyline showcasing Nova Scotia living opportunities"
          width="1024"
          height="1536"
          decoding="async"
          fetchPriority="high"
          className="mb-8 h-64 w-full rounded-md border border-slate-200 object-cover sm:h-80"
        />
      </picture>
      <div className="max-w-3xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-700">Nova Scotia affordability planning</p>
        <h1 className="mb-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t.welcomeTitle}</h1>
        <p className="mb-8 text-lg leading-8 text-slate-600">
          {t.welcomeDescription}
        </p>
      </div>
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-md border border-slate-200 bg-white p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-slate-100">
            <Calculator className="h-5 w-5 text-slate-700" aria-hidden="true" />
          </div>
          <h2 className="font-semibold text-neutral-800 mb-2">{t.costEstimation}</h2>
          <p className="text-neutral-600 text-sm">{t.costEstimationDesc}</p>
        </div>
        
        <div className="rounded-md border border-slate-200 bg-white p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-slate-100">
            <MapPin className="h-5 w-5 text-slate-700" aria-hidden="true" />
          </div>
          <h2 className="font-semibold text-neutral-800 mb-2">{t.areaAnalysis}</h2>
          <p className="text-neutral-600 text-sm">{t.areaAnalysisDesc}</p>
        </div>
        
        <div className="rounded-md border border-slate-200 bg-white p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-slate-100">
            <Lightbulb className="h-5 w-5 text-slate-700" aria-hidden="true" />
          </div>
          <h2 className="font-semibold text-neutral-800 mb-2">{t.budgetPlanning}</h2>
          <p className="text-neutral-600 text-sm">{t.budgetPlanningDesc}</p>
        </div>
      </div>
      <Button onClick={onStartAssessment} size="lg" className="min-h-11 bg-slate-900 hover:bg-slate-800">
        {t.startAssessment}
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}
