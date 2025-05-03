
import { supabase } from '@/integrations/supabase/client';
import { Salon, SalonPhoto } from './types';
import { DateRange } from 'react-day-picker';
import { convertDateRangeForStorage } from './utils';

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
      // Handle availability dates
      availability_date_from: salonData.availability_date_from,
      availability_date_to: salonData.availability_date_to,
    };
    
    // Log what we're sending to the database
    console.log('Creating salon with data:', salonWithOwner);
    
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

    // Process the data to properly map salon_photos to photos
    if (data && data.length > 0) {
      data.forEach((salon: any) => {
        if (salon.salon_photos && Array.isArray(salon.salon_photos)) {
          salon.photos = salon.salon_photos;
          delete salon.salon_photos; // Remove the original property
        } else {
          salon.photos = [];
        }
      });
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
    console.log("getAllSalons: Fetching all salons with photos");
    
    const { data, error } = await (supabase as any)
      .from('salons')
      .select('*, salon_photos(*)')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching all salons:', error);
      return { data: null, error };
    }
    
    // Additional logging to debug photo issues
    console.log(`getAllSalons: Retrieved ${data.length} salons`);
    let photosCount = 0;
    let salonsWithPhotos = 0;
    
    if (data && data.length > 0) {
      // Process the data to structure photos correctly
      data.forEach((salon: any) => {
        if (salon.salon_photos && Array.isArray(salon.salon_photos) && salon.salon_photos.length > 0) {
          salon.photos = salon.salon_photos;
          salonsWithPhotos++;
          photosCount += salon.salon_photos.length;
          
          // Log each salon's photos for debugging
          console.log(`Salon "${salon.name}" (ID: ${salon.id}) has ${salon.salon_photos.length} photos:`, 
            salon.salon_photos.map((p: any) => ({ id: p.id, url: p.url?.substring(0, 30) + '...' }))
          );
          
          // Remove the original salon_photos property
          delete salon.salon_photos;
        } else {
          salon.photos = [];
          console.log(`Salon "${salon.name}" (ID: ${salon.id}) has no photos`);
        }
      });
    }
    
    console.log(`getAllSalons: Summary - ${salonsWithPhotos} out of ${data.length} salons have photos. Total photos: ${photosCount}`);
    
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
    
    // Process salon photos if data exists
    if (data) {
      if (data.salon_photos && Array.isArray(data.salon_photos)) {
        data.photos = data.salon_photos;
        delete data.salon_photos;
      } else {
        data.photos = [];
      }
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
    // Log what we're updating
    console.log(`Updating salon ${salonId} with data:`, updates);

    const { data, error } = await (supabase as any)
      .from('salons')
      .update(updates)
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
