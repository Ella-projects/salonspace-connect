
import { supabase } from "@/integrations/supabase/client";
import { Salon } from "./types";
import { convertDateRangeForStorage } from "./utils";
import { DateRange } from "react-day-picker";

// Define SalonFormValues type - properly exported
export interface SalonFormValues {
  name: string;
  address: string;
  city: string;
  dailyRate: number;
  weeklyRate?: number | null; // pounds; empty or null means no weekly price
  hourlyRate?: number | null; // pounds an hour; with openHour and closeHour, or none of them
  openHour?: number | null;
  closeHour?: number | null;
  spaces: number;
  description: string;
  amenities?: string[];
  hasAvailability?: boolean;
  availableDates?: DateRange;
  availability_date_from?: string | null;
  availability_date_to?: string | null;
}

// Function to create a new salon
export async function createSalon(salon: SalonFormValues, ownerId: string): Promise<{ data: Salon | null, error: any }> {
  try {
    const { from, to } = convertDateRangeForStorage(salon.availableDates);

    // Fix: Change property names to match database schema and use a single object instead of array
    const { data, error } = await supabase
      .from("salons")
      .insert({
        name: salon.name,
        address: salon.address,
        city: salon.city,
        daily_rate: salon.dailyRate * 100, // Convert to cents
        weekly_rate: salon.weeklyRate ? Math.round(salon.weeklyRate * 100) : null,
        hourly_rate: salon.hourlyRate ? Math.round(salon.hourlyRate * 100) : null,
        open_hour: salon.hourlyRate ? salon.openHour : null,
        close_hour: salon.hourlyRate ? salon.closeHour : null,
        spaces: salon.spaces,
        description: salon.description,
        amenities: salon.amenities ?? [],
        owner_id: ownerId,
        availability_date_from: from,
        availability_date_to: to
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating salon:", error);
      return { data: null, error };
    }

    return { data: data as Salon, error: null };
  } catch (err) {
    console.error("Error creating salon:", err);
    return { data: null, error: err };
  }
}

// Function to get all salons for a user
export async function getUserSalons(userId?: string): Promise<{ data: Salon[] | null, error: any }> {
  try {
    // If userId is not provided, try to get the authenticated user's ID
    if (!userId) {
      const { data: authData } = await supabase.auth.getUser();
      userId = authData?.user?.id;
      
      if (!userId) {
        return { data: null, error: new Error("User ID not provided and no authenticated user found") };
      }
    }
    
    const { data, error } = await supabase
      .from("salons")
      .select("*")
      .eq("owner_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user salons:", error);
      return { data: null, error };
    }

    return { data: data as Salon[], error: null };
  } catch (err) {
    console.error("Error fetching user salons:", err);
    return { data: null, error: err };
  }
}

// Function to get all salons with basic details
export async function getAllSalons(): Promise<{ data: Salon[] | null, error: any }> {
  try {
    // Query salons with photos relationship
    const { data: salonsData, error } = await supabase
      .from("salons")
      .select(`
        *,
        photos:salon_photos(*)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching salons:", error);
      return { data: null, error };
    }

    // Map the data to match our Salon type
    const salons: Salon[] = salonsData.map((salon: any) => {
      // Fix: Properly map salon_photos to photos property
      const photos = salon.photos || [];
      console.log(`[Salon ${salon.id}] Found ${photos.length} photos`);
      
      // Log photo URLs for debugging
      if (photos.length > 0) {
        console.log(`[Salon ${salon.id}] First photo URL: ${photos[0]?.url || 'undefined'}`);
      } else {
        console.log(`[Salon ${salon.id}] No photos found`);
      }
      
      // Return mapped salon with properly mapped photos
      return {
        ...salon,
        photos: photos
      };
    });

    console.log(`[getAllSalons] Fetched ${salons.length} salons`);
    return { data: salons, error: null };
  } catch (err) {
    console.error("Error in getAllSalons:", err);
    return { data: null, error: err };
  }
}

// Function to get a salon by ID
export async function getSalonById(salonId: string): Promise<{ data: Salon | null, error: any }> {
  try {
    const { data, error } = await supabase
      .from("salons")
      .select(`
        *,
        photos:salon_photos(*)
      `)
      .eq("id", salonId)
      .single();

    if (error) {
      console.error("Error fetching salon by ID:", error);
      return { data: null, error };
    }

    return { data: data as Salon, error: null };
  } catch (err) {
    console.error("Error fetching salon by ID:", err);
    return { data: null, error: err };
  }
}

// Function to update an existing salon
export async function updateSalon(salonId: string, updates: Partial<SalonFormValues>): Promise<{ data: Salon | null, error: any }> {
  try {
    // Create an object for the database update
    const updateData: any = {};
    
    // Map the form field names to database column names
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.address !== undefined) updateData.address = updates.address;
    if (updates.city !== undefined) updateData.city = updates.city;
    if (updates.dailyRate !== undefined) updateData.daily_rate = updates.dailyRate * 100; // Convert to cents
    if (updates.weeklyRate !== undefined) updateData.weekly_rate = updates.weeklyRate ? Math.round(updates.weeklyRate * 100) : null;
    if (updates.hourlyRate !== undefined) {
      // The three hourly settings are all set or all empty
      updateData.hourly_rate = updates.hourlyRate ? Math.round(updates.hourlyRate * 100) : null;
      updateData.open_hour = updates.hourlyRate ? updates.openHour : null;
      updateData.close_hour = updates.hourlyRate ? updates.closeHour : null;
    }
    if (updates.spaces !== undefined) updateData.spaces = updates.spaces;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.amenities !== undefined) updateData.amenities = updates.amenities;
    
    // Handle date conversions properly
    if (updates.availableDates) {
      const { from, to } = convertDateRangeForStorage(updates.availableDates);
      updateData.availability_date_from = from;
      updateData.availability_date_to = to;
    } else if (updates.availability_date_from !== undefined || updates.availability_date_to !== undefined) {
      // Use the directly provided dates if available
      updateData.availability_date_from = updates.availability_date_from;
      updateData.availability_date_to = updates.availability_date_to;
    }
    
    const { data, error } = await supabase
      .from("salons")
      .update(updateData)
      .eq("id", salonId)
      .select()
      .single();

    if (error) {
      console.error("Error updating salon:", error);
      return { data: null, error };
    }

    return { data: data as Salon, error: null };
  } catch (err) {
    console.error("Error updating salon:", err);
    return { data: null, error: err };
  }
}

// Function to delete a salon
export async function deleteSalon(salonId: string): Promise<{ success: boolean, error: any }> {
  try {
    const { error } = await supabase
      .from("salons")
      .delete()
      .eq("id", salonId);

    if (error) {
      console.error("Error deleting salon:", error);
      return { success: false, error };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error("Error deleting salon:", err);
    return { success: false, error: err };
  }
}
