
import { supabase } from "@/integrations/supabase/client";
import { SalonPaymentDetails } from "./types";
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';

// Function to convert date range for storage
export function convertDateRangeForStorage(dateRange: DateRange | undefined): { from: string | null, to: string | null } {
  if (!dateRange || !dateRange.from || !dateRange.to) {
    return { from: null, to: null };
  }

  const fromDate = format(dateRange.from, 'yyyy-MM-dd');
  const toDate = format(dateRange.to, 'yyyy-MM-dd');

  return { from: fromDate, to: toDate };
}

// Function to get a salon owner's Stripe account ID - that's all we need for direct charges
export async function getSalonOwnerPaymentDetails(salonId: string): Promise<SalonPaymentDetails | null> {
  try {
    console.log(`[Payment Flow] 🔍 Fetching payment details for salon ID: ${salonId}`);
    
    // First get the salon owner's ID from the salon
    const { data: salon, error: salonError } = await supabase
      .from("salons")
      .select("owner_id, name")
      .eq("id", salonId)
      .single();

    if (salonError || !salon) {
      console.error("[Payment Flow] ❌ Error getting salon:", salonError?.message || "Not found");
      return null;
    }
    
    console.log(`[Payment Flow] ✅ Found salon "${salon.name}" owned by user ID: ${salon.owner_id}`);

    // Now get only the stripe account ID for the salon owner
    // Explicitly log the query we're about to run to help debug
    console.log(`[Payment Flow] 🔍 Looking up payment details for user ID: ${salon.owner_id}`);
    
    const { data: paymentDetails, error: paymentError } = await supabase
      .from("salon_payment_details")
      .select("stripe_account_id, stripe_account_status")
      .eq("user_id", salon.owner_id)
      .maybeSingle();

    if (paymentError) {
      console.error("[Payment Flow] ❌ Error getting payment details:", paymentError.message);
      return null;
    }
    
    // Log the raw response to help debug
    console.log(`[Payment Flow] 📋 Raw payment details response:`, paymentDetails);
    
    if (paymentDetails?.stripe_account_id) {
      console.log(`[Payment Flow] ✅ Found Stripe account ID: ${paymentDetails.stripe_account_id.substring(0, 8)}... (Status: ${paymentDetails.stripe_account_status || 'unknown'})`);
      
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
    
    console.log(`[Payment Flow] ⚠️ No Stripe account ID found for salon owner (user ID: ${salon.owner_id})`);
    return null;
  } catch (err) {
    console.error("[Payment Flow] ❌ Error retrieving salon owner payment details:", err);
    return null;
  }
}
