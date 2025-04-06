
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface SalonFormActionsProps {
  isSubmitting: boolean;
  onSubmit: () => void;
}

export function SalonFormActions({ isSubmitting, onSubmit }: SalonFormActionsProps) {
  const navigate = useNavigate();
  
  return (
    <div className="flex flex-col sm:flex-row gap-3 justify-end">
      <Button type="button" variant="outline" onClick={() => navigate("/")}>
        Cancel
      </Button>
      <Button 
        type="button"
        onClick={onSubmit}
        className="sm:min-w-[120px]"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Submitting..." : "Submit Listing"}
      </Button>
    </div>
  );
}
