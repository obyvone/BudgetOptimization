import { lazy, Suspense, useState } from "react";
import WelcomeSection from "@/components/welcome-section";
import LanguageSelector from "@/components/language-selector";
import { Home } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { RecommendationResult } from "@/lib/types";

const AssessmentFormOptimized = lazy(() => import("@/components/assessment-form-optimized"));
const PreviewSectionLinear = lazy(() => import("@/components/preview-section-linear"));
const ResultsSection = lazy(() => import("@/components/results-section"));

function ViewLoading() {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status">
      Loading...
    </div>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  const [currentView, setCurrentView] = useState<"welcome" | "assessment" | "preview" | "results">("welcome");
  const [results, setResults] = useState<RecommendationResult | null>(null);

  const handleStartAssessment = () => {
    setCurrentView("assessment");
  };

  const handleAssessmentComplete = (result: RecommendationResult) => {
    setResults(result);
    setCurrentView("preview");
  };

  const handleBackToAssessment = () => {
    setCurrentView("assessment");
  };

  const handleProceedToResults = () => {
    setCurrentView("results");
  };

  const handleStartOver = () => {
    setResults(null);
    setCurrentView("welcome");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-900">
                <Home className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <div className="text-lg font-semibold tracking-tight text-slate-900">NIntel</div>
                <p className="hidden text-xs text-slate-500 sm:block">{t.appSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center">
              <LanguageSelector />
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {currentView === "welcome" && (
          <WelcomeSection onStartAssessment={handleStartAssessment} />
        )}
        
        <Suspense fallback={<ViewLoading />}>
          {currentView === "assessment" && (
            <AssessmentFormOptimized
              onComplete={handleAssessmentComplete}
              initialData={results || undefined}
            />
          )}

          {currentView === "preview" && results && (
            <PreviewSectionLinear
              results={results}
              onBackToAssessment={handleBackToAssessment}
              onProceedToResults={handleProceedToResults}
            />
          )}

          {currentView === "results" && results && (
            <ResultsSection
              results={results}
              onBackToAssessment={handleBackToAssessment}
              onStartOver={handleStartOver}
            />
          )}
        </Suspense>
      </main>
      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="font-semibold text-slate-700">NIntel</span>
          <p>© {new Date().getFullYear()} NIntel — Neighbourhood Intelligence.</p>
        </div>
      </footer>
    </div>
  );
}
