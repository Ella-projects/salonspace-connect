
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

// Booking type definition
export interface Booking {
  id: string;
  hairdresser_id: string;
  salon_id: string;
  booking_date: string;
  booking_time?: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  payment_amount: number;
  payment_status: 'paid' | 'pending' | 'refunded';
  reference: string;
  created_at: string;
  updated_at: string;
  salon?: Salon;
  hairdresser?: {
    full_name: string;
    email: string;
  };
}

// Messaging type definitions
export interface Conversation {
  id: string;
  salon_id: string;
  hairdresser_id: string;
  salon_owner_id: string;
  booking_reference?: string;
  created_at: string;
  updated_at: string;
  last_message_at: string;
  hairdresser_unread: number;
  salon_owner_unread: number;
  salon?: Salon;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at?: string;
}
