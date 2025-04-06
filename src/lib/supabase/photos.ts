
import { supabase } from '@/integrations/supabase/client';
import { SalonPhoto } from './types';

// Upload salon photo to Supabase Storage
export async function uploadSalonPhoto(salonId: string, file: File, onProgress?: (progress: number) => void): Promise<string | null> {
  try {
    console.log(`Starting salon photo upload for salon: ${salonId}, file: ${file.name}`);
    
    const fileExt = file.name.split('.').pop();
    const timestamp = new Date().getTime();
    const filePath = `${salonId}/${timestamp}.${fileExt}`;
    
    console.log(`Uploading to path: ${filePath} in bucket: salon-photos`);
    
    // Set up upload options
    const options = { upsert: true };
    
    // Track upload progress through events
    if (onProgress) {
      const uploadTask = supabase.storage
        .from('salon-photos')
        .upload(filePath, file, options);
      
      // Set up a listener for upload progress
      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const percentage = (event.loaded / event.total) * 100;
          onProgress(percentage);
        }
      });
      
      // Start the upload and wait for it to complete
      const { error: uploadError, data } = await uploadTask;
      
      if (uploadError) {
        console.error('Error uploading salon photo:', uploadError);
        return null;
      }
      
      console.log(`Salon photo uploaded successfully, data:`, data);
    } else {
      // Simple upload without progress tracking
      const { error: uploadError, data } = await supabase.storage
        .from('salon-photos')
        .upload(filePath, file, options);
      
      if (uploadError) {
        console.error('Error uploading salon photo:', uploadError);
        return null;
      }
      
      console.log(`Salon photo uploaded successfully, data:`, data);
    }
    
    const { data: urlData } = supabase.storage.from('salon-photos').getPublicUrl(filePath);
    
    console.log(`Generated public URL:`, urlData.publicUrl);
    
    return urlData.publicUrl;
  } catch (err) {
    console.error('Unexpected error uploading salon photo:', err);
    return null;
  }
}

// Add a photo to a salon
export async function addSalonPhoto(salonId: string, photoUrl: string): Promise<{ data: SalonPhoto | null, error: any }> {
  try {
    console.log(`Adding salon photo for salon ID ${salonId}:`, photoUrl);
    
    const { data, error } = await supabase
      .from('salon_photos')
      .insert([{ salon_id: salonId, url: photoUrl }])
      .select('*')
      .single();
    
    if (error) {
      console.error('Error adding salon photo:', error);
      return { data: null, error };
    }
    
    console.log('Salon photo added successfully:', data);
    return { data: data as SalonPhoto, error: null };
  } catch (err) {
    console.error('Unexpected error adding salon photo:', err);
    return { data: null, error: err };
  }
}

// Delete a salon photo
export async function deleteSalonPhoto(photoId: string): Promise<{ error: any }> {
  try {
    const { error } = await supabase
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
