import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { DateRange } from 'react-day-picker';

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

// Salon type definitions
export interface Salon {
  id: string;
  owner_id: string;
  name: string;
  address: string;
  city: string;
  daily_rate: number;
  availability_date_from: string;
  availability_date_to: string;
  spaces: number;
  description?: string;
  created_at?: string;
  updated_at?: string;
  photos?: SalonPhoto[];
}

export interface SalonPhoto {
  id: string;
  salon_id: string;
  url: string;
  created_at?: string;
}

// Database helper functions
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

// Upload salon photo to Supabase Storage
export async function uploadSalonPhoto(salonId: string, file: File): Promise<string | null> {
  try {
    console.log(`Starting salon photo upload for salon: ${salonId}, file: ${file.name}`);
    
    const fileExt = file.name.split('.').pop();
    const timestamp = new Date().getTime();
    const filePath = `${salonId}/${timestamp}.${fileExt}`;
    
    console.log(`Uploading to path: ${filePath} in bucket: salon-photos`);
    
    const { error: uploadError, data } = await supabase.storage
      .from('salon-photos')
      .upload(filePath, file, { upsert: true });
    
    if (uploadError) {
      console.error('Error uploading salon photo:', uploadError);
      return null;
    }
    
    console.log(`Salon photo uploaded successfully, data:`, data);
    
    const { data: urlData } = supabase.storage.from('salon-photos').getPublicUrl(filePath);
    
    console.log(`Generated public URL:`, urlData.publicUrl);
    
    return urlData.publicUrl;
  } catch (err) {
    console.error('Unexpected error uploading salon photo:', err);
    return null;
  }
}

// Configuration helper
export function getSupabaseConfig() {
  const config = {
    isConfigured: false
  };
  
  try {
    if (supabase) {
      config.isConfigured = true;
    }
    
    return config;
  } catch (err) {
    console.error('Error checking Supabase configuration:', err);
    return config;
  }
}

// SALON FUNCTIONS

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
      owner_id: userData.user.id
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

// Add a photo to a salon
export async function addSalonPhoto(salonId: string, photoUrl: string): Promise<{ data: SalonPhoto | null, error: any }> {
  try {
    console.log(`Adding salon photo for salon ID ${salonId}:`, photoUrl);
    
    const { data, error } = await (supabase as any)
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

// Format date for Supabase (YYYY-MM-DD)
export function formatDateForStorage(date: Date | undefined): string | null {
  if (!date) return null;
  return date.toISOString().split('T')[0];
}

// Convert DateRange to database format
export function convertDateRangeForStorage(dateRange: DateRange | undefined): { from: string | null, to: string | null } {
  return {
    from: dateRange?.from ? formatDateForStorage(dateRange.from) : null,
    to: dateRange?.to ? formatDateForStorage(dateRange.to) : null
  };
}
