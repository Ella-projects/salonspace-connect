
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
      return { success: false, error: 'User not authenticated' };
    }

    const formattedDate = bookingDate.toISOString().split('T')[0];

    // Direct table access using "as any" to bypass type-checking temporarily
    const { data, error } = await (supabase as any)
      .from('bookings')
      .insert({
        salon_id: salonId,
        hairdresser_id: currentUser.user.id,
        booking_date: formattedDate,
        booking_time: bookingTime,
        payment_amount: paymentAmount,
        reference: reference
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating booking:', error);
      return { success: false, error };
    }

    return { success: true, booking: data as unknown as Booking };
  } catch (err) {
    console.error('Unexpected error creating booking:', err);
    return { success: false, error: err };
  }
}
