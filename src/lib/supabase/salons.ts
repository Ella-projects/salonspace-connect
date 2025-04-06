
import { supabase } from '@/integrations/supabase/client';
import { Salon, SalonPhoto } from './types';
import { DateRange } from 'react-day-picker';
import { formatDateForStorage } from './utils';

// Create a new salon
export async function createSalon(salonData: Omit<Salon, 'id' | 'owner_id' | 'created_at' | 'updated_at'>): Promise<{ data: Salon | null, error: any }> {
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    
    if (userError || !userData.user) {
      console.error('Error getting user:', userError);
      return { data: null, error: userError || new Error('No authenticated user') };
    }
    
    const salonWithOwner = {
      ...salonData,
      owner_id: userData.user.id,
      // If availability dates are not provided, set them to null
      availability_date_from: salonData.availability_date_from || null,
      availability_date_to: salonData.availability_date_to || null,
    };
    
    const { data, error } = await (supabase as any)
      .from('salons')
      .insert([salonWithOwner])
      .select('*')
      .single();
    
    if (error) {
      console.error('Error creating salon:', error);
      return { data: null, error };
    }
    
    return { data: data as Salon, error: null };
  } catch (err) {
    console.error('Unexpected error creating salon:', err);
    return { data: null, error: err };
  }
}

// Get salons for the current user
export async function getUserSalons(): Promise<{ data: Salon[] | null, error: any }> {
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    
    if (userError || !userData.user) {
      console.error('Error getting user:', userError);
      return { data: null, error: userError || new Error('No authenticated user') };
    }
    
    const { data, error } = await (supabase as any)
      .from('salons')
      .select('*, salon_photos(*)')
      .eq('owner_id', userData.user.id)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching user salons:', error);
      return { data: null, error };
    }
    
    return { data: data as Salon[], error: null };
  } catch (err) {
    console.error('Unexpected error fetching user salons:', err);
    return { data: null, error: err };
  }
}

// Get all salons (for search page)
export async function getAllSalons(): Promise<{ data: Salon[] | null, error: any }> {
  try {
    const { data, error } = await (supabase as any)
      .from('salons')
      .select('*, salon_photos(*)')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching all salons:', error);
      return { data: null, error };
    }
    
    return { data: data as Salon[], error: null };
  } catch (err) {
    console.error('Unexpected error fetching all salons:', err);
    return { data: null, error: err };
  }
}

// Get a specific salon by ID
export async function getSalonById(salonId: string): Promise<{ data: Salon | null, error: any }> {
  try {
    const { data, error } = await (supabase as any)
      .from('salons')
      .select('*, salon_photos(*)')
      .eq('id', salonId)
      .maybeSingle();
    
    if (error) {
      console.error(`Error fetching salon with ID ${salonId}:`, error);
      return { data: null, error };
    }
    
    return { data: data as Salon, error: null };
  } catch (err) {
    console.error(`Unexpected error fetching salon with ID ${salonId}:`, err);
    return { data: null, error: err };
  }
}

// Update an existing salon
export async function updateSalon(salonId: string, updates: Partial<Salon>): Promise<{ data: Salon | null, error: any }> {
  try {
    // Handle optional availability dates
    const updatedData = {
      ...updates,
      // Only include these fields if they exist
      availability_date_from: updates.availability_date_from || null,
      availability_date_to: updates.availability_date_to || null,
    };

    const { data, error } = await (supabase as any)
      .from('salons')
      .update(updatedData)
      .eq('id', salonId)
      .select('*')
      .maybeSingle();
    
    if (error) {
      console.error(`Error updating salon with ID ${salonId}:`, error);
      return { data: null, error };
    }
    
    return { data: data as Salon, error: null };
  } catch (err) {
    console.error(`Unexpected error updating salon with ID ${salonId}:`, err);
    return { data: null, error: err };
  }
}

// Delete a salon
export async function deleteSalon(salonId: string): Promise<{ error: any }> {
  try {
    const { error } = await (supabase as any)
      .from('salons')
      .delete()
      .eq('id', salonId);
    
    if (error) {
      console.error(`Error deleting salon with ID ${salonId}:`, error);
      return { error };
    }
    
    return { error: null };
  } catch (err) {
    console.error(`Unexpected error deleting salon with ID ${salonId}:`, err);
    return { error: err };
  }
}

// Convert DateRange to storage format and handle optional availability
export function convertDateRangeForStorage(dateRange: DateRange | undefined): { from: string | null, to: string | null } {
  // If no date range is provided, return null values
  if (!dateRange || !dateRange.from) {
    return { from: null, to: null };
  }
  
  // Format dates or use null for undefined dates
  const from = dateRange.from ? formatDateForStorage(dateRange.from) : null;
  const to = dateRange.to ? formatDateForStorage(dateRange.to) : from; // Use from date as to date if to is not provided
  
  return { from, to };
}
