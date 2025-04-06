
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

// Types for users
export type UserRole = 'salon_owner' | 'hairdresser';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  avatar_url?: string;
  phone?: string;
  bio?: string;
  hairstyle_photos?: string[]; // Array of photo URLs
}

// Database helper functions
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    // Using a type assertion to tell TypeScript that we know what we're doing
    // This is a workaround for the TypeScript error while we get the database types properly set up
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

// Configuration helper
export function getSupabaseConfig() {
  const config = {
    isConfigured: false
  };
  
  try {
    // Check if we can safely access these properties
    if (supabase) {
      config.isConfigured = true;
    }
    
    return config;
  } catch (err) {
    console.error('Error checking Supabase configuration:', err);
    return config;
  }
}
