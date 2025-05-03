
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

// Function to get a salon owner's payment details - simplified to only check for Stripe account ID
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

    // Now get only the stripe account ID for the salon owner
    const { data: paymentDetails, error: paymentError } = await supabase
      .from("salon_payment_details")
      .select("stripe_account_id, stripe_account_status")
      .eq("user_id", salon.owner_id)
      .maybeSingle();

    if (paymentError) {
      console.error("Error getting payment details:", paymentError);
      return null;
    }
    
    if (paymentDetails?.stripe_account_id) {
      console.log(`Found Stripe account ID: ${paymentDetails.stripe_account_id}`);
      
      // Return only the essential Stripe details
      return {
        stripe_account_id: paymentDetails.stripe_account_id,
        stripe_account_status: paymentDetails.stripe_account_status || 'unknown',
        user_id: salon.owner_id,
        // The following fields are not needed for direct charges but are included to satisfy the type
        id: null,
        account_name: null,
        account_number: null,
        routing_number: null,
        bank_name: null,
        created_at: null,
        updated_at: null
      };
    }
    
    console.log("No Stripe account ID found for salon owner");
    return null;
  } catch (err) {
    console.error("Error retrieving salon owner payment details:", err);
    return null;
  }
}
