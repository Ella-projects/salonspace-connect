import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

// Read-only when onChange is missing
export default function RatingStars({
  value,
  onChange,
  size = "h-4 w-4",
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: string;
}) {
  return (
    <div className="flex" role={onChange ? "radiogroup" : "img"} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        const icon = <Star className={cn(size, filled ? "fill-current text-foreground" : "text-muted-foreground/40")} />;
        return onChange ? (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            onClick={() => onChange(star)}
            className="p-0.5"
          >
            {icon}
          </button>
        ) : (
          <span key={star}>{icon}</span>
        );
      })}
    </div>
  );
}
