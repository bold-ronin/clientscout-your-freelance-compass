import { useState, useEffect, createContext, useContext, type ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signInExistingUser: (email: string) => Promise<{ error: Error | null; isNewUser: boolean }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  verifyOtp: (email: string, token: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function getAuthErrorMessage(error: unknown) {
  const authError = error as (Error & { status?: number; code?: string; cause?: unknown }) | null;
  const cause = authError?.cause && typeof authError.cause === 'object'
    ? authError.cause as { message?: unknown; code?: unknown; name?: unknown }
    : null;
  const message = [authError?.message, authError?.code, authError?.name, cause?.message, cause?.code, cause?.name]
    .filter((detail): detail is string => typeof detail === 'string')
    .join(' ')
    .toLowerCase();

  if (authError?.status === 429 || /rate.?limit|too many requests|over_email_send_rate_limit/.test(message)) {
    return 'Too many attempts. Wait a little before requesting another sign-in link.';
  }
  if (/email_not_confirmed|email not confirmed/.test(message)) {
    return 'Confirm your email using the latest link we sent, then try again.';
  }
  if (/invalid login credentials|invalid email or password|user not found/.test(message)) {
    return 'We could not sign you in with those details. Check your email and try again.';
  }
  if (error instanceof TypeError || /failed to fetch|typeerror|fetcherror|networkerror|network request failed|enotfound|econn|internetdisconnected/.test(message)) {
    return 'We could not reach the sign-in service. Check your connection and confirm the Supabase project is active and its URL is correct.';
  }
  if (/email_address_invalid|invalid email/.test(message)) {
    return 'Enter a valid email address and try again.';
  }
  return 'Sign-in could not be completed right now. Please try again in a moment.';
}

function asError(error: unknown) {
  if (error instanceof Error) return error;
  if (typeof error === 'string') return new Error(error);

  if (error && typeof error === 'object') {
    const value = error as {
      name?: unknown;
      message?: unknown;
      status?: unknown;
      code?: unknown;
      cause?: unknown;
    };
    const cause = value.cause && typeof value.cause === 'object'
      ? value.cause as { message?: unknown; code?: unknown; name?: unknown }
      : null;
    const details = [value.name, value.message, cause?.name, cause?.message, value.code, cause?.code]
      .filter((detail): detail is string => typeof detail === 'string' && detail.length > 0);
    const normalized = new Error(details.join(' ') || 'Sign-in request failed');
    if (typeof value.name === 'string') normalized.name = value.name;
    if (typeof value.status === 'number') Object.assign(normalized, { status: value.status });
    return normalized;
  }

  return new Error('Sign-in request failed');
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let receivedAuthEvent = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      receivedAuthEvent = true;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    void supabase.auth.getSession()
      .then(({ data: { session: currentSession }, error }) => {
        if (!active) return;
        if (error) console.error('[v0] Could not restore auth session:', error.message);
        if (!receivedAuthEvent) {
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
        }
      })
      .catch((error: unknown) => {
        if (active) console.error('[v0] Could not restore auth session:', getAuthErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInExistingUser = async (email: string): Promise<{ error: Error | null; isNewUser: boolean }> => {
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: import.meta.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth`,
          shouldCreateUser: true,
        },
      });
      return { error: error ?? null, isNewUser: false };
    } catch (error) {
      return { error: asError(error), isNewUser: false };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: import.meta.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth` },
      });
      return { error: error ?? null };
    } catch (error) {
      return { error: asError(error) };
    }
  };

  const verifyOtp = async (email: string, token: string) => {
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: token.trim(),
        type: 'email',
      });
      return { error: error ?? null };
    } catch (error) {
      return { error: asError(error) };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) console.error('[v0] Sign-out request failed:', error.message);
    } catch (error) {
      console.error('[v0] Sign-out request failed:', getAuthErrorMessage(error));
    } finally {
      setUser(null);
      setSession(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signInExistingUser, signInWithGoogle, verifyOtp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
