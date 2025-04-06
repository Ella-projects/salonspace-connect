
import { DateRange } from 'react-day-picker';
import { supabase } from '@/integrations/supabase/client';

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
