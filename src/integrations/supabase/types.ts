export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      bookings: {
        Row: {
          booking_date: string
          booking_date_to: string | null
          booking_time: string | null
          start_hour: number | null
          end_hour: number | null
          created_at: string | null
          hairdresser_id: string
          id: string
          payment_amount: number
          payment_status: string
          payment_transfer_id: string | null
          payment_transfer_status: string | null
          reference: string
          salon_id: string
          salon_owner_paid: boolean | null
          salon_owner_payment_date: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          booking_date: string
          booking_date_to?: string | null
          booking_time?: string | null
          start_hour?: number | null
          end_hour?: number | null
          created_at?: string | null
          hairdresser_id: string
          id?: string
          payment_amount: number
          payment_status?: string
          payment_transfer_id?: string | null
          payment_transfer_status?: string | null
          reference: string
          salon_id: string
          salon_owner_paid?: boolean | null
          salon_owner_payment_date?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          booking_date?: string
          booking_date_to?: string | null
          booking_time?: string | null
          start_hour?: number | null
          end_hour?: number | null
          created_at?: string | null
          hairdresser_id?: string
          id?: string
          payment_amount?: number
          payment_status?: string
          payment_transfer_id?: string | null
          payment_transfer_status?: string | null
          reference?: string
          salon_id?: string
          salon_owner_paid?: boolean | null
          salon_owner_payment_date?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          booking_reference: string | null
          created_at: string | null
          hairdresser_id: string
          hairdresser_unread: number | null
          id: string
          last_message_at: string | null
          salon_id: string
          salon_owner_id: string
          salon_owner_unread: number | null
          updated_at: string | null
        }
        Insert: {
          booking_reference?: string | null
          created_at?: string | null
          hairdresser_id: string
          hairdresser_unread?: number | null
          id?: string
          last_message_at?: string | null
          salon_id: string
          salon_owner_id: string
          salon_owner_unread?: number | null
          updated_at?: string | null
        }
        Update: {
          booking_reference?: string | null
          created_at?: string | null
          hairdresser_id?: string
          hairdresser_unread?: number | null
          id?: string
          last_message_at?: string | null
          salon_id?: string
          salon_owner_id?: string
          salon_owner_unread?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      email_notifications: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          notification_type: string
          recipient_email: string
          recipient_name: string | null
          sent_at: string
          status: string
        }
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          notification_type: string
          recipient_email: string
          recipient_name?: string | null
          sent_at?: string
          status?: string
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          notification_type?: string
          recipient_email?: string
          recipient_name?: string | null
          sent_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_notifications_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string | null
          id: string
          read_at: string | null
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string | null
          id?: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          hairstyle_photos: string[] | null
          id: string
          phone: string | null
          role: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          hairstyle_photos?: string[] | null
          id: string
          phone?: string | null
          role?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          hairstyle_photos?: string[] | null
          id?: string
          phone?: string | null
          role?: string | null
        }
        Relationships: []
      }
      salon_payment_details: {
        Row: {
          account_name: string
          account_number: string
          bank_name: string
          created_at: string | null
          id: string
          routing_number: string
          stripe_account_id: string | null
          stripe_account_status: string | null
          stripe_customer_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          account_name: string
          account_number: string
          bank_name: string
          created_at?: string | null
          id?: string
          routing_number: string
          stripe_account_id?: string | null
          stripe_account_status?: string | null
          stripe_customer_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          account_name?: string
          account_number?: string
          bank_name?: string
          created_at?: string | null
          id?: string
          routing_number?: string
          stripe_account_id?: string | null
          stripe_account_status?: string | null
          stripe_customer_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      salon_photos: {
        Row: {
          created_at: string | null
          id: string
          salon_id: string
          url: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          salon_id: string
          url: string
        }
        Update: {
          created_at?: string | null
          id?: string
          salon_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "salon_photos_salon_id_fkey"
            columns: ["salon_id"]
            isOneToOne: false
            referencedRelation: "salons"
            referencedColumns: ["id"]
          },
        ]
      }
      salons: {
        Row: {
          address: string
          weekly_rate: number | null
          hourly_rate: number | null
          open_hour: number | null
          close_hour: number | null
          amenities: string[]
          availability_date_from: string
          availability_date_to: string
          city: string
          created_at: string | null
          daily_rate: number
          description: string | null
          id: string
          name: string
          owner_id: string
          spaces: number
          updated_at: string | null
        }
        Insert: {
          address: string
          weekly_rate?: number | null
          hourly_rate?: number | null
          open_hour?: number | null
          close_hour?: number | null
          amenities?: string[]
          availability_date_from: string
          availability_date_to: string
          city: string
          created_at?: string | null
          daily_rate: number
          description?: string | null
          id?: string
          name: string
          owner_id: string
          spaces?: number
          updated_at?: string | null
        }
        Update: {
          address?: string
          weekly_rate?: number | null
          hourly_rate?: number | null
          open_hour?: number | null
          close_hour?: number | null
          amenities?: string[]
          availability_date_from?: string
          availability_date_to?: string
          city?: string
          created_at?: string | null
          daily_rate?: number
          description?: string | null
          id?: string
          name?: string
          owner_id?: string
          spaces?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "salons_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_booking: {
        Args:
          | {
              p_salon_id: string
              p_hairdresser_id: string
              p_booking_date: string
              p_booking_date_to: string
              p_booking_time: string
              p_payment_amount: number
              p_reference: string
            }
          | {
              p_salon_id: string
              p_hairdresser_id: string
              p_booking_date: string
              p_booking_time: string
              p_payment_amount: number
              p_reference: string
            }
        Returns: {
          booking_date: string
          booking_date_to: string | null
          booking_time: string | null
          created_at: string | null
          hairdresser_id: string
          id: string
          payment_amount: number
          payment_status: string
          payment_transfer_id: string | null
          payment_transfer_status: string | null
          reference: string
          salon_id: string
          salon_owner_paid: boolean | null
          salon_owner_payment_date: string | null
          status: string
          updated_at: string | null
        }[]
      }
      reset_unread_count: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
