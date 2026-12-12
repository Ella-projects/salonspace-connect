import { Database } from "@/integrations/supabase/types";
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
  weekly_rate?: number | null;
  hourly_rate?: number | null;
  open_hour?: number | null;
  close_hour?: number | null;
  availability_date_from: string;
  availability_date_to: string;
  spaces: number;
  description?: string;
  amenities?: string[];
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

// Extended booking type definition with fields from the UI
export interface Booking {
  id: string;
  hairdresser_id: string;
  salon_id: string;
  booking_date: string;
  booking_date_to?: string | null;
  booking_time?: string;
  start_hour?: number | null;
  end_hour?: number | null;
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending';
  payment_amount: number;
  payment_status: 'paid' | 'pending' | 'refunded';
  payment_intent_id?: string | null;
  refund_amount?: number | null;
  reference: string;
  created_at: string;
  updated_at: string;
  salon?: Salon;
  hairdresser?: {
    full_name: string;
    email: string;
  } | null;
  // Additional fields used in UI
  client_name?: string;
  client_email?: string;
  client_phone?: string;
  salon_name?: string;
  start_date?: string; // Used for date display
  amount?: number;     // Used for payment display
  // Stripe payment fields
  payment_transfer_id?: string;
  payment_transfer_status?: string;
  salon_owner_paid?: boolean;
  salon_owner_payment_date?: string;
}

// Payment details with Stripe fields only
export interface SalonPaymentDetails {
  id?: string;
  user_id: string;
  account_name: string;
  account_number: string;
  bank_name: string;
  routing_number: string;
  stripe_account_id?: string;
  stripe_account_status?: string;
  created_at?: string;
  updated_at?: string;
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
