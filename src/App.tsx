
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { PaymentProvider } from "./contexts/PaymentContext";
import { Toaster } from "./components/ui/toaster";
import PageMeta from "./components/PageMeta";
import LoginPage from "./pages/auth/Login";
import SignupPage from "./pages/auth/Signup";
import ConfirmSignupPage from "./pages/auth/ConfirmSignup";
import ForgotPasswordPage from "./pages/auth/ForgotPassword";
import ResetPasswordPage from "./pages/auth/ResetPassword";
import SalonListingsPage from "./pages/SalonListingsPage";
import SalonOwnerDashboard from "./pages/SalonOwnerDashboard";
import SalonOwnerRedirect from "./pages/SalonOwnerRedirect";
import HairdresserDashboard from "./pages/HairdresserDashboard";
import HairdresserRedirect from "./pages/HairdresserRedirect";
import ListSalonPage from "./pages/ListSalonPage";
import EditProfile from "./pages/hairdresser/EditProfile";
import SearchPage from "./pages/SearchPage";
import SitemapPage from "./pages/SitemapPage";
import PaymentSuccess from "./pages/payment/Success";
import PaymentCancel from "./pages/payment/Cancel";
import AboutUs from "./pages/AboutUs";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import EnvironmentBanner from "./components/EnvironmentBanner";
import "./App.css";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="beauty-connect-theme">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <PageMeta />
          <AuthProvider>
            <PaymentProvider>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/list-salon" element={<ListSalonPage />} />
                <Route path="/salon-listings" element={<SalonListingsPage />} />
                <Route path="/salon-owner-dashboard" element={<SalonOwnerDashboard />} />
                <Route path="/salon-owner" element={<SalonOwnerRedirect />} />
                <Route path="/hairdresser-dashboard" element={<HairdresserDashboard />} />
                <Route path="/hairdresser" element={<HairdresserRedirect />} />
                <Route path="/hairdresser/edit-profile" element={<EditProfile />} />
                <Route path="/auth/login" element={<LoginPage />} />
                <Route path="/auth/signup" element={<SignupPage />} />
                <Route path="/auth/confirm-signup" element={<ConfirmSignupPage />} />
                <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
                <Route path="/sitemap" element={<SitemapPage />} />
                <Route path="/payment/success" element={<PaymentSuccess />} />
                <Route path="/payment/cancel" element={<PaymentCancel />} />
                <Route path="/about-us" element={<AboutUs />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <Toaster />
              <EnvironmentBanner />
            </PaymentProvider>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
