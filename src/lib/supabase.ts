
// Re-export all functions and types from the modularized files
export * from './supabase/types';
export * from './supabase/users';
// Export everything from salons including SalonFormValues
export { 
  createSalon,
  getUserSalons,
  getAllSalons,
  getSalonById,
  updateSalon,
  deleteSalon,
  // Fix TS1205: Use export type for SalonFormValues
  type SalonFormValues
} from './supabase/salons';
export * from './supabase/photos';
// Export messaging functions
export * from './supabase/messaging';
// Export booking functions except getSalonOwnerPaymentDetails
export {
  getHairdresserBookings,
  getSalonBookings,
  getSalonOwnerDetails,
  createBooking,
  processSalonOwnerPayment
} from './supabase/bookings';
// Export utils explicitly, including getSalonOwnerPaymentDetails
export {
  convertDateRangeForStorage,
  getSalonOwnerPaymentDetails
} from './supabase/utils';

// Function to check if Supabase is properly configured
export function getSupabaseConfig() {
  return {
    isConfigured: true,
    url: "https://ykulmcfttssbtsoakvoo.supabase.co",
  };
}
