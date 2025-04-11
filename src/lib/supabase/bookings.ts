
import { supabase } from '@/integrations/supabase/client';
import { UserProfile, Booking } from './types';

// Function to get salon owner details by salon ID
export async function getSalonOwnerDetails(salonId: string): Promise<UserProfile | null> {
  try {
    console.log(`[getSalonOwnerDetails] Fetching owner details for salon: ${salonId}`);
    
    // First, get the salon to find the owner_id
    const { data: salon, error: salonError } = await supabase
      .from('salons')
      .select('owner_id, name')
      .eq('id', salonId)
      .single();
    
    if (salonError) {
      console.error('[getSalonOwnerDetails] Error fetching salon:', salonError);
      return null;
    }
    
    if (!salon) {
      console.error(`[getSalonOwnerDetails] No salon found with ID: ${salonId}`);
      return null;
    }
    
    console.log(`[getSalonOwnerDetails] Found salon with owner ID: ${salon.owner_id}`);
    
    // Then, get the owner's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .eq('id', salon.owner_id)
      .single();
    
    if (profileError) {
      console.error('[getSalonOwnerDetails] Error fetching salon owner details:', profileError);
      return null;
    }
    
    if (!profile) {
      console.error(`[getSalonOwnerDetails] No profile found for owner ID: ${salon.owner_id}`);
      return null;
    }
    
    return {
      ...profile,
      role: 'salon_owner' // Assuming the owner's role is 'salon_owner'
    } as UserProfile;
  } catch (err) {
    console.error('[getSalonOwnerDetails] Error fetching salon owner details:', err);
    return null;
  }
}

// Function to get salon owner payment details
export async function getSalonOwnerPaymentDetails(salonId: string) {
  try {
    // First, get the salon to find the owner_id
    const { data: salon, error: salonError } = await supabase
      .from('salons')
      .select('owner_id')
      .eq('id', salonId)
      .single();
    
    if (salonError || !salon) {
      console.error('Error fetching salon:', salonError);
      return null;
    }
    
    // Then, get the owner's payment details
    const { data: paymentDetails, error: paymentError } = await supabase
      .from('salon_payment_details')
      .select('*')
      .eq('user_id', salon.owner_id)
      .single();
    
    if (paymentError) {
      console.error('Error fetching salon owner payment details:', paymentError);
      return null;
    }
    
    return paymentDetails;
  } catch (err) {
    console.error('Error fetching salon owner payment details:', err);
    return null;
  }
}

// Function to create a booking
export async function createBooking(
  salonId: string,
  bookingDate: Date,
  bookingTime: Date | null,
  paymentAmount: number,
  reference: string
) {
  try {
    console.log(`[createBooking] Creating booking with reference: ${reference}`);
    
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.error('[createBooking] Session error:', sessionError);
      return { success: false, error: "User not authenticated", booking: null };
    }
    
    if (!sessionData.session) {
      console.error('[createBooking] No active session found');
      return { success: false, error: "User not authenticated", booking: null };
    }
    
    // Format booking time if provided
    const formattedTime = bookingTime 
      ? new Date(bookingTime).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
      : null;
    
    console.log("[createBooking] Creating booking with params:", {
      salonId,
      hairdresserId: sessionData.session.user.id,
      bookingDate: bookingDate.toISOString().split('T')[0],
      bookingTime: formattedTime,
      paymentAmount,
      reference
    });
    
    // Create booking using RPC function
    const { data, error } = await supabase
      .rpc('create_booking', {
        p_salon_id: salonId,
        p_hairdresser_id: sessionData.session.user.id,
        p_booking_date: bookingDate.toISOString().split('T')[0],
        p_booking_time: formattedTime,
        p_payment_amount: paymentAmount,
        p_reference: reference
      });
    
    if (error) {
      console.error("[createBooking] Error creating booking:", error);
      return { success: false, error: error.message, booking: null };
    }
    
    if (!data || data.length === 0) {
      console.error("[createBooking] No booking data returned");
      return { success: false, error: "No booking data returned", booking: null };
    }
    
    console.log("[createBooking] Booking created successfully:", data[0]);
    return { success: true, error: null, booking: data[0] };
  } catch (err: any) {
    console.error("[createBooking] Unexpected error creating booking:", err);
    return { success: false, error: err.message || "Unknown error", booking: null };
  }
}

// Implementation of getHairdresserBookings function
export async function getHairdresserBookings(): Promise<Booking[]> {
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.error("[getHairdresserBookings] Session error:", sessionError);
      return [];
    }
    
    if (!sessionData.session) {
      console.error("[getHairdresserBookings] No active session found");
      return [];
    }

    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        salon:salons (
          id,
          name,
          city,
          address
        )
      `)
      .eq('hairdresser_id', sessionData.session.user.id)
      .order('booking_date', { ascending: true });
    
    if (error) {
      console.error("[getHairdresserBookings] Error fetching bookings:", error);
      return [];
    }
    
    return data as unknown as Booking[];
  } catch (err) {
    console.error("[getHairdresserBookings] Unexpected error:", err);
    return [];
  }
}

// Implementation of getSalonBookings function
export async function getSalonBookings(salonId: string): Promise<Booking[]> {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        hairdresser:profiles (
          full_name,
          email
        )
      `)
      .eq('salon_id', salonId)
      .order('booking_date', { ascending: true });
    
    if (error) {
      console.error("[getSalonBookings] Error fetching bookings:", error);
      return [];
    }
    
    return data as unknown as Booking[];
  } catch (err) {
    console.error("[getSalonBookings] Unexpected error:", err);
    return [];
  }
}
