
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { PaymentProvider } from "@/contexts/PaymentContext";
import NavigationCacheManager from "@/components/shared/NavigationCacheManager";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/auth/Login";
import SignupPage from "./pages/auth/Signup";
import ConfirmSignupPage from "./pages/auth/ConfirmSignup";
import SalonOwnerDashboard from "./pages/SalonOwnerDashboard";
import SalonListingsPage from "./pages/SalonListingsPage";
import HairdresserDashboard from "./pages/HairdresserDashboard";
import HairdresserEditProfile from "./pages/hairdresser/EditProfile";
import PaymentSuccessPage from "./pages/payment/Success";
import PaymentCancelPage from "./pages/payment/Cancel";
import SearchPage from "./pages/SearchPage";
import ListSalonPage from "./pages/ListSalonPage";
import { UserRole } from "./lib/supabase";
import ErrorState from "./components/shared/ErrorState";
import { Suspense, lazy } from "react";
import { Skeleton } from "@/components/ui/skeleton";

// Create a new QueryClient with enhanced cache configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Disable automatic refetches on window focus to prevent cache clearing issues
      refetchOnWindowFocus: false,
      // Add some retry logic for failed queries
      retry: 2,
      retryDelay: attempt => Math.min(attempt > 1 ? 2000 : 1000, 30000),
      // Cache data for a reasonable amount of time
      staleTime: 5 * 60 * 1000, // 5 minutes
      // Add generous timeout to prevent premature cancelation
      networkMode: 'always',
    },
  },
});

// Simple loading component
const LoadingFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
    <Skeleton className="w-12 h-12 rounded-full" />
    <Skeleton className="h-4 w-32" />
  </div>
);

// Protected route wrapper with role-based redirection
const ProtectedRoute = ({ 
  children,
  allowedRoles = ["salon_owner", "hairdresser"]
}: { 
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) => {
  const { session, profile, loading } = useAuth();
  
  // Show loading state while fetching profile info
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  if (!session) {
    console.log("ProtectedRoute: No session, redirecting to login");
    return <Navigate to="/auth/login" replace />;
  }

  // If we have a profile with a role, check role-based access
  if (profile?.role) {
    console.log("ProtectedRoute: Checking role access", {
      userRole: profile.role,
      allowedRoles
    });
    
    // Handle role-specific redirection
    if (allowedRoles.length > 0 && !allowedRoles.includes(profile.role)) {
      console.log("ProtectedRoute: Role not allowed, redirecting to appropriate dashboard");
      
      // Redirect to the appropriate dashboard if they don't have access
      if (profile.role === "salon_owner") {
        return <Navigate to="/salon-owner" replace />;
      }
      if (profile.role === "hairdresser") {
        return <Navigate to="/hairdresser" replace />;
      }
    }
  }
  
  return <>{children}</>;
};

// Wrapper for home page to redirect logged-in users to their appropriate dashboard
const HomeRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, profile, loading } = useAuth();
  
  // Show loading state while fetching profile info
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  if (session && profile?.role) {
    console.log("HomeRoute: User logged in, redirecting to dashboard");
    
    if (profile.role === "salon_owner") {
      return <Navigate to="/salon-owner" replace />;
    }
    if (profile.role === "hairdresser") {
      return <Navigate to="/hairdresser" replace />;
    }
  }
  
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <PaymentProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <Suspense fallback={<LoadingFallback />}>
            <BrowserRouter>
              <NavigationCacheManager>
                <Routes>
                  <Route path="/" element={
                    <HomeRoute>
                      <Index />
                    </HomeRoute>
                  } />
                  <Route path="/auth/login" element={<LoginPage />} />
                  <Route path="/auth/signup" element={<SignupPage />} />
                  <Route path="/auth/confirm-signup" element={<ConfirmSignupPage />} />
                  
                  <Route path="/salon-owner" element={
                    <ProtectedRoute allowedRoles={["salon_owner"]}>
                      <SalonOwnerDashboard />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/salon-listings" element={
                    <ProtectedRoute allowedRoles={["salon_owner"]}>
                      <SalonListingsPage />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/hairdresser" element={
                    <ProtectedRoute allowedRoles={["hairdresser"]}>
                      <HairdresserDashboard />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/hairdresser/edit-profile" element={
                    <ProtectedRoute allowedRoles={["hairdresser"]}>
                      <HairdresserEditProfile />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/payment/success" element={<PaymentSuccessPage />} />
                  <Route path="/payment/cancel" element={<PaymentCancelPage />} />
                  <Route path="/search" element={<SearchPage />} />
                  
                  <Route path="/list-salon" element={
                    <ProtectedRoute allowedRoles={["salon_owner"]}>
                      <ListSalonPage />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </NavigationCacheManager>
            </BrowserRouter>
          </Suspense>
        </TooltipProvider>
      </PaymentProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
