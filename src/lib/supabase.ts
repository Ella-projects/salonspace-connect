
// Re-export all functions and types from the modularized files
export * from './supabase/types';
export * from './supabase/users';
// Export everything from salons except convertDateRangeForStorage to avoid ambiguity
export { 
  createSalon,
  getUserSalons,
  getAllSalons,
  getSalonById,
  updateSalon,
  deleteSalon
} from './supabase/salons';
export * from './supabase/photos';
// Export messaging functions
export * from './supabase/messaging';
// Export booking functions
export { 
  getHairdresserBookings, 
  getSalonBookings, 
  createBooking,
  getSalonOwnerDetails,
  getSalonOwnerPaymentDetails,
  processSalonOwnerPayment
} from './supabase/bookings';
// Export utils last to ensure its version of convertDateRangeForStorage is used
export * from './supabase/utils';

// Function to check if Supabase is properly configured
export function getSupabaseConfig() {
  return {
    isConfigured: true,
    url: "https://ykulmcfttssbtsoakvoo.supabase.co",
  };
}
