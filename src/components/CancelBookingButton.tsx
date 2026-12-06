import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cancelBooking } from "@/lib/stripe";
import { Booking } from "@/lib/supabase";
import { format } from "date-fns";

const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

// Bookings made before the payment ID was saved cannot be refunded here
export const canCancel = (booking: Booking) =>
  booking.status === "confirmed" &&
  !!booking.payment_intent_id &&
  booking.booking_date > format(new Date(), "yyyy-MM-dd");

export default function CancelBookingButton({
  bookingId,
  as,
  onCancelled,
}: {
  bookingId: string;
  as: "hairdresser" | "salon";
  onCancelled: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [refund, setRefund] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const fail = (error: unknown) => {
    toast({
      title: "Could not cancel",
      description: error instanceof Error ? error.message : "Please try again",
      variant: "destructive",
    });
    setOpen(false);
  };

  // The server works out the refund, so what is shown is what will happen
  const start = async () => {
    setRefund(null);
    setOpen(true);
    try {
      const { refundAmount } = await cancelBooking(bookingId, { confirm: false });
      setRefund(refundAmount);
    } catch (error) {
      fail(error);
    }
  };

  const confirm = async () => {
    setBusy(true);
    try {
      const result = await cancelBooking(bookingId, { confirm: true, expectedRefund: refund! });
      toast({ title: "Booking cancelled", description: `${pounds(result.refundAmount)} refunded` });
      setOpen(false);
      onCancelled();
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={start}>
        Cancel booking
      </Button>
      <AlertDialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {refund === null
                ? "Checking the refund..."
                : `${as === "salon" ? "The hairdresser" : "You"} will be refunded ${pounds(refund)}. This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep booking</AlertDialogCancel>
            <Button variant="destructive" disabled={busy || refund === null} onClick={confirm}>
              {busy ? "Cancelling..." : "Cancel booking"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
