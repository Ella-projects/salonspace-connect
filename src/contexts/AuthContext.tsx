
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

  const fetchProfile = async (userId: string) => {
    if (!userId) {
      console.error("Attempted to fetch profile with no user ID");
      return null;
    }

    try {
      console.log("Explicitly fetching profile for user:", userId);
      const profileData = await getUserProfile(userId);
      console.log("Profile fetch result:", profileData);
      
      if (profileData) {
        setProfile(profileData);
        return profileData;
      } else {
        console.warn("Failed to fetch profile data for user:", userId);
        return null;
      }
    } catch (err) {
      console.error("Error in fetchProfile function:", err);
      return null;
    }
  };

  useEffect(() => {
    console.log("AuthProvider initialized with supabase client:", {
      isSupabaseInitialized: !!supabase
    });

    // Listen for auth changes first
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("Auth state changed:", event, session ? "Session present" : "No session");
        setSession(session);
        setUser(session?.user || null);
        
        if (session?.user) {
          try {
            console.log("Fetching profile for user:", session.user.id);
            const profile = await getUserProfile(session.user.id);
            console.log("Profile retrieved on auth change:", profile);
            if (profile) {
              setProfile(profile);
            } else {
              console.error("Failed to get profile: Profile is null");
              // Try again after a short delay
              setTimeout(async () => {
                console.log("Retrying profile fetch after delay");
                const retryProfile = await getUserProfile(session.user.id);
                if (retryProfile) {
                  console.log("Retry successful, setting profile:", retryProfile);
                  setProfile(retryProfile);
                } else {
                  console.error("Retry failed, still no profile");
                }
              }, 1000);
            }
          } catch (err) {
            console.error("Error fetching profile on auth change:", err);
          }
        } else {
          console.log("No user in session, setting profile to null");
          setProfile(null);
        }
        
        setLoading(false);
      }
    );

    // Then check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log("Initial session check:", session ? "Session found" : "No session");
      setSession(session);
      setUser(session?.user || null);
      
      if (session?.user) {
        console.log("Initial profile fetch for user:", session.user.id);
        fetchProfile(session.user.id);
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

      console.log("Sign up successful, data:", data);
      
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
      
      // Get the user profile immediately after successful sign in
      if (data.session?.user) {
        try {
          console.log("Fetching profile after sign in for user:", data.session.user.id);
          const profile = await fetchProfile(data.session.user.id);
          console.log("Profile retrieved after sign in:", profile);
        } catch (err) {
          console.error("Error fetching profile after sign in:", err);
        }
      }
      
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
