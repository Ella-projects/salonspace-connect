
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
    
    // Query the profiles table
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    
    if (error) {
      console.error('[getUserProfile] Error fetching user profile:', error);
      return null;
    }
    
    console.log('[getUserProfile] Profile data received:', data);
    
    // Check if data is null/undefined
    if (!data) {
      console.warn('[getUserProfile] No profile found for user ID:', userId);
      
      // Try to create a profile based on user metadata
      return await createProfileFromUserMetadata(userId);
    }
    
    return data as UserProfile;
  } catch (err) {
    console.error('[getUserProfile] Unexpected error fetching user profile:', err);
    return null;
  }
}

// New function to create a profile if one doesn't exist
async function createProfileFromUserMetadata(userId: string): Promise<UserProfile | null> {
  try {
    console.log('[createProfileFromUserMetadata] Attempting to create profile from user metadata');
    
    // First, get the user data from auth
    const { data: userData, error: userError } = await supabase.auth.getUser(userId);
    
    if (userError || !userData.user) {
      console.error('[createProfileFromUserMetadata] Error getting user data:', userError);
      
      // For development only - create a mock profile
      if (process.env.NODE_ENV !== 'production') {
        console.log('[createProfileFromUserMetadata] Creating mock profile for development');
        const mockProfile: UserProfile = {
          id: userId,
          email: "test@example.com",
          full_name: "Test User",
          role: "salon_owner",
          created_at: new Date().toISOString(),
        };
        
        // Insert the mock profile into the database
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            email: mockProfile.email,
            full_name: mockProfile.full_name,
            role: mockProfile.role,
            created_at: mockProfile.created_at
          });
          
        if (insertError) {
          console.error('[createProfileFromUserMetadata] Error inserting mock profile:', insertError);
          return mockProfile; // Return mock even if insert fails
        }
        
        return mockProfile;
      }
      
      return null;
    }
    
    // Extract metadata
    const metadata = userData.user.user_metadata;
    const email = userData.user.email || '';
    const fullName = metadata?.full_name || '';
    const role = metadata?.role || 'salon_owner';
    
    // Create a new profile
    const newProfile: UserProfile = {
      id: userId,
      email: email,
      full_name: fullName,
      role: role as UserRole,
      created_at: new Date().toISOString(),
    };
    
    // Insert the new profile
    const { error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: userId,
        email: newProfile.email,
        full_name: newProfile.full_name,
        role: newProfile.role,
        created_at: newProfile.created_at
      });
      
    if (insertError) {
      console.error('[createProfileFromUserMetadata] Error inserting new profile:', insertError);
      return null;
    }
    
    console.log('[createProfileFromUserMetadata] Successfully created new profile');
    return newProfile;
  } catch (err) {
    console.error('[createProfileFromUserMetadata] Unexpected error creating profile:', err);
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
