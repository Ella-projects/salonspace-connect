
import React from 'react';
import { useNavigationCache } from '@/hooks/useNavigationCache';

interface NavigationCacheManagerProps {
  children: React.ReactNode;
}

export default function NavigationCacheManager({ children }: NavigationCacheManagerProps) {
  // This hook handles cache invalidation based on navigation
  useNavigationCache();
  
  return <>{children}</>;
}
