import { supabase } from '@/integrations/supabase/client';

export interface SalonReview {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer: string;
  owner_reply: string | null;
  owner_reply_at: string | null;
}

export interface SalonRating {
  average: number;
  count: number;
}

export async function getSalonReviews(salonId: string): Promise<SalonReview[]> {
  const { data, error } = await (supabase as any).rpc('salon_reviews', { p_salon_id: salonId });
  if (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
  return data;
}

// Average and count for every salon that has a review
export async function getSalonRatings(): Promise<Record<string, SalonRating>> {
  const { data, error } = await (supabase as any).rpc('salon_ratings');
  if (error) {
    console.error('Error fetching ratings:', error);
    return {};
  }
  return Object.fromEntries(
    data.map((row: any) => [row.salon_id, { average: Number(row.average), count: Number(row.review_count) }])
  );
}

// Which of the signed-in hairdresser's bookings already have a review
export async function getReviewedBookingIds(): Promise<string[]> {
  const { data, error } = await (supabase as any).from('reviews').select('booking_id');
  if (error) {
    console.error('Error fetching your reviews:', error);
    return [];
  }
  return data.map((row: any) => row.booking_id);
}

export async function createReview(input: {
  bookingId: string;
  salonId: string;
  hairdresserId: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const { error } = await (supabase as any).from('reviews').insert({
    booking_id: input.bookingId,
    salon_id: input.salonId,
    hairdresser_id: input.hairdresserId,
    rating: input.rating,
    comment: input.comment.trim() || null,
  });
  if (error) {
    throw new Error(
      error.code === '23505'
        ? 'You have already reviewed this booking'
        : 'The review could not be saved. It can only be left after your last booked day.'
    );
  }
}

// Salon owners only: save, change or (with empty text) remove the reply to a review of their salon
export async function replyToReview(reviewId: string, reply: string): Promise<void> {
  const { error } = await (supabase as any)
    .from('reviews')
    .update({ owner_reply: reply })
    .eq('id', reviewId);
  if (error) throw new Error('The reply could not be saved');
}
