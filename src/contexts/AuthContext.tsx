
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
      // Not async: awaiting a Supabase call in here can hang every later query
      (event, newSession) => {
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
          
          // Load the profile after the callback has returned
          setTimeout(async () => {
            try {
              const profile = await getUserProfile(newSession.user.id);
              console.log("Profile retrieved on auth change:", profile);
              setProfile(profile);
            } catch (error) {
              console.error("Error retrieving user profile:", error);
              setProfile(null);
            }
            setLoading(false);
          }, 0);
          return;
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

      // For an email that already has an account, Supabase reports success with no identities
      // and sends nothing. Say so, or the person waits for an email that never comes.
      if (data.user && data.user.identities?.length === 0) {
        const exists = new Error("This email already has an account. Log in, or reset your password from the log in page.");
        toast({ title: "Sign up failed", description: exists.message, variant: "destructive" });
        return { error: exists };
      }

      console.log("Sign up successful, data:", data);
      
      toast({
        title: "Account created",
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
        title: "Signed in",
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
      const { error } = await supabase.auth.signOut();
      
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
      
      // Double-check local storage to ensure session is gone
      localStorage.removeItem('supabase.auth.token');
      
      // Force reload Auth state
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
