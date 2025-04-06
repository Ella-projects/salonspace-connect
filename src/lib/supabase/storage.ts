
import { supabase } from '@/integrations/supabase/client';

// Upload profile image to Supabase Storage
export async function uploadProfileImage(userId: string, file: File): Promise<string | null> {
  try {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/avatar.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file, { upsert: true });
    
    if (uploadError) {
      console.error('Error uploading profile image:', uploadError);
      return null;
    }
    
    const { data } = supabase.storage.from('profile-images').getPublicUrl(filePath);
    
    return data.publicUrl;
  } catch (err) {
    console.error('Unexpected error uploading profile image:', err);
    return null;
  }
}

// Upload hairstyle image to Supabase Storage
export async function uploadHairstyleImage(userId: string, file: File): Promise<string | null> {
  try {
    const fileExt = file.name.split('.').pop();
    const timestamp = new Date().getTime();
    const filePath = `${userId}/hairstyles/style_${timestamp}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('hairstyle-images')
      .upload(filePath, file, { upsert: true });
    
    if (uploadError) {
      console.error('Error uploading hairstyle image:', uploadError);
      return null;
    }
    
    const { data } = supabase.storage.from('hairstyle-images').getPublicUrl(filePath);
    
    return data.publicUrl;
  } catch (err) {
    console.error('Unexpected error uploading hairstyle image:', err);
    return null;
  }
}
