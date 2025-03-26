
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { PaymentProvider } from "@/contexts/PaymentContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/auth/Login";
import SignupPage from "./pages/auth/Signup";
import ConfirmSignupPage from "./pages/auth/ConfirmSignup";
import SalonOwnerDashboard from "./pages/SalonOwnerDashboard";
import HairdresserDashboard from "./pages/HairdresserDashboard";
import PaymentSuccessPage from "./pages/payment/Success";
import PaymentCancelPage from "./pages/payment/Cancel";
import SearchPage from "./pages/SearchPage";
import ListSalonPage from "./pages/ListSalonPage";
import { UserRole } from "./lib/supabase";
import ErrorState from "./components/shared/ErrorState";

const queryClient = new QueryClient();

// Protected route wrapper with role-based redirection
const ProtectedRoute = ({ 
  children,
  allowedRoles = ["salon_owner", "hairdresser"]
}: { 
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) => {
  const { session, profile } = useAuth();
  
  // If no session, redirect to login
  if (!session) {
    console.log("[ProtectedRoute] No session found, redirecting to login");
    return <Navigate to="/auth/login" replace />;
  }

  // If we have a profile with a role, handle role-based access
  if (profile?.role) {
    console.log("[ProtectedRoute] User role detected:", profile.role);
    
    // If the current route requires specific roles, check if the user has one of them
    if (allowedRoles.length > 0 && !allowedRoles.includes(profile.role)) {
      console.log("[ProtectedRoute] User doesn't have required role, redirecting");
      // Redirect to the appropriate dashboard based on role
      if (profile.role === "salon_owner") {
        return <Navigate to="/salon-owner" replace />;
      }
      if (profile.role === "hairdresser") {
        return <Navigate to="/hairdresser" replace />;
      }
    }
  } else {
    console.log("[ProtectedRoute] User has session but no profile or role");
  }
  
  return <>{children}</>;
};

// Wrapper for home page to redirect logged-in users to their appropriate dashboard
const HomeRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, profile } = useAuth();
  
  if (session && profile?.role) {
    console.log("[HomeRoute] User is logged in, redirecting to dashboard");
    if (profile.role === "salon_owner") {
      return <Navigate to="/salon-owner" replace />;
    }
    if (profile.role === "hairdresser") {
      return <Navigate to="/hairdresser" replace />;
    }
  }
  
  return <>{children}</>;
};

// Redirects to the appropriate dashboard based on user role
const DashboardRedirect = () => {
  const { profile, session, loading } = useAuth();
  
  console.log("[DashboardRedirect] Called with profile:", profile, "and session:", !!session);
  console.log("[DashboardRedirect] Loading state:", loading);
  
  // Show loading state while auth is being determined
  if (loading) {
    console.log("[DashboardRedirect] Auth is still loading, showing loading state");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }
  
  if (!session) {
    console.log("[DashboardRedirect] No session, redirecting to login");
    return <Navigate to="/auth/login" replace />;
  }
  
  if (profile?.role === "salon_owner") {
    console.log("[DashboardRedirect] Redirecting to salon owner dashboard");
    return <Navigate to="/salon-owner" replace />;
  }
  
  if (profile?.role === "hairdresser") {
    console.log("[DashboardRedirect] Redirecting to hairdresser dashboard");
    return <Navigate to="/hairdresser" replace />;
  }
  
  // If we have a session but no profile yet, show a loading state instead of error
  if (session && !profile) {
    console.log("[DashboardRedirect] Session exists but no profile yet, showing loading state");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
          <p>Loading your profile data...</p>
        </div>
      </div>
    );
  }
  
  console.log("[DashboardRedirect] Couldn't determine user role, showing error state");
  return <ErrorState message="Unable to determine your user role. Please contact support." />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <PaymentProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={
                <HomeRoute>
                  <Index />
                </HomeRoute>
              } />
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/signup" element={<SignupPage />} />
              <Route path="/auth/confirm-signup" element={<ConfirmSignupPage />} />
              
              {/* Replace /dashboard with a redirect component */}
              <Route path="/dashboard" element={<DashboardRedirect />} />
              
              <Route path="/salon-owner" element={
                <ProtectedRoute allowedRoles={["salon_owner"]}>
                  <SalonOwnerDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/hairdresser" element={
                <ProtectedRoute allowedRoles={["hairdresser"]}>
                  <HairdresserDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/payment/success" element={<PaymentSuccessPage />} />
              <Route path="/payment/cancel" element={<PaymentCancelPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/list-salon" element={<ListSalonPage />} />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </PaymentProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
