
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { DateRange } from "react-day-picker";

interface SalonFormActionsProps {
  isSubmitting: boolean;
  onSubmit: () => void;
  dateRange?: DateRange;
}

export function SalonFormActions({ 
  isSubmitting, 
  onSubmit,
  dateRange
}: SalonFormActionsProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const handleSubmit = () => {
    // Validate dateRange before form submission
    if (!dateRange?.from) {
      toast({
        title: "Date selection required",
        description: "Please select at least one date for availability.",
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
        disabled={isSubmitting}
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
