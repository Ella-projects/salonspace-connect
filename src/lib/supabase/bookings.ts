
import { supabase } from '@/integrations/supabase/client';
import { Booking } from './types';
import { format } from 'date-fns';

// Get bookings for the current user (hairdresser)
export async function getHairdresserBookings(): Promise<Booking[]> {
  try {
    const { data: currentUser } = await supabase.auth.getUser();
    if (!currentUser?.user) return [];

    // Direct table access using "as any" to bypass type-checking temporarily
    // This is necessary because the generated types don't know about our new bookings table yet
    const { data, error } = await (supabase as any)
      .from('bookings')
      .select('*, salon:salon_id(*)')
      .eq('hairdresser_id', currentUser.user.id)
      .order('booking_date', { ascending: true });

    if (error) {
      console.error('Error fetching bookings:', error);
      return [];
    }

    return data as unknown as Booking[];
  } catch (err) {
    console.error('Unexpected error fetching bookings:', err);
    return [];
  }
}

// Get bookings for a specific salon (salon owner)
export async function getSalonBookings(salonId: string): Promise<{ data: Booking[], error: any }> {
  try {
    // Direct table access using "as any" to bypass type-checking temporarily
    const { data, error } = await (supabase as any)
      .from('bookings')
      .select('*, hairdresser:hairdresser_id(full_name, email)')
      .eq('salon_id', salonId)
      .order('booking_date', { ascending: true });

    if (error) {
      console.error('Error fetching salon bookings:', error);
      return { data: [], error };
    }

    // Map the data to include the additional fields used in the UI
    const processedData = data.map((booking: any) => ({
      ...booking,
      client_name: booking.hairdresser?.full_name || 'Client', 
      client_email: booking.hairdresser?.email || '',
      client_phone: '',  // We don't have this in the data
      salon_name: '',    // Will be populated from salon details if needed
      start_date: booking.booking_date + (booking.booking_time ? `T${booking.booking_time}` : 'T00:00:00'),
      amount: booking.payment_amount
    }));

    return { data: processedData, error: null };
  } catch (err) {
    console.error('Unexpected error fetching salon bookings:', err);
    return { data: [], error: err };
  }
}

// Get salon owner details by salon ID
export async function getSalonOwnerDetails(salonId: string): Promise<{ email?: string; full_name?: string } | null> {
  try {
    console.log(`[getSalonOwnerDetails] Starting retrieval for salon ID: ${salonId}`);
    
    // Get the salon owner ID first
    const { data: salonData, error: salonError } = await supabase
      .from('salons')
      .select('owner_id')
      .eq('id', salonId)
      .single();
    
    if (salonError || !salonData) {
      console.error('[getSalonOwnerDetails] Error fetching salon owner ID:', salonError);
      console.log('[getSalonOwnerDetails] Salon data retrieved:', salonData);
      return null;
    }
    
    console.log('[getSalonOwnerDetails] Found salon with owner_id:', salonData.owner_id);
    
    // Get owner details directly from profiles table
    const { data: ownerData, error: ownerError } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', salonData.owner_id)
      .single();
    
    if (ownerError) {
      console.error('[getSalonOwnerDetails] Error fetching salon owner details:', ownerError);
      return null;
    }
    
    // Log the owner details for debugging
    console.log('[getSalonOwnerDetails] Retrieved salon owner details:', ownerData);
    
    if (!ownerData) {
      console.error('[getSalonOwnerDetails] No owner data found for ID:', salonData.owner_id);
      return null;
    }
    
    if (!ownerData.email) {
      console.warn('[getSalonOwnerDetails] Owner email is missing for ID:', salonData.owner_id);
    }
    
    return ownerData;
  } catch (err) {
    console.error('[getSalonOwnerDetails] Unexpected error:', err);
    return null;
  }
}

// Create a new booking with optional date range support
export async function createBooking(
  salonId: string,
  bookingDate: Date,
  bookingDateTo: Date | null,
  bookingTime: string | null,
  paymentAmount: number,
  reference: string
): Promise<{ success: boolean, booking?: Booking, error?: any }> {
  try {
    const { data: currentUser } = await supabase.auth.getUser();
    if (!currentUser?.user) {
      console.error('User not authenticated');
      return { success: false, error: 'User not authenticated' };
    }

    console.log('Creating booking with:', {
      salonId,
      hairdresserId: currentUser.user.id,
      bookingDate: format(bookingDate, 'yyyy-MM-dd'),
      bookingDateTo: bookingDateTo ? format(bookingDateTo, 'yyyy-MM-dd') : null,
      bookingTime,
      paymentAmount,
      reference
    });

    // Use the correct create_booking RPC function based on whether we have a date range
    let data, error;
    if (bookingDateTo) {
      // Call with date range
      ({ data, error } = await supabase.rpc('create_booking', {
        p_salon_id: salonId,
        p_hairdresser_id: currentUser.user.id,
        p_booking_date: format(bookingDate, 'yyyy-MM-dd'),
        p_booking_date_to: format(bookingDateTo, 'yyyy-MM-dd'),
        p_booking_time: bookingTime,
        p_payment_amount: paymentAmount,
        p_reference: reference
      }));
    } else {
      // Call without date range
      ({ data, error } = await supabase.rpc('create_booking', {
        p_salon_id: salonId,
        p_hairdresser_id: currentUser.user.id,
        p_booking_date: format(bookingDate, 'yyyy-MM-dd'),
        p_booking_time: bookingTime,
        p_payment_amount: paymentAmount,
        p_reference: reference
      }));
    }

    if (error) {
      console.error('Error creating booking via RPC:', error);
      return { success: false, error };
    }

    // The booking creation was successful
    // The create_conversation_on_booking trigger will automatically create a conversation
    return { success: true, booking: data[0] as unknown as Booking };
  } catch (err) {
    console.error('Unexpected error creating booking:', err);
    return { success: false, error: err };
  }
}

// Transfer payment to salon owner (this would be called from edge function in a real implementation)
export async function processSalonOwnerPayment(bookingId: string): Promise<boolean> {
  try {
    // This is a placeholder for the actual payment processing logic
    // In a real implementation, this would make a call to Stripe or another payment processor
    // to transfer the funds to the salon owner's account
    
    console.log(`Processing payment transfer for booking: ${bookingId}`);
    
    // In a real implementation, you would:
    // 1. Get the booking details
    // 2. Get the salon owner's payment details
    // 3. Transfer the funds minus any platform fees
    // 4. Update the booking payment status
    
    return true;
  } catch (err) {
    console.error('Error processing payment to salon owner:', err);
    return false;
  }
}

// Days a salon cannot take another booking on, as yyyy-MM-dd
export async function getFullDays(salonId: string, from: string, to: string): Promise<string[]> {
  const { data, error } = await (supabase as any).rpc('full_days', {
    p_salon_id: salonId,
    p_from: from,
    p_to: to,
  });
  if (error) {
    // The server still refuses full days, so the form works without the greying
    console.error('Error fetching full days:', error);
    return [];
  }
  return data as string[];
}

// Hours of one day with no chair left (0 to 23)
export async function getTakenHours(salonId: string, day: string): Promise<number[]> {
  const { data, error } = await (supabase as any).rpc('taken_hours', { p_salon_id: salonId, p_day: day });
  if (error) {
    // The server still refuses taken hours, so the form works without the greying
    console.error('Error fetching taken hours:', error);
    return [];
  }
  return data as number[];
}
