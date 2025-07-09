import { useState } from "react";
import WelcomeSection from "@/components/welcome-section";
import AssessmentForm from "@/components/assessment-form";
import PreviewSection from "@/components/preview-section";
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

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="relative w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center shadow-md">
                <Bot className="text-white h-6 w-6" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-secondary rounded-full flex items-center justify-center">
                  <Home className="text-white h-2.5 w-2.5" />
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold text-neutral-800">
                  <span className="text-primary">BoT</span> buddy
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
          <AssessmentForm onComplete={handleAssessmentComplete} />
        )}
        
        {currentView === "preview" && results && (
          <PreviewSection 
            results={results} 
            onBackToAssessment={handleBackToAssessment}
            onProceedToResults={handleProceedToResults}
          />
        )}
        
        {currentView === "results" && results && (
          <ResultsSection 
            results={results} 
            onBackToAssessment={handleBackToAssessment} 
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-neutral-800 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="relative w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center shadow-md">
                  <Bot className="text-white h-5 w-5" />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-secondary rounded-full flex items-center justify-center">
                    <Home className="text-white h-2 w-2" />
                  </div>
                </div>
                <span className="text-lg font-bold">
                  <span className="text-primary">BoT</span> buddy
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
