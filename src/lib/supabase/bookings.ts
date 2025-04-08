
import { supabase } from '@/integrations/supabase/client';
import { Booking } from './types';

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
export async function getSalonBookings(salonId: string): Promise<Booking[]> {
  try {
    // Direct table access using "as any" to bypass type-checking temporarily
    const { data, error } = await (supabase as any)
      .from('bookings')
      .select('*, hairdresser:hairdresser_id(full_name, email)')
      .eq('salon_id', salonId)
      .order('booking_date', { ascending: true });

    if (error) {
      console.error('Error fetching salon bookings:', error);
      return [];
    }

    return data as unknown as Booking[];
  } catch (err) {
    console.error('Unexpected error fetching salon bookings:', err);
    return [];
  }
}

// Get salon owner details by salon ID
export async function getSalonOwnerDetails(salonId: string): Promise<{ email?: string; full_name?: string } | null> {
  try {
    // Get the salon owner ID first
    const { data: salonData, error: salonError } = await supabase
      .from('salons')
      .select('owner_id')
      .eq('id', salonId)
      .single();
    
    if (salonError || !salonData) {
      console.error('Error fetching salon owner ID:', salonError);
      return null;
    }
    
    // Get owner details directly from profiles table
    const { data: ownerData, error: ownerError } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', salonData.owner_id)
      .single();
    
    if (ownerError) {
      console.error('Error fetching salon owner details:', ownerError);
      return null;
    }
    
    // Log the owner details for debugging
    console.log('Found salon owner details:', ownerData);
    
    return ownerData || null;
  } catch (err) {
    console.error('Unexpected error fetching salon owner details:', err);
    return null;
  }
}

// Create a new booking
export async function createBooking(
  salonId: string,
  bookingDate: Date,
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
      bookingDate: bookingDate.toISOString().split('T')[0],
      bookingTime,
      paymentAmount,
      reference
    });

    // Call the create_booking RPC function
    const { data, error } = await supabase.rpc('create_booking', {
      p_salon_id: salonId,
      p_hairdresser_id: currentUser.user.id,
      p_booking_date: bookingDate.toISOString().split('T')[0],
      p_booking_time: bookingTime,
      p_payment_amount: paymentAmount,
      p_reference: reference
    });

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
