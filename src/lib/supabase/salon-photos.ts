
import { supabase } from '@/integrations/supabase/client';
import { SalonPhoto } from './types';

// Add a photo to a salon
export async function addSalonPhoto(salonId: string, photoUrl: string): Promise<{ data: SalonPhoto | null, error: any }> {
  try {
    // Use a type assertion to work with the salon_photos table
    const { data, error } = await (supabase as any)
      .from('salon_photos')
      .insert([{ salon_id: salonId, url: photoUrl }])
      .select('*')
      .single();
    
    if (error) {
      console.error('Error adding salon photo:', error);
      return { data: null, error };
    }
    
    return { data: data as SalonPhoto, error: null };
  } catch (err) {
    console.error('Unexpected error adding salon photo:', err);
    return { data: null, error: err };
  }
}

// Delete a salon photo
export async function deleteSalonPhoto(photoId: string): Promise<{ error: any }> {
  try {
    // Use a type assertion to work with the salon_photos table
    const { error } = await (supabase as any)
      .from('salon_photos')
      .delete()
      .eq('id', photoId);
    
    if (error) {
      console.error(`Error deleting salon photo with ID ${photoId}:`, error);
      return { error };
    }
    
    return { error: null };
  } catch (err) {
    console.error(`Unexpected error deleting salon photo with ID ${photoId}:`, err);
    return { error: err };
  }
}
