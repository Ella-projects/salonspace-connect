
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

    // Set up auth state listener FIRST (before checking session)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        console.log("Auth state changed:", event, newSession ? "Session present" : "No session");
        
        if (event === 'SIGNED_OUT') {
          // Clear all session data
          setSession(null);
          setUser(null);
          setProfile(null);
          console.log("Session cleared after sign out");
        } else if (newSession?.user) {
          // Only set session and user if we have a valid user
          setSession(newSession);
          setUser(newSession.user);
          
          try {
            const profile = await getUserProfile(newSession.user.id);
            console.log("Profile retrieved on auth change:", profile);
            setProfile(profile);
          } catch (error) {
            console.error("Error retrieving user profile:", error);
            setProfile(null);
          }
        } else {
          // No user in the session, consider as unauthenticated
          setSession(null);
          setUser(null);
          setProfile(null);
        }
        
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      console.log("Initial session check:", initialSession ? "Session found" : "No session");
      
      if (initialSession?.user) {
        setSession(initialSession);
        setUser(initialSession.user);
        
        getUserProfile(initialSession.user.id).then(profile => {
          console.log("Retrieved user profile:", profile);
          setProfile(profile);
        }).catch(error => {
          console.error("Error retrieving initial user profile:", error);
          setProfile(null);
        });
      } else {
        // Ensure we clear any potentially invalid session data
        setSession(null);
        setUser(null);
        setProfile(null);
      }
      
      setLoading(false);
    });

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
    console.log("Signing out user");
    
    try {
      // First clear local state
      setUser(null);
      setProfile(null);
      setSession(null);
      
      // Then call Supabase signOut
      const { error } = await supabase.auth.signOut({
        scope: 'global' // This ensures all sessions are terminated, not just the current one
      });
      
      if (error) {
        console.error("Error during sign out:", error);
        toast({
          title: "Sign out failed",
          description: "There was an issue signing you out: " + error.message,
          variant: "destructive",
        });
        return;
      }
      
      // Successfully signed out
      console.log("Successfully signed out");
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
      
      // Remove all auth-related items from localStorage
      localStorage.removeItem('supabase.auth.token');
      
      // Clear any other auth-related items that might be causing issues
      const authKeysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.includes('supabase') || key.includes('auth'))) {
          authKeysToRemove.push(key);
        }
      }
      
      authKeysToRemove.forEach(key => {
        localStorage.removeItem(key);
        console.log(`Removed key from localStorage: ${key}`);
      });
      
      // Force reload to ensure all auth state is completely cleared
      window.location.href = '/';
    } catch (err) {
      console.error("Unexpected error during sign out:", err);
      toast({
        title: "Sign out failed",
        description: "An unexpected error occurred while signing out.",
        variant: "destructive",
      });
    }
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
