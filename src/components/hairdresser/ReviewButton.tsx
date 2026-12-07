import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import RatingStars from "@/components/RatingStars";
import { useToast } from "@/hooks/use-toast";
import { createReview } from "@/lib/supabase";

export default function ReviewButton({
  bookingId,
  salonId,
  salonName,
  hairdresserId,
  onReviewed,
}: {
  bookingId: string;
  salonId: string;
  salonName: string;
  hairdresserId: string;
  onReviewed: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const submit = async () => {
    setBusy(true);
    try {
      await createReview({ bookingId, salonId, hairdresserId, rating, comment });
      toast({ title: "Thanks for your review" });
      setOpen(false);
      onReviewed();
    } catch (error) {
      toast({
        title: "Could not save",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        Leave a review
      </Button>
      <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Review {salonName}</DialogTitle>
            <DialogDescription>Your first name and review will be shown on the salon's page</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <RatingStars value={rating} onChange={setRating} size="h-7 w-7" />
            <Textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={1000}
              placeholder="How was the space? (optional)"
              className="min-h-[100px]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={busy || rating === 0}>
              {busy ? "Saving..." : "Post review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
