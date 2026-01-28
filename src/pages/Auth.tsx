import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { toast } from 'sonner';
import { Mail, Loader2, Search, ArrowLeft } from 'lucide-react';

type AuthStep = 'email' | 'otp' | 'collect-name';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<AuthStep>('email');
  const [isNewUser, setIsNewUser] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const { user, signInExistingUser, signUpNewUser, signInWithGoogle, verifyOtp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    const checkProfileAndRedirect = async () => {
      if (!user) return;
      
      // Check if user has a full_name in profiles table
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();
      
      const hasName = profile?.full_name && profile.full_name.trim() !== '';
      const metaHasName = user.user_metadata?.full_name && user.user_metadata.full_name.trim() !== '';
      
      if (!hasName && !metaHasName) {
        // New user without name - show collect-name step
        setStep('collect-name');
      } else {
        navigate('/dashboard');
      }
    };
    
    checkProfileAndRedirect();
  }, [user, navigate]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    
    setIsLoading(true);
    const { error, isNewUser: newUser } = await signInExistingUser(email);
    
    if (newUser) {
      // New user - sign them up and send OTP
      setIsNewUser(true);
      const { error: signUpError } = await signUpNewUser(email);
      setIsLoading(false);
      
      if (signUpError) {
        toast.error(signUpError.message);
      } else {
        setStep('otp');
        setResendCooldown(60);
        toast.success('Check your email for the magic link or enter the 6-digit code!');
      }
    } else if (error) {
      setIsLoading(false);
      toast.error(error.message);
    } else {
      // Existing user - OTP sent
      setIsLoading(false);
      setIsNewUser(false);
      setStep('otp');
      setResendCooldown(60);
      toast.success('Check your email for the magic link or enter the 6-digit code!');
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    
    setIsLoading(true);
    let result;
    if (isNewUser) {
      result = await signUpNewUser(email);
    } else {
      result = await signInExistingUser(email);
    }
    setIsLoading(false);
    
    if (result.error) {
      toast.error(result.error.message);
    } else {
      setResendCooldown(60);
      setOtp('');
      toast.success('New code sent!');
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      toast.error('Please enter the complete 6-digit code');
      return;
    }

    setIsVerifying(true);
    const { error } = await verifyOtp(email, otp);
    setIsVerifying(false);

    if (error) {
      toast.error(error.message);
      setOtp('');
    }
    // Navigation will be handled by the useEffect when user state updates
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Please enter your full name');
      return;
    }

    setIsLoading(true);
    try {
      // Update user metadata
      const { error: updateError } = await supabase.auth.updateUser({
        data: { full_name: fullName.trim() }
      });

      if (updateError) throw updateError;

      // Also update the profiles table
      if (user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert(
            {
              id: user.id,
              full_name: fullName.trim(),
              email: user.email,
            },
            { onConflict: 'id' }
          );
        
        if (profileError) {
          console.error('Profile update error:', profileError);
        }
      }

      toast.success('Welcome to ClientScout!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      toast.error(error.message);
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setStep('email');
    setOtp('');
    setResendCooldown(0);
    setIsNewUser(false);
    setFullName('');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-accent/10 rounded-full blur-3xl" />
      </div>
      
      <Card className="w-full max-w-md relative glass animate-fade-in">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
            <Search className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-3xl font-display font-bold">ClientScout</CardTitle>
            <CardDescription className="text-base mt-2">
              {step === 'collect-name' 
                ? 'Complete your profile' 
                : 'Find high-quality freelance leads with AI'}
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {step === 'collect-name' && (
            <div className="space-y-6 py-4">
              <div className="text-center">
                <h3 className="font-semibold text-lg">Welcome!</h3>
                <p className="text-muted-foreground mt-1">
                  One last step - please enter your name.
                </p>
              </div>

              <form onSubmit={handleSaveName} className="space-y-4">
                <div className="space-y-2">
                  <Input
                    type="text"
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-12"
                    disabled={isLoading}
                    autoFocus
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 gradient-primary"
                  disabled={isLoading || !fullName.trim()}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'Get Started'
                  )}
                </Button>
              </form>
            </div>
          )}

          {step === 'otp' && (
            <div className="text-center space-y-6 py-4">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Check your email</h3>
                <p className="text-muted-foreground mt-1">
                  We sent a magic link to <strong>{email}</strong>
                </p>
                <p className="text-muted-foreground text-sm mt-2">
                  Click the link or enter the 6-digit code below
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={setOtp}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <Button
                  onClick={handleVerifyOtp}
                  className="w-full h-12 gradient-primary"
                  disabled={isVerifying || otp.length !== 6}
                >
                  {isVerifying ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'Verify Code'
                  )}
                </Button>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  variant="ghost"
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || isLoading}
                  className="text-sm"
                >
                  {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend code'}
                </Button>
                <Button
                  variant="link"
                  onClick={handleBack}
                  className="text-muted-foreground"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Use a different email
                </Button>
              </div>
            </div>
          )}

          {step === 'email' && (
            <>
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12"
                    disabled={isLoading}
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 gradient-primary"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Mail className="w-5 h-5 mr-2" />
                      Continue with Email
                    </>
                  )}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full h-12"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
