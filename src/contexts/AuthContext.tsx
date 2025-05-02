
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { UserProfile, getUserProfile } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

interface AuthContextProps {
  user: User | null;
  profile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, userData: Partial<UserProfile>) => Promise<{error: any | null}>;
  signIn: (email: string, password: string) => Promise<{error: any | null}>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    console.log("AuthProvider initialized with supabase client:", {
      isSupabaseInitialized: !!supabase
    });

    // Fetch the current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log("Initial session check:", session ? "Session found" : "No session");
      setSession(session);
      setUser(session?.user || null);
      
      if (session?.user) {
        getUserProfile(session.user.id).then(profile => {
          console.log("Retrieved user profile:", profile);
          setProfile(profile);
        });
      }
      
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("Auth state changed:", event, session ? "Session present" : "No session");
        setSession(session);
        setUser(session?.user || null);
        
        if (session?.user) {
          const profile = await getUserProfile(session.user.id);
          console.log("Profile retrieved on auth change:", profile);
          setProfile(profile);
        } else {
          setProfile(null);
        }
        
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Helper function to create a profile after signup
  const createUserProfile = async (userId: string, userData: Partial<UserProfile>) => {
    console.log("Creating user profile for:", userId, userData);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          full_name: userData.full_name,
          role: userData.role,
          email: userData.email
        });
      
      if (error) {
        console.error("Error creating profile:", error.message);
        return { error };
      }
      
      console.log("Profile created successfully");
      return { error: null };
    } catch (error: any) {
      console.error("Unexpected error creating profile:", error);
      return { error };
    }
  };

  const signUp = async (email: string, password: string, userData: Partial<UserProfile>) => {
    try {
      console.log("Starting sign up process for:", email);
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: userData.full_name,
            role: userData.role
          }
        }
      });

      if (error) {
        console.error("Sign up error:", error.message);
        toast({
          title: "Sign up failed",
          description: error.message,
          variant: "destructive",
        });
        return { error };
      }

      console.log("Sign up successful, data:", data);
      
      if (data.user) {
        // Create a profile record in the profiles table
        const profileResult = await createUserProfile(data.user.id, {
          ...userData,
          email: email
        });
        
        if (profileResult.error) {
          console.error("Failed to create profile:", profileResult.error);
          toast({
            title: "Profile creation failed",
            description: "Your account was created but we couldn't set up your profile. Please contact support.",
            variant: "destructive",
          });
          // Continue with success message since the user was created
        }
      }
      
      toast({
        title: "Sign up successful!",
        description: "Please check your email to confirm your account.",
      });

      return { error: null };
    } catch (error: any) {
      console.error("Unexpected sign up error:", error);
      toast({
        title: "Sign up failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log("Starting sign in process for:", email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Sign in error:", error.message);
        toast({
          title: "Sign in failed",
          description: error.message,
          variant: "destructive",
        });
        return { error };
      }

      console.log("Sign in successful, session established:", !!data.session);
      
      toast({
        title: "Welcome back!",
        description: "You have successfully signed in.",
      });

      return { error: null };
    } catch (error: any) {
      console.error("Unexpected sign in error:", error);
      toast({
        title: "Sign in failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      return { error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setSession(null);
    
    toast({
      title: "Signed out",
      description: "You have been signed out successfully.",
    });
  };

  const value = {
    user,
    profile,
    session,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
