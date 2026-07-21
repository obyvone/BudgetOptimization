import { useState } from "react";
import WelcomeSection from "@/components/welcome-section";
import AssessmentFormOptimized from "@/components/assessment-form-optimized";
import PreviewSectionLinear from "@/components/preview-section-linear";
import ResultsSection from "@/components/results-section";
import LanguageSelector from "@/components/language-selector";
import { Home } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { RecommendationResult } from "@/lib/types";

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
    <div className="bg-neutral-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 flex items-center justify-center">
                <Home className="text-primary h-8 w-8" />
              </div>
              <div>
                <div className="text-xl font-bold text-neutral-800">NIntel</div>
                <p className="text-sm text-neutral-600">{t.appSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center">
              <LanguageSelector />
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === "welcome" && (
          <WelcomeSection onStartAssessment={handleStartAssessment} />
        )}
        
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
      </main>
      {/* Footer */}
      <footer className="bg-neutral-800 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div>
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 flex items-center justify-center">
                  <Home className="text-primary h-6 w-6" />
                </div>
                <span className="text-lg font-bold text-white">NIntel</span>
              </div>
              <p className="text-neutral-300 text-sm">Empowering newcomers to make informed decisions about where to live.</p>
            </div>
            
          </div>
          
          <div className="border-t border-neutral-700 mt-8 pt-8 text-center text-sm text-neutral-400">
            <p>© {new Date().getFullYear()} NIntel — Neighbourhood Intelligence.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
