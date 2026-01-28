import { useState, useEffect, createContext, useContext, type ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signInExistingUser: (email: string) => Promise<{ error: Error | null; isNewUser: boolean }>;
  signUpNewUser: (email: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  verifyOtp: (email: string, token: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Try to sign in existing user - returns isNewUser: true if user doesn't exist
  const signInExistingUser = async (email: string): Promise<{ error: Error | null; isNewUser: boolean }> => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        shouldCreateUser: false,
      },
    });

    console.log('signInExistingUser error:', error?.message);

    // When shouldCreateUser is false and user doesn't exist, Supabase returns an error
    if (error) {
      const errorMessage = error.message.toLowerCase();
      console.log('Error message (lowercase):', errorMessage);
      
      // These errors indicate user doesn't exist
      if (
        errorMessage.includes('signups not allowed') ||
        errorMessage.includes('user not found') ||
        errorMessage.includes('otp disabled') ||
        errorMessage.includes('unable to validate') ||
        errorMessage.includes('for this instance') ||
        errorMessage.includes('not allowed for otp') ||
        errorMessage.includes('no user found')
      ) {
        console.log('Detected as new user');
        return { error: null, isNewUser: true };
      }
      return { error, isNewUser: false };
    }

    console.log('Existing user - OTP sent');
    return { error: null, isNewUser: false };
  };

  // Sign up new user (name will be collected after OTP verification)
  const signUpNewUser = async (email: string): Promise<{ error: Error | null }> => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        shouldCreateUser: true,
      },
    });

    return { error };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    return { error };
  };

  const verifyOtp = async (email: string, token: string) => {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    return { error };
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut({ scope: 'local' });
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Sign out error:', error);
      // Force clear state even on error
      setUser(null);
      setSession(null);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      loading, 
      signInExistingUser, 
      signUpNewUser, 
      signInWithGoogle, 
      verifyOtp, 
      signOut 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
