
import { supabase } from '@/integrations/supabase/client';
import { UserProfile } from './types';

// Database helper functions for user profiles
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const { data, error } = await (supabase as any)
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    
    if (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
    
    return data as UserProfile;
  } catch (err) {
    console.error('Unexpected error fetching user profile:', err);
    return null;
  }
}

// Function to update user profile
export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<{data: UserProfile | null, error: any}> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select('*')
      .maybeSingle();
    
    return { 
      data: data as UserProfile | null, 
      error 
    };
  } catch (err) {
    console.error('Unexpected error updating user profile:', err);
    return { data: null, error: err };
  }
}

// Upload profile image to Supabase Storage
export async function uploadProfileImage(userId: string, file: File): Promise<string | null> {
  try {
    console.log(`Starting profile image upload for user: ${userId}, file: ${file.name}`);
    
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/avatar.${fileExt}`;
    
    console.log(`Uploading to path: ${filePath} in bucket: profile-images`);
    
    const { error: uploadError, data } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file, { upsert: true });
    
    if (uploadError) {
      console.error('Error uploading profile image:', uploadError);
      return null;
    }
    
    console.log(`Profile image uploaded successfully, data:`, data);
    
    const { data: urlData } = supabase.storage.from('profile-images').getPublicUrl(filePath);
    
    console.log(`Generated public URL:`, urlData.publicUrl);
    
    return urlData.publicUrl;
  } catch (err) {
    console.error('Unexpected error uploading profile image:', err);
    return null;
  }
}

// Upload hairstyle image to Supabase Storage
export async function uploadHairstyleImage(userId: string, file: File): Promise<string | null> {
  try {
    console.log(`Starting hairstyle image upload for user: ${userId}, file: ${file.name}`);
    
    const fileExt = file.name.split('.').pop();
    const timestamp = new Date().getTime();
    const filePath = `${userId}/hairstyles/style_${timestamp}.${fileExt}`;
    
    console.log(`Uploading to path: ${filePath} in bucket: hairstyle-images`);
    
    const { error: uploadError, data } = await supabase.storage
      .from('hairstyle-images')
      .upload(filePath, file, { upsert: true });
    
    if (uploadError) {
      console.error('Error uploading hairstyle image:', uploadError);
      return null;
    }
    
    console.log(`Hairstyle image uploaded successfully, data:`, data);
    
    const { data: urlData } = supabase.storage.from('hairstyle-images').getPublicUrl(filePath);
    
    console.log(`Generated public URL:`, urlData.publicUrl);
    
    return urlData.publicUrl;
  } catch (err) {
    console.error('Unexpected error uploading hairstyle image:', err);
    return null;
  }
}
