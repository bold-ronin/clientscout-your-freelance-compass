import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Search, Zap, ArrowRight } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'Perfect for getting started',
    features: [
      '2 AI lead scans per day',
      'AI match scoring & proposals',
      'AI freelance chat assistant',
      'All freelance platforms',
    ],
    cta: 'Get Started',
    popular: false,
    comingSoon: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    description: 'Best for active freelancers',
    features: [
      'Unlimited daily AI lead scans',
      'Advanced AI matching',
      'All platform scans',
      'AI-generated proposals',
      'Priority support',
      'Real-time notifications',
    ],
    cta: 'Upgrade to Pro',
    popular: true,
    comingSoon: false,
  },
  {
    name: 'Enterprise',
    price: '$99',
    period: '/month',
    description: 'For agencies & teams',
    features: [
      'Everything in Pro',
      'Team collaboration',
      'Custom integrations',
      'Dedicated account manager',
      'API access',
      'White-label options',
    ],
    cta: 'Coming Soon',
    popular: false,
    comingSoon: true,
  },
];

export default function Pricing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handlePlanClick = (plan: (typeof plans)[number]) => {
    if (plan.comingSoon) return;
    if (user) {
      navigate(plan.name === 'Pro' ? '/billing' : '/dashboard');
    } else {
      navigate('/auth');
    }
  };

  return (
    <>
      <Helmet>
        <title>Pricing - ClientScout</title>
        <meta
          name="description"
          content="Choose the perfect plan for your freelance business. Start free or unlock unlimited leads with Pro."
        />
      </Helmet>

      <div className="min-h-screen bg-background overflow-hidden">
        {/* Animated background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] animate-float" />
          <div
            className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[80px] animate-float"
            style={{ animationDelay: '1.5s' }}
          />
        </div>

        {/* Header */}
        <header className="relative z-10 container mx-auto px-4 py-6">
          <nav className="flex items-center justify-between">
            <div
              className="flex items-center gap-3 group cursor-pointer"
              onClick={() => navigate('/')}
            >
              <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300">
                <Search className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">ClientScout</span>
            </div>

            <Button
              onClick={() => navigate(user ? '/dashboard' : '/auth')}
              variant="outline"
              className="hover:bg-primary hover:text-primary-foreground transition-all duration-300"
            >
              {user ? 'Dashboard' : 'Sign In'}
            </Button>
          </nav>
        </header>

        {/* Main Content */}
        <main className="relative z-10 container mx-auto px-4 py-16">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary mb-6">
              <Zap className="w-4 h-4" />
              <span>Simple, Transparent Pricing</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight mb-4">
              Choose Your <span className="gradient-text">Plan</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Start free and scale as you grow. No hidden fees, cancel anytime.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative glass border-2 transition-all duration-300 flex flex-col justify-between ${
                  plan.comingSoon
                    ? 'opacity-60 border-border/50'
                    : plan.popular
                    ? 'border-primary shadow-xl shadow-primary/10 hover:scale-[1.02]'
                    : 'border-border/50 hover:scale-[1.02]'
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gradient-primary">
                    Most Popular
                  </Badge>
                )}

                {plan.comingSoon && (
                  <Badge
                    variant="secondary"
                    className="absolute top-4 right-4 border border-border bg-muted text-muted-foreground"
                  >
                    Soon
                  </Badge>
                )}

                <div>
                  <CardHeader className="text-center pb-2">
                    <CardTitle className="font-display text-2xl">{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="text-center pb-6">
                    <div className="mb-6">
                      <span className="text-5xl font-display font-bold">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>
                    <ul className="space-y-3 text-left">
                      {plan.features.map((feature, j) => (
                        <li key={j} className="flex items-center gap-3">
                          <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Check className="w-3 h-3 text-primary" />
                          </div>
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </div>

                <CardFooter>
                  <Button
                    disabled={plan.comingSoon}
                    className={`w-full h-12 ${
                      plan.comingSoon
                        ? 'opacity-60 cursor-not-allowed'
                        : plan.popular
                        ? 'gradient-primary'
                        : ''
                    }`}
                    variant={plan.popular ? 'default' : 'outline'}
                    onClick={() => handlePlanClick(plan)}
                  >
                    {plan.cta}
                    {!plan.comingSoon && <ArrowRight className="w-4 h-4 ml-2" />}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* FAQ / Trust Section */}
          <div className="mt-20 text-center">
            <p className="text-muted-foreground mb-4">
              Trusted by freelancers worldwide
            </p>
            <div className="flex flex-wrap justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                <span>Free daily scans included</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                <span>Cancel anytime</span>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 container mx-auto px-4 py-8 border-t border-border/50 mt-16">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 gradient-primary rounded-lg flex items-center justify-center">
                <Search className="w-3 h-3 text-primary-foreground" />
              </div>
              <span className="font-medium">ClientScout</span>
            </div>
            <p>© {new Date().getFullYear()} ClientScout. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </>
  );
}
