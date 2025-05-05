
import React, { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(1, {
    message: "Please enter your password.",
  }),
});

export default function LoginForm() {
  const { signIn, profile, session } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Enhanced redirect logic with retry mechanism for profile loading
  useEffect(() => {
    // Debug output to help troubleshoot redirection
    console.log("Auth state update - Session:", !!session, "Profile:", profile);
    
    if (session) {
      // If we have a session but no profile yet, set up a retry mechanism
      if (!profile) {
        console.log("Session available but profile not loaded yet");
        
        // Use a shorter timeout to check again for the profile
        const checkProfileTimeout = setTimeout(() => {
          console.log("Checking profile again...");
          // This will re-trigger the useEffect when session is still available
          if (session) {
            console.log("Session still available, refreshing auth check");
          }
        }, 500); // Check every 500ms
        
        return () => clearTimeout(checkProfileTimeout);
      }
      
      console.log("Profile loaded, redirecting based on role:", profile.role);
      
      if (profile.role === "salon_owner") {
        navigate("/salon-owner", { replace: true });
        toast({
          title: "Welcome back!",
          description: "You've been logged in as a salon owner.",
        });
      } else if (profile.role === "hairdresser") {
        navigate("/hairdresser", { replace: true });
        toast({
          title: "Welcome back!",
          description: "You've been logged in as a hairdresser.",
        });
      } else {
        console.warn("Unknown user role:", profile.role);
        toast({
          title: "Login successful",
          description: "However, we couldn't determine your user role. Please contact support.",
          variant: "destructive",
        });
      }
    }
  }, [profile, session, navigate, toast]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log("Attempting login for:", values.email);
      const { error } = await signIn(values.email, values.password);

      if (error) {
        console.error("Login error:", error.message);
        setError(error.message);
        toast({
          title: "Login failed",
          description: error.message,
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      // Auth was successful - now we wait for the profile to be loaded
      // The redirection will happen in the useEffect above
      console.log("Login successful, waiting for profile to be set");
      toast({
        title: "Login successful",
        description: "Redirecting to your dashboard...",
      });
      
      // No need to manually navigate here as the useEffect will handle it
      // However, let's set a timeout to ensure we're not stuck in loading state forever
      setTimeout(() => {
        if (isLoading) {
          console.log("Still loading after 5 seconds, resetting loading state");
          setIsLoading(false);
          
          // If we're still on the login page after 5 seconds, show a helpful message
          if (window.location.pathname.includes("/auth/login")) {
            toast({
              title: "Login may have succeeded",
              description: "If you're not redirected, please try refreshing the page or logging in again.",
              duration: 8000,
            });
          }
        }
      }, 5000);
      
    } catch (err: any) {
      console.error("Unexpected login error:", err);
      setError(err.message || "An unexpected error occurred");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full p-6 sm:p-8">
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Welcome Back</h1>
        <p className="text-muted-foreground mt-2">
          Log in to your SalonSpace account
        </p>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-md p-3 mb-5">
          {error}
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Mail className="h-4 w-4" /> Email
                </FormLabel>
                <FormControl>
                  <Input type="email" placeholder="Enter your email" {...field} className="h-11" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Lock className="h-4 w-4" /> Password
                </FormLabel>
                <FormControl>
                  <Input type="password" placeholder="Enter your password" {...field} className="h-11" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full h-11" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Log In"}
          </Button>
        </form>
      </Form>

      <div className="text-center mt-8">
        <p className="text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/auth/signup" className="text-accent font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
