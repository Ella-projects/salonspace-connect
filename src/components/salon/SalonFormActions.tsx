
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { DateRange } from "react-day-picker";
import { SalonFormValues } from "@/components/salon/SalonForm";

interface SalonFormActionsProps {
  isSubmitting: boolean;
  onSubmit: () => void;
  dateRange?: DateRange;
  formValues?: SalonFormValues;
  isDisabled?: boolean;
}

export function SalonFormActions({ 
  isSubmitting, 
  onSubmit,
  dateRange,
  formValues,
  isDisabled = false
}: SalonFormActionsProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const handleSubmit = () => {
    // Check if form is disabled (no Stripe)
    if (isDisabled) {
      toast({
        title: "Stripe connection required",
        description: "Please connect your Stripe account before listing your salon.",
        variant: "destructive",
      });
      return;
    }
    
    // Only validate dateRange if hasAvailability is true
    if (formValues?.hasAvailability && (!dateRange?.from)) {
      toast({
        title: "Date selection required",
        description: "Please select at least a start date for availability.",
        variant: "destructive",
      });
      return;
    }
    
    onSubmit();
  };
  
  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-end">
      <Button 
        type="button" 
        variant="outline" 
        onClick={() => navigate("/")}
        disabled={isSubmitting}
      >
        Cancel
      </Button>
      <Button 
        type="button"
        onClick={handleSubmit}
        className="sm:min-w-[120px]"
        disabled={isSubmitting || isDisabled}
      >
        {isSubmitting ? (
          <>
            <span className="animate-pulse mr-2">⬤</span>
            Submitting...
          </>
        ) : "Submit Listing"}
      </Button>
    </div>
  );
}
