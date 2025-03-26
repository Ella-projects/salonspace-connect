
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
  const { session, profile, loading } = useAuth();
  
  if (!session) {
    return <Navigate to="/auth/login" replace />;
  }

  // If we have a profile with a role, redirect to the appropriate dashboard
  if (profile?.role) {
    // Handle role-specific redirection
    if (allowedRoles.length > 0 && !allowedRoles.includes(profile.role)) {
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
  const { session, profile } = useAuth();
  
  if (session && profile?.role) {
    if (profile.role === "salon_owner") {
      return <Navigate to="/salon-owner" replace />;
    }
    if (profile.role === "hairdresser") {
      return <Navigate to="/hairdresser" replace />;
    }
  }
  
  return <>{children}</>;
};

// Default dashboard redirect based on user role
const DashboardRedirect = () => {
  const { profile, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">
      <p className="text-lg font-medium">Loading your dashboard...</p>
    </div>;
  }
  
  if (profile?.role === "salon_owner") {
    return <Navigate to="/salon-owner" replace />;
  }
  
  if (profile?.role === "hairdresser") {
    return <Navigate to="/hairdresser" replace />;
  }
  
  return <Navigate to="/auth/login" replace />;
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
              
              {/* Replace Dashboard with direct redirect */}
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
