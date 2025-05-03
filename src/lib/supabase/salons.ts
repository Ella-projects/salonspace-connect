import { supabase } from "@/integrations/supabase/client";
import { Salon, SalonFormValues } from "./types";
import { convertDateRangeForStorage } from "./utils";

// Function to create a new salon
export async function createSalon(salon: SalonFormValues, ownerId: string): Promise<Salon | null> {
  try {
    const { from, to } = convertDateRangeForStorage(salon.availableDates);

    const { data, error } = await supabase
      .from("salons")
      .insert([
        {
          ...salon,
          owner_id: ownerId,
          available_from: from,
          available_to: to,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating salon:", error);
      return null;
    }

    return data as Salon;
  } catch (err) {
    console.error("Error creating salon:", err);
    return null;
  }
}

// Function to get all salons for a user
export async function getUserSalons(userId: string): Promise<Salon[] | null> {
  try {
    const { data, error } = await supabase
      .from("salons")
      .select("*")
      .eq("owner_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user salons:", error);
      return null;
    }

    return data as Salon[];
  } catch (err) {
    console.error("Error fetching user salons:", err);
    return null;
  }
}

// Function to get all salons with basic details
export async function getAllSalons(): Promise<Salon[] | null> {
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
      return null;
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
    return salons;
  } catch (err) {
    console.error("Error in getAllSalons:", err);
    return null;
  }
}

// Function to get a salon by ID
export async function getSalonById(salonId: string): Promise<Salon | null> {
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
      return null;
    }

    return data as Salon;
  } catch (err) {
    console.error("Error fetching salon by ID:", err);
    return null;
  }
}

// Function to update an existing salon
export async function updateSalon(salonId: string, updates: Partial<SalonFormValues>): Promise<Salon | null> {
  try {
    const { from, to } = convertDateRangeForStorage(updates.availableDates);

    const { data, error } = await supabase
      .from("salons")
      .update({
        ...updates,
        available_from: from,
        available_to: to,
      })
      .eq("id", salonId)
      .select()
      .single();

    if (error) {
      console.error("Error updating salon:", error);
      return null;
    }

    return data as Salon;
  } catch (err) {
    console.error("Error updating salon:", err);
    return null;
  }
}

// Function to delete a salon
export async function deleteSalon(salonId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("salons")
      .delete()
      .eq("id", salonId);

    if (error) {
      console.error("Error deleting salon:", error);
      return false;
    }

    return true;
  } catch (err) {
    console.error("Error deleting salon:", err);
    return false;
  }
}
