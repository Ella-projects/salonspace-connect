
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
