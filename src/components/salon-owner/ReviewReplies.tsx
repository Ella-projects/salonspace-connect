import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import RatingStars from "@/components/RatingStars";
import { useToast } from "@/hooks/use-toast";
import { SalonReview, getSalonReviews, replyToReview } from "@/lib/supabase";
import { format } from "date-fns";

function ReviewRow({ review, onSaved }: { review: SalonReview; onSaved: () => void }) {
  const [reply, setReply] = useState(review.owner_reply ?? "");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const save = async (text: string) => {
    setBusy(true);
    try {
      await replyToReview(review.id, text);
      if (!text.trim()) setReply("");
      onSaved();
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
    <li className="space-y-2 text-sm">
      <div className="flex items-center gap-2">
        <RatingStars value={review.rating} />
        <span className="text-muted-foreground">
          {review.reviewer}, {format(new Date(review.created_at), "MMM yyyy")}
        </span>
      </div>
      {review.comment && <p className="whitespace-pre-line text-muted-foreground">{review.comment}</p>}
      <Textarea
        value={reply}
        onChange={(event) => setReply(event.target.value)}
        maxLength={1000}
        placeholder="Reply to this review"
        className="min-h-[70px]"
      />
      <div className="flex gap-2">
        <Button type="button" size="sm" disabled={busy || !reply.trim() || reply.trim() === review.owner_reply} onClick={() => save(reply)}>
          {review.owner_reply ? "Update reply" : "Post reply"}
        </Button>
        {review.owner_reply && (
          <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => save("")}>
            Remove reply
          </Button>
        )}
      </div>
    </li>
  );
}

// Replies are public, shown under the review on the salon's page
export default function ReviewReplies({ salonId }: { salonId: string }) {
  const [reviews, setReviews] = useState<SalonReview[] | null>(null);
  const load = () => getSalonReviews(salonId).then(setReviews);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [salonId]);

  if (!reviews || reviews.length === 0) return null;

  return (
    <div>
      <p className="text-sm font-medium mb-1">Reviews</p>
      <p className="mb-3 text-xs text-muted-foreground">Your replies are shown publicly under each review</p>
      <ul className="space-y-5">
        {reviews.map((review) => (
          <ReviewRow key={`${review.id}-${review.owner_reply_at}`} review={review} onSaved={load} />
        ))}
      </ul>
    </div>
  );
}
