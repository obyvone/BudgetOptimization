import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, CreditCard, Check, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface EmailReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  results: any;
  isFirstDownload: boolean;
}

export default function EmailReportDialog({ isOpen, onClose, results, isFirstDownload }: EmailReportDialogProps) {
  const [email, setEmail] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  // Reset state when dialog opens/closes
  const handleClose = () => {
    setEmail("");
    setShowPayment(false);
    setIsProcessing(false);
    onClose();
  };

  const handleEmailSubmit = () => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address",
        variant: "destructive"
      });
      return;
    }

    if (isFirstDownload) {
      // First download is free
      handleSendReport();
    } else {
      // Subsequent downloads require payment
      setShowPayment(true);
    }
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing for proof of concept
    setTimeout(() => {
      setIsProcessing(false);
      handleSendReport();
      toast({
        title: "Payment Successful",
        description: "Your detailed report has been sent to your email",
      });
    }, 2000);
  };

  const handleSendReport = async () => {
    setIsProcessing(true);
    
    try {
      console.log("Sending email report with data:", { 
        email, 
        resultsSummary: {
          hasAssessment: !!results.assessment,
          hasRecommendations: !!results.recommendations,
          hasFullRecommendations: !!results.fullRecommendations,
          recommendationCount: results.recommendations?.length || 0,
          fullRecommendationCount: results.fullRecommendations?.length || 0
        }
      });
      
      const response = await apiRequest(
        "POST",
        "/api/send-report",
        {
          email,
          results: {
            ...results,
            // Ensure we have the full recommendations data for the email
            fullRecommendations: results.fullRecommendations || results.recommendations || []
          }
        }
      );

      console.log("Email API response:", response);

      toast({
        title: "Report Sent!",
        description: `Your detailed Nova Scotia affordability analysis has been sent to ${email}`,
      });
      
      setIsProcessing(false);
      handleClose();
    } catch (error) {
      console.error("Failed to send email:", error);
      
      // More detailed error handling
      let errorMessage = "Unknown error";
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'object' && error !== null) {
        errorMessage = JSON.stringify(error);
      }
      
      console.log("Email error details:", { errorMessage, error });
      
      if (errorMessage.includes("not configured") || errorMessage.includes("API key")) {
        toast({
          title: "Email Service Setup Required",
          description: "The email service needs to be configured. Please contact support or try again later.",
          variant: "destructive"
        });
      } else if (errorMessage.includes("403") || errorMessage.includes("Forbidden")) {
        toast({
          title: "Email Service Temporarily Unavailable",
          description: "The email service is being configured. Your assessment is saved and you can try downloading the report again later.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Email Failed",
          description: `Unable to send the report: ${errorMessage.substring(0, 100)}${errorMessage.length > 100 ? '...' : ''}`,
          variant: "destructive"
        });
      }
      
      setIsProcessing(false);
    }
  };

  if (showPayment) {
    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Premium Report Access
            </DialogTitle>
            <DialogDescription>
              Unlock detailed Nova Scotia market analysis for {results?.assessment?.destination || 'your selected region'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Star className="h-4 w-4 text-green-600" />
                  <span className="font-semibold text-green-800">Premium Report Includes:</span>
                </div>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• Detailed rent ranges by bedroom count</li>
                  <li>• Live grocery cost analysis</li>
                  <li>• Transportation options & costs</li>
                  <li>• School ratings & proximity</li>
                  <li>• Transit accessibility details</li>
                  <li>• Community amenities map</li>
                </ul>
              </CardContent>
            </Card>

            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">$9.99 CAD</div>
              <div className="text-sm text-gray-600">One-time payment per region</div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
              />
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={handlePayment} 
                disabled={isProcessing || !email}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </div>
                ) : (
                  "Purchase Report"
                )}
              </Button>
            </div>

            <div className="text-xs text-gray-500 text-center">
              ⚠️ Proof of Concept: This is a demo payment flow for testing purposes
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            {isFirstDownload ? "Get Your FREE Report" : "Get Detailed Report"}
          </DialogTitle>
          <DialogDescription>
            {isFirstDownload 
              ? "Enter your email to receive your complimentary Nova Scotia affordability analysis"
              : "Additional detailed reports require a small fee to support our real-time data collection"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isFirstDownload && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Check className="h-4 w-4 text-blue-600" />
                  <span className="font-semibold text-blue-800">Your FREE report includes:</span>
                </div>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Budget breakdown for {results?.assessment?.destination || 'your region'}</li>
                  <li>• Top neighborhood recommendations</li>
                  <li>• Affordability warnings & tips</li>
                  <li>• Real-time market insights</li>
                </ul>
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
            <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
            />
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleEmailSubmit} disabled={!email || isProcessing} className="flex-1">
              {isProcessing ? "Sending..." : (isFirstDownload ? "Send FREE Report" : "Continue")}
            </Button>
          </div>

          {!isFirstDownload && (
            <div className="text-xs text-gray-500 text-center">
              Subsequent reports: $9.99 CAD per region
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}