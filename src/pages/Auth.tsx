import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, getAuthErrorMessage } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Check, Loader2, Mail, Search, ShieldCheck, Sparkles } from 'lucide-react';

type AuthStep = 'email' | 'otp' | 'collect-name';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [otp, setOtp] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<AuthStep>('email');
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const { user, signInExistingUser, signInWithGoogle, verifyOtp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => setResendCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    let active = true;

    const checkProfileAndRedirect = async () => {
      if (!user) return;
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .maybeSingle();
        if (!active) return;
        if (error) console.error('[v0] Could not load profile after sign-in:', error.message);

        const hasName = Boolean(profile?.full_name?.trim());
        const metadataName = user.user_metadata?.full_name;
        if (!hasName && !metadataName?.trim()) setStep('collect-name');
        else navigate('/dashboard', { replace: true });
      } catch (error) {
        console.error('[v0] Could not load profile after sign-in:', getAuthErrorMessage(error));
        if (active) {
          if (user.user_metadata?.full_name?.trim()) navigate('/dashboard', { replace: true });
          else setStep('collect-name');
        }
      }
    };

    void checkProfileAndRedirect();
    return () => { active = false; };
  }, [user, navigate]);

  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setErrorMessage('Enter your email address to continue.');
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await signInExistingUser(normalizedEmail);
      if (error) throw error;
      setEmail(normalizedEmail);
      setStep('otp');
      setResendCooldown(45);
      toast.success('Your sign-in link is on its way.');
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setErrorMessage('');
    setIsLoading(true);
    try {
      const { error } = await signInExistingUser(email);
      if (error) throw error;
      setResendCooldown(45);
      setOtp('');
      toast.success('A fresh sign-in link is on its way.');
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      setErrorMessage('Enter the complete 6-digit code from your email.');
      return;
    }
    setErrorMessage('');
    setIsVerifying(true);
    try {
      const { error } = await verifyOtp(email, otp);
      if (error) throw error;
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
      setOtp('');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSaveName = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fullName.trim()) {
      setErrorMessage('Enter your name to finish setting up your profile.');
      return;
    }
    setErrorMessage('');
    setIsLoading(true);
    try {
      const name = fullName.trim();
      const { error: updateError } = await supabase.auth.updateUser({ data: { full_name: name } });
      if (updateError) throw updateError;
      if (user) {
        const { error: profileError } = await supabase.from('profiles').upsert(
          { id: user.id, full_name: name, email: user.email },
          { onConflict: 'id' },
        );
        if (profileError) {
          console.error('[v0] Profile row could not be saved:', profileError.message);
          toast.message('Your name was saved to your account. You can finish profile details later.');
        }
      }
      if (!user) toast.success('Your profile is ready.');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setErrorMessage(`We could not save your account details. ${getAuthErrorMessage(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setIsLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setErrorMessage(getAuthErrorMessage(error));
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setStep('email');
    setOtp('');
    setErrorMessage('');
    setResendCooldown(0);
  };

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(440px,0.88fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-foreground px-10 py-9 text-background lg:flex lg:flex-col lg:justify-between xl:px-16">
        <a href="/" className="flex w-fit items-center gap-3 text-background" aria-label="ClientScout home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Search className="size-5" aria-hidden="true" /></span>
          <span className="font-display text-lg font-semibold tracking-tight">ClientScout</span>
        </a>
        <div className="relative z-10 max-w-xl pb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-background/15 px-3 py-1.5 text-xs font-medium text-background/70"><Sparkles className="size-3.5 text-primary" aria-hidden="true" /> A sharper freelance search</span>
          <h1 className="mt-7 font-display text-5xl font-semibold leading-[1.08] tracking-[-0.04em] xl:text-6xl">Spend less time searching. Find work that fits.</h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-background/65">A focused place to discover promising clients, understand the opportunity, and make your next move with confidence.</p>
          <div className="mt-9 flex flex-col gap-4 text-sm text-background/80">
            <p className="flex items-center gap-3"><Check className="size-4 text-primary" aria-hidden="true" /> Relevant leads, not endless noise</p>
            <p className="flex items-center gap-3"><Check className="size-4 text-primary" aria-hidden="true" /> Proposal support that keeps your voice</p>
            <p className="flex items-center gap-3"><Check className="size-4 text-primary" aria-hidden="true" /> One calm workspace for your pipeline</p>
          </div>
        </div>
        <p className="text-xs text-background/45">Built for independent work.</p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-12 xl:px-20">
        <div className="flex items-center justify-between lg:justify-end">
          <a href="/" className="flex items-center gap-2.5 lg:hidden" aria-label="ClientScout home">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Search className="size-4" aria-hidden="true" /></span>
            <span className="font-display font-semibold">ClientScout</span>
          </a>
          <a href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">Back to home</a>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <div className="mb-8">
            <span className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Mail className="size-5" aria-hidden="true" /></span>
            <p className="text-sm font-semibold uppercase tracking-[0.13em] text-primary">{step === 'otp' ? 'Check your inbox' : step === 'collect-name' ? 'One last step' : 'Welcome to ClientScout'}</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{step === 'otp' ? 'Your sign-in link is on its way.' : step === 'collect-name' ? 'What should we call you?' : 'Let’s find your next client.'}</h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              {step === 'otp' ? <>We sent an email to <span className="font-medium text-foreground">{email}</span>. Use its sign-in link, or enter the 6-digit code if your email includes one.</> : step === 'collect-name' ? 'Add your name to finish setting up your workspace.' : 'Enter your email and we’ll send you a secure, one-time sign-in link.'}
            </p>
          </div>

          {errorMessage && <div role="alert" className="mb-5 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-relaxed text-foreground">{errorMessage}</div>}

          {step === 'email' && (
            <div className="flex flex-col gap-5">
              <form onSubmit={handleEmailSubmit} className="flex flex-col gap-3">
                <label htmlFor="email" className="text-sm font-medium">Email address</label>
                <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 rounded-xl bg-card px-4" disabled={isLoading} required />
                <Button type="submit" className="mt-2 h-12 rounded-xl" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <>Continue with email <ArrowRight className="ml-2 size-4" data-icon="inline-end" /></>}
                </Button>
              </form>
              <div className="flex items-center gap-4 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
              <Button variant="outline" className="h-12 rounded-xl bg-card" onClick={handleGoogleSignIn} disabled={isLoading}>
                <svg className="mr-2 size-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </Button>
              <p className="mt-2 flex items-center justify-center gap-2 text-center text-xs leading-relaxed text-muted-foreground"><ShieldCheck className="size-4 shrink-0" aria-hidden="true" /> We’ll only use your email to secure your account.</p>
            </div>
          )}

          {step === 'otp' && (
            <div className="flex flex-col items-center gap-6">
              <InputOTP maxLength={6} value={otp} onChange={setOtp} aria-label="6-digit email verification code">
                <InputOTPGroup>
                  {Array.from({ length: 6 }, (_, index) => <InputOTPSlot key={index} index={index} />)}
                </InputOTPGroup>
              </InputOTP>
              <Button className="h-12 w-full rounded-xl" onClick={handleVerifyOtp} disabled={isVerifying || otp.length !== 6}>
                {isVerifying ? <Loader2 className="mr-2 size-4 animate-spin" /> : <>Verify code <ArrowRight className="ml-2 size-4" data-icon="inline-end" /></>}
              </Button>
              <div className="flex w-full flex-col items-center gap-2 text-sm">
                <button type="button" onClick={handleResend} disabled={resendCooldown > 0 || isLoading} className="font-medium text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground">{resendCooldown > 0 ? `Send another link in ${resendCooldown}s` : 'Send another sign-in link'}</button>
                <button type="button" onClick={handleBack} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" aria-hidden="true" /> Use a different email</button>
              </div>
            </div>
          )}

          {step === 'collect-name' && (
            <form onSubmit={handleSaveName} className="flex flex-col gap-4">
              <label htmlFor="full-name" className="text-sm font-medium">Full name</label>
              <Input id="full-name" name="name" autoComplete="name" placeholder="Your name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="h-12 rounded-xl bg-card px-4" disabled={isLoading} required autoFocus />
              <Button type="submit" className="h-12 rounded-xl" disabled={isLoading || !fullName.trim()}>{isLoading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <>Finish setup <ArrowRight className="ml-2 size-4" data-icon="inline-end" /></>}</Button>
            </form>
          )}
        </div>
        <p className="pb-2 text-center text-xs text-muted-foreground">By continuing, you agree to use ClientScout responsibly.</p>
      </section>
    </main>
  );
}
