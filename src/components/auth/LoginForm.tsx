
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

  // Enhanced redirect logic: checks both profile and session
  useEffect(() => {
    // Debug output to help troubleshoot redirection
    console.log("Auth state update - Session:", !!session, "Profile:", profile);
    
    if (session && profile) {
      console.log("Redirecting based on role:", profile.role);
      
      if (profile.role === "salon_owner") {
        navigate("/salon-owner", { replace: true });
        toast({
          title: "Logged in",
          description: "You've been logged in as a salon owner.",
        });
      } else if (profile.role === "hairdresser") {
        navigate("/hairdresser", { replace: true });
        toast({
          title: "Logged in",
          description: "You've been logged in as a hairdresser.",
        });
      } else {
        console.warn("Unknown user role:", profile.role);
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
        return;
      }

      // Auth was successful - now we wait for the profile to be loaded
      // The redirection will happen in the useEffect above
      console.log("Login successful, waiting for profile to be set");
      
      // No need to manually navigate here as the useEffect will handle it
    } catch (err: any) {
      console.error("Unexpected login error:", err);
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full p-6 sm:p-8">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-medium">Log in</h1>
        <p className="text-muted-foreground mt-2">
          Use your Beauty Connect account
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
                  Email
                </FormLabel>
                <FormControl>
                  <Input type="email" {...field} className="h-11" />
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
                  Password
                </FormLabel>
                <FormControl>
                  <Input type="password" {...field} className="h-11" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="text-right">
            <Link to="/auth/forgot-password" className="text-sm font-medium text-accent hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full h-11 bg-accent hover:bg-accent/90" disabled={isLoading}>
            {isLoading ? "Logging in" : "Log in"}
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
