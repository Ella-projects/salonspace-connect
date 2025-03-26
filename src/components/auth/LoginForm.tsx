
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
  const [loginSuccess, setLoginSuccess] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Add detailed logging for debugging
  useEffect(() => {
    console.log("=== LoginForm Debug ===");
    console.log("Session exists:", !!session);
    console.log("Profile exists:", !!profile);
    console.log("Profile data:", profile);
    console.log("Login success state:", loginSuccess);
    console.log("Is loading state:", isLoading);
    console.log("========================");
  }, [session, profile, loginSuccess, isLoading]);

  // Effect to redirect based on profile role once profile is loaded
  useEffect(() => {
    console.log("Redirect effect triggered with:");
    console.log("- loginSuccess:", loginSuccess);
    console.log("- session exists:", !!session);
    console.log("- profile exists:", !!profile);
    
    if (loginSuccess && session && profile) {
      console.log("Profile detected, redirecting based on role:", profile.role);
      
      if (profile.role === "salon_owner") {
        console.log("Redirecting to salon owner dashboard");
        navigate("/salon-owner", { replace: true });
      } else if (profile.role === "hairdresser") {
        console.log("Redirecting to hairdresser dashboard");
        navigate("/hairdresser", { replace: true });
      } else {
        console.log("Unknown role:", profile.role);
      }
    } else if (loginSuccess && session) {
      // If we have loginSuccess and session but no profile after a timeout, redirect to dashboard
      console.log("We have login success and session but no profile yet, will redirect to dashboard");
      setTimeout(() => {
        if (!profile) {
          console.log("Profile still not loaded, redirecting to fallback dashboard");
          navigate("/dashboard", { replace: true });
        }
      }, 2000);
    } else {
      console.log("Not redirecting yet. Missing:", {
        loginSuccess: !loginSuccess ? "Login not marked successful" : null,
        session: !session ? "No session" : null,
        profile: !profile ? "No profile" : null,
      });
    }
  }, [profile, session, loginSuccess, navigate]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log("Attempting to sign in with:", values.email);
      const { error } = await signIn(values.email, values.password);

      if (error) {
        console.error("Sign in error:", error.message);
        setError(error.message);
        setIsLoading(false);
        return;
      }

      console.log("Login successful, marking loginSuccess=true");
      // Set login success immediately to trigger the redirect
      setLoginSuccess(true);
      
      // Set a timeout to ensure we still redirect even if profile is delayed
      setTimeout(() => {
        // Add more detailed logging in the timeout
        console.log("=== Timeout check after 3 seconds ===");
        console.log("Profile exists:", !!profile);
        console.log("Session exists:", !!session);
        console.log("Login success state:", loginSuccess);
        
        if (session && !profile) {
          console.log("Profile still not loaded after timeout, redirecting to default route");
          setIsLoading(false);
          navigate("/dashboard", { replace: true });
        } else {
          console.log("Profile is loaded or no session, no need for fallback redirection");
        }
      }, 3000); // 3 seconds timeout
      
    } catch (err: any) {
      console.error("Unexpected sign in error:", err);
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

      {loginSuccess && isLoading && (
        <div className="bg-primary/10 border border-primary/20 text-primary rounded-md p-3 mb-5 flex items-center">
          <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
          <span>Login successful! Redirecting to your dashboard...</span>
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
