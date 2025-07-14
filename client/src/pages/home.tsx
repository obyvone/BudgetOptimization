import { useState } from "react";
import WelcomeSection from "@/components/welcome-section";
import AssessmentFormSimple from "@/components/assessment-form-simple";
import AssessmentFormOptimized from "@/components/assessment-form-optimized";
import PreviewSectionLinear from "@/components/preview-section-linear";
import ResultsSection from "@/components/results-section";
import LanguageSelector from "@/components/language-selector";
import { HelpCircle, Home, Bot, Heart } from "lucide-react";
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

  const handleUpgradeToPremium = () => {
    // Bypass payment for testing/proof of concept - show detailed results directly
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
                <h1 className="text-xl font-bold text-neutral-800">
                  BoT buddy
                </h1>
                <p className="text-sm text-neutral-600">{t.appSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              <button className="text-neutral-600 hover:text-primary transition-colors" title="Help & Support">
                <HelpCircle className="h-5 w-5" />
              </button>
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
            initialData={results}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 flex items-center justify-center">
                  <Home className="text-primary h-6 w-6" />
                </div>
                <span className="text-lg font-bold text-white">
                  BoT buddy
                </span>
              </div>
              <p className="text-neutral-300 text-sm">Empowering newcomers to make informed decisions about where to live.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Resources</h4>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li><a href="#" className="hover:text-white transition-colors">Cost of Living Guide</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Housing Search Tips</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Transportation Guide</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Financial Planning</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Support</h4>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-neutral-700 mt-8 pt-8 text-center text-sm text-neutral-400">
            <p>&copy; 2024 Budget Buddy. Made with ❤️ for newcomers everywhere.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
