import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, CreditCard, Check, Sparkles, Zap, Shield } from 'lucide-react';

interface Profile {
  plan: string | null;
}

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for getting started',
    features: [
      '10 leads per month',
      'Basic AI proposals',
      'Email support',
    ],
    current: true,
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month',
    description: 'For serious freelancers',
    features: [
      'Unlimited leads',
      'Advanced AI proposals',
      'Priority support',
      'Custom keywords',
      'All platforms',
    ],
    highlighted: true,
  },
];

export default function Billing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

   const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('plan')
        .eq('id', user?.id)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
    } catch (error: any) {
      console.error('Error fetching profile:', error);
    } finally {
      setProfileLoading(false);
    }
  };

   const CHECKOUT_URL = import.meta.env.VITE_CHECKOUT_URL || '';

  const handleUpgrade = () => {
    if (!user) return;
    if (!CHECKOUT_URL) {
      toast.error('Checkout link not configured yet. Add VITE_CHECKOUT_URL in Vercel.');
      return;
    }

    const checkout = new URL(CHECKOUT_URL);
    checkout.searchParams.set('checkout[email]', user.email || '');
    checkout.searchParams.set('checkout[custom][user_id]', user.id);
    window.open(checkout.toString(), '_blank', 'noopener,noreferrer');
  };

  if (loading || profileLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  const currentPlan = profile?.plan || 'free';


  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
        {/* Header */}
        <div>
          <p className="eyebrow">Membership &amp; usage</p>
          <h1 className="page-heading mt-2">Billing</h1>
          <p className="mt-2 text-muted-foreground">Manage your subscription and billing</p>
        </div>

        {/* Current Plan */}
        <Card className="glass border-2 border-primary/20">
          <CardContent className="p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold text-lg">Current Plan</h3>
                    <Badge variant={currentPlan === 'pro' ? 'default' : 'secondary'} className="capitalize">
                      {currentPlan}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {currentPlan === 'pro'
                      ? 'You have access to all premium features'
                      : 'Upgrade to unlock unlimited leads and advanced features'}
                  </p>
                </div>
              </div>
              {currentPlan === 'free' && (
                <Button onClick={handleUpgrade} className="gradient-primary">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Upgrade to Pro
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((plan) => {
            const isCurrent = plan.name.toLowerCase() === currentPlan;
            return (
              <Card
                key={plan.name}
                className={`glass ${plan.highlighted ? 'border-2 border-primary' : ''}`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-display">{plan.name}</CardTitle>
                    {plan.highlighted && (
                      <Badge className="gradient-primary">Popular</Badge>
                    )}
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <span className="text-4xl font-display font-bold">{plan.price}</span>
                    <span className="text-muted-foreground ml-2">{plan.period}</span>
                  </div>

                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-success" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full ${plan.highlighted && !isCurrent ? 'gradient-primary' : ''}`}
                    variant={isCurrent ? 'secondary' : plan.highlighted ? 'default' : 'outline'}
                    disabled={isCurrent}
                    onClick={handleUpgrade}
                  >
                    {isCurrent ? 'Current Plan' : `Upgrade to ${plan.name}`}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Features Comparison */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="font-display">Why Upgrade?</CardTitle>
            <CardDescription>Get more out of ClientScout with Pro</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Unlimited Leads</h4>
                  <p className="text-sm text-muted-foreground">
                    Get access to unlimited AI-matched leads every month
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Advanced AI</h4>
                  <p className="text-sm text-muted-foreground">
                    Better proposals with our most advanced AI models
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Priority Support</h4>
                  <p className="text-sm text-muted-foreground">
                    Get help faster with dedicated support channels
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
