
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
import LoadingState from "@/components/shared/LoadingState";

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(1, {
    message: "Please enter your password.",
  }),
});

export default function LoginForm() {
  const { signIn, profile, session, loading } = useAuth();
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

  // Debugging logs
  useEffect(() => {
    console.log("=== LoginForm Debug ===");
    console.log("Session exists:", !!session);
    console.log("Profile exists:", !!profile);
    console.log("Auth loading state:", loading);
    console.log("Local loading state:", isLoading);
    console.log("Login success state:", loginSuccess);
    
    // Debug redirect conditions
    const notRedirectingYet = {};
    if (!loginSuccess) notRedirectingYet['loginSuccess'] = "Login not marked successful";
    if (!session) notRedirectingYet['session'] = null;
    if (!profile) notRedirectingYet['profile'] = "No profile";
    
    if (Object.keys(notRedirectingYet).length > 0) {
      console.log("Not redirecting yet. Missing:", notRedirectingYet);
    }
    console.log("========================");
  }, [session, profile, loginSuccess, isLoading, loading]);

  // Simplified redirection logic - just check for session
  useEffect(() => {
    if (session && !loading) {
      console.log("Session detected, redirecting to dashboard");
      navigate("/dashboard", { replace: true });
    }
  }, [session, loading, navigate]);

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
      setLoginSuccess(true);
      // The redirect will happen automatically in the useEffect when session is set
      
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

      {loginSuccess && (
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

          <Button type="submit" className="w-full h-11" disabled={isLoading || loginSuccess}>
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
