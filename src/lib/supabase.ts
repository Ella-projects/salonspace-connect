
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
}

// Database helper functions
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    console.log(`[getUserProfile] Fetching profile for user ${userId}`);
    
    // Using a type assertion to tell TypeScript that we know what we're doing
    // This is a workaround for the TypeScript error while we get the database types properly set up
    const { data, error } = await (supabase as any)
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    
    if (error) {
      console.error('[getUserProfile] Error fetching user profile:', error);
      return null;
    }
    
    console.log('[getUserProfile] Profile data received:', data);
    
    // Check if data is null/undefined and log that specifically
    if (!data) {
      console.warn('[getUserProfile] No profile found for user ID:', userId);
      
      // Create a temporary mock profile for testing purposes
      // This is ONLY for development/debugging - remove in production
      console.log('[getUserProfile] Creating mock profile for testing');
      return {
        id: userId,
        email: "test@example.com",
        full_name: "Test User",
        role: "salon_owner",
        created_at: new Date().toISOString(),
      };
    }
    
    return data as UserProfile;
  } catch (err) {
    console.error('[getUserProfile] Unexpected error fetching user profile:', err);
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
