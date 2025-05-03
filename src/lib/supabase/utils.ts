
import { supabase } from "@/integrations/supabase/client";
import { SalonPaymentDetails } from "./types";
import { DateRange } from 'react-day-picker';

// Function to convert date range for storage
export function convertDateRangeForStorage(dateRange: DateRange | undefined): { from: string | null, to: string | null } {
  if (!dateRange || !dateRange.from || !dateRange.to) {
    return { from: null, to: null };
  }

  const fromDate = dateRange.from.toISOString();
  const toDate = dateRange.to.toISOString();

  return { from: fromDate, to: toDate };
}

// Function to get a salon owner's payment details
export async function getSalonOwnerPaymentDetails(salonId: string): Promise<SalonPaymentDetails | null> {
  try {
    console.log(`Fetching payment details for salon ID: ${salonId}`);
    
    // First get the salon owner's ID from the salon
    const { data: salon, error: salonError } = await supabase
      .from("salons")
      .select("owner_id")
      .eq("id", salonId)
      .single();

    if (salonError || !salon) {
      console.error("Error getting salon:", salonError);
      return null;
    }
    
    console.log(`Found salon owner ID: ${salon.owner_id}`);

    // Now get the payment details for the salon owner
    const { data: paymentDetails, error: paymentError } = await supabase
      .from("salon_payment_details")
      .select("*")
      .eq("user_id", salon.owner_id)
      .maybeSingle();

    if (paymentError) {
      console.error("Error getting payment details:", paymentError);
      return null;
    }
    
    if (!paymentDetails) {
      console.log(`No payment details found for salon owner ${salon.owner_id}`);
      // Create a basic payment details record to avoid null issues
      return {
        id: null,
        user_id: salon.owner_id,
        stripe_account_id: null,
        stripe_account_status: 'not_connected',
        account_name: null,
        account_number: null,
        routing_number: null,
        bank_name: null,
        created_at: null,
        updated_at: null
      };
    }
    
    console.log(`Payment details found:`, {
      hasStripeAccount: !!paymentDetails.stripe_account_id,
      accountStatus: paymentDetails.stripe_account_status
    });

    return paymentDetails;
  } catch (err) {
    console.error("Error retrieving salon owner payment details:", err);
    return null;
  }
}
