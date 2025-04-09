
import React, { useEffect } from 'react';
import { useNavigationCache } from '@/hooks/useNavigationCache';

interface NavigationCacheManagerProps {
  children: React.ReactNode;
}

export default function NavigationCacheManager({ children }: NavigationCacheManagerProps) {
  // This hook handles cache invalidation based on navigation
  useNavigationCache();
  
  // Add global fetch error handling to prevent console errors for 404s
  useEffect(() => {
    // Create a fetch interceptor
    const originalFetch = window.fetch;
    window.fetch = async function(input, init) {
      try {
        // Check if the URL contains prisma-innovation.com/meta.json
        if (typeof input === 'string' && 
            input.includes('prisma-innovation.com/meta.json')) {
          console.log('Intercepted request to blocked URL:', input);
          // Return empty JSON for the meta.json request to prevent 404
          return new Response(JSON.stringify({}), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        
        // Continue with the original fetch for all other requests
        const response = await originalFetch(input, init);
        return response;
      } catch (error) {
        console.error('Fetch error:', error);
        throw error;
      }
    };
    
    // Clean up the interceptor on unmount
    return () => {
      window.fetch = originalFetch;
    };
  }, []);
  
  return <>{children}</>;
}
