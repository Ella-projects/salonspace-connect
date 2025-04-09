
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

type CacheRule = {
  from: string | RegExp;
  to: string | RegExp;
  invalidate: string[];
};

const cacheRules: CacheRule[] = [
  // Salon owner related cache invalidation
  { 
    from: /^\/(salon-owner|salon-listings)/, 
    to: /^\/(salon-owner|salon-listings)/,
    invalidate: ['salon-listings', 'salon-owner-stats']
  },
  // Payment related cache invalidation
  {
    from: /^\/payment\//,
    to: /.*/,
    invalidate: ['bookings', 'payments', 'salon-listings']
  },
  // Hairdresser related cache invalidation
  {
    from: /^\/hairdresser/,
    to: /^\/hairdresser/,
    invalidate: ['hairdresser-profile', 'bookings', 'salons']
  },
  // Search results invalidation
  {
    from: /.*/,
    to: /^\/search/,
    invalidate: ['search-results']
  }
];

export function useNavigationCache() {
  const location = useLocation();
  const queryClient = useQueryClient();
  
  useEffect(() => {
    // Store previous path in session storage
    const previousPath = sessionStorage.getItem('previousPath') || '/';
    const currentPath = location.pathname;
    
    console.log(`Navigation detected: ${previousPath} -> ${currentPath}`);
    
    // Skip the initial load
    if (previousPath === currentPath) {
      return;
    }
    
    // Check if we need to invalidate any cache based on navigation rules
    for (const rule of cacheRules) {
      const fromMatch = typeof rule.from === 'string' 
        ? previousPath === rule.from 
        : rule.from.test(previousPath);
      
      const toMatch = typeof rule.to === 'string' 
        ? currentPath === rule.to 
        : rule.to.test(currentPath);
      
      if (fromMatch && toMatch) {
        console.log(`Cache invalidation rule matched: ${rule.invalidate.join(', ')}`);
        
        // Invalidate the specific queries
        rule.invalidate.forEach(queryKey => {
          console.log(`Invalidating query cache for: ${queryKey}`);
          queryClient.invalidateQueries({ queryKey: [queryKey] });
        });
      }
    }
    
    // Update previous path
    sessionStorage.setItem('previousPath', currentPath);
    
  }, [location.pathname, queryClient]);
  
  return null;
}
