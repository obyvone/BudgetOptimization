import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Check } from "lucide-react";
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
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  // Reset state when dialog opens/closes
  const handleClose = () => {
    setEmail("");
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

    if (!isFirstDownload) {
      toast({
        title: "Additional emailed reports unavailable",
        description: "Payment and additional emailed reports are not available at this time.",
        variant: "destructive"
      });
      return;
    }

    handleSendReport();
  };

  const handleSendReport = async () => {
    setIsProcessing(true);
    
    try {
      await apiRequest(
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

      toast({
        title: "Report Sent!",
        description: "Your detailed Nova Scotia affordability analysis has been sent.",
      });
      
      setIsProcessing(false);
      handleClose();
    } catch (error) {
      let errorMessage = "Unknown error";
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'object' && error !== null) {
        errorMessage = JSON.stringify(error);
      }
      
      if (errorMessage.includes("unavailable") || errorMessage.includes("503")) {
        toast({
          title: "Email unavailable",
          description: "Email is currently unavailable. Your results remain available on this page.",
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
              : "Additional emailed reports are not available at this time"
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
                  <li>• Available market information and planning estimates</li>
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
              Additional emailed reports are currently unavailable.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
