import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatRegionName } from "@/lib/regions";

interface EmailReportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  results: any;
}

export default function EmailReportDialog({ isOpen, onClose, results }: EmailReportDialogProps) {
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
            Email Detailed Report
          </DialogTitle>
          <DialogDescription>
            Enter your email to receive your Nova Scotia affordability analysis.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Card className="border-slate-200 bg-slate-50 shadow-none">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Check className="h-4 w-4 text-blue-600" />
                  <span className="font-semibold text-slate-800">Your report includes</span>
                </div>
                <ul className="space-y-1 text-sm text-slate-600">
                  <li>• Budget breakdown for {formatRegionName(results?.assessment?.destination)}</li>
                  <li>• Top neighbourhood recommendations</li>
                  <li>• Affordability warnings & tips</li>
                  <li>• Available market information and planning estimates</li>
                </ul>
              </CardContent>
            </Card>

          <div className="space-y-3">
            <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="min-h-11"
            />
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="min-h-11 flex-1">
              Cancel
            </Button>
            <Button onClick={handleEmailSubmit} disabled={!email || isProcessing} className="min-h-11 flex-1">
              {isProcessing ? "Sending..." : "Send Report"}
            </Button>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}
