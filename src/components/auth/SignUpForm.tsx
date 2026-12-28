
import React, { useEffect, useState } from "react";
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
import { UserRole } from "@/lib/supabase";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import SignupSuccessDialog from "./SignupSuccessDialog";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  fullName: z.string().min(2, {
    message: "Full name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
  confirmPassword: z.string(),
  role: z.enum(["salon_owner", "hairdresser"], {
    required_error: "Please select a role.",
  }),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "The passwords do not match.",
});

export default function SignUpForm() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  
  useEffect(() => {
    // Check Supabase authentication configuration
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      console.log("Supabase auth integration check:", {
        isSupabaseInitialized: !!supabase,
        sessionData: data.session
      });
    };
    
    checkSession();
  }, []);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "hairdresser",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log("Submitting sign-up form with values:", { ...values, password: "***", confirmPassword: "***" });
    
    const { error } = await signUp(values.email, values.password, {
      full_name: values.fullName,
      role: values.role as UserRole,
    });

    if (error) {
      console.error("Sign-up error:", error);
      toast({
        title: "Sign-up failed",
        description: error.message || "There was an error creating your account.",
        variant: "destructive",
      });
    } else {
      console.log("Sign-up successful, showing success dialog");
      // Show success dialog
      setIsSuccessDialogOpen(true);
    }
  };

  const handleCloseSuccessDialog = () => {
    setIsSuccessDialogOpen(false);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 p-6 sm:p-8">
      <div className="text-center">
        <h1 className="text-2xl font-medium">Create an account</h1>
        <p className="text-muted-foreground mt-2">
          For salon owners and hairdressers
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" {...field} />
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
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="At least 8 characters" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm password</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" placeholder="Type it again" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>I am a</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="salon_owner">Salon owner</SelectItem>
                    <SelectItem value="hairdresser">Hairdresser</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Creating account" : "Create account"}
          </Button>
        </form>
      </Form>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <a href="/auth/login" className="text-accent font-medium hover:underline">
            Log in
          </a>
        </p>
      </div>

      {/* Success Dialog */}
      <SignupSuccessDialog 
        isOpen={isSuccessDialogOpen} 
        onClose={handleCloseSuccessDialog} 
      />
    </div>
  );
}
