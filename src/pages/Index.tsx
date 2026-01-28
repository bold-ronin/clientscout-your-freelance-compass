import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Search, Zap, Target, TrendingUp, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const features = [
    {
      icon: Zap,
      title: 'AI-Powered Scanning',
      description: 'Our AI agent continuously scans top freelance platforms to find opportunities that match your skills.',
      delay: '0ms',
    },
    {
      icon: Target,
      title: 'Smart Matching',
      description: 'Get a match score for each lead based on your keywords, preferred platforms, and budget range.',
      delay: '150ms',
    },
    {
      icon: TrendingUp,
      title: 'Auto Proposals',
      description: 'AI-generated proposals tailored to each job, ready to copy and submit in seconds.',
      delay: '300ms',
    },
  ];

  const benefits = [
    'Scan Upwork, Fiverr & more',
    'AI-generated proposals',
    'Match scoring algorithm',
    'Real-time notifications',
  ];

  return (
    <>
      <Helmet>
        <title>ClientScout - AI-Powered Freelance Lead Finder</title>
        <meta name="description" content="Find high-quality freelance leads with AI. ClientScout scans platforms, matches opportunities to your skills, and generates personalized proposals automatically." />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            "name": "ClientScout",
            "applicationCategory": "BusinessApplication",
            "description": "AI-powered freelance lead finder that scans platforms, matches opportunities, and generates proposals.",
            "operatingSystem": "Web",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            }
          })}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background overflow-hidden">
        {/* Animated background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] animate-float" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[80px] animate-float" style={{ animationDelay: '1.5s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        </div>

        {/* Header */}
        <header className="relative z-10 container mx-auto px-4 py-6">
          <nav className="flex items-center justify-between opacity-0 animate-fade-in-down" style={{ animationDelay: '100ms' }}>
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300">
                <Search className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">ClientScout</span>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                onClick={() => navigate('/pricing')}
                variant="ghost"
                className="hidden sm:inline-flex"
              >
                Pricing
              </Button>
              <Button 
                onClick={() => navigate('/auth')} 
                variant="outline"
                className="hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                Sign In
              </Button>
            </div>
          </nav>
        </header>

        {/* Hero */}
        <main className="relative z-10">
          <section className="container mx-auto px-4 py-16 md:py-28 text-center">
            <div className="max-w-4xl mx-auto">
              {/* Badge */}
              <div 
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary mb-8 opacity-0 animate-scale-in"
                style={{ animationDelay: '200ms' }}
              >
                <Zap className="w-4 h-4" />
                <span>AI-Powered Lead Discovery</span>
              </div>

              <h1 
                className="text-4xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight mb-6 opacity-0 animate-fade-in-up"
                style={{ animationDelay: '300ms' }}
              >
                Find{' '}
                <span className="gradient-text">High-Quality</span>
                <br />
                Freelance Leads with AI
              </h1>
              
              <p 
                className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto opacity-0 animate-fade-in-up"
                style={{ animationDelay: '450ms' }}
              >
                ClientScout uses AI to scan freelance platforms, match opportunities to your skills, 
                and generate personalized proposals—so you can focus on landing clients.
              </p>

              {/* CTA Buttons */}
              <div 
                className="flex flex-col sm:flex-row gap-4 justify-center mb-12 opacity-0 animate-fade-in-up"
                style={{ animationDelay: '600ms' }}
              >
                <Button 
                  size="lg" 
                  className="gradient-primary text-lg h-14 px-8 group animate-pulse-glow"
                  onClick={() => navigate('/auth')}
                >
                  Get Started Free
                  <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="text-lg h-14 px-8 hover:bg-secondary transition-all duration-300"
                >
                  Learn More
                </Button>
              </div>

              {/* Benefits list */}
              <div 
                className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-muted-foreground opacity-0 animate-fade-in"
                style={{ animationDelay: '750ms' }}
              >
                {benefits.map((benefit, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-success" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Features */}
          <section className="container mx-auto px-4 py-20" aria-labelledby="features-heading">
            <h2 id="features-heading" className="sr-only">Features</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, i) => (
                <article
                  key={i}
                  className="glass rounded-2xl p-8 text-center opacity-0 animate-fade-in-up hover:scale-[1.02] transition-transform duration-300"
                  style={{ animationDelay: feature.delay }}
                >
                  <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg">
                    <feature.icon className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h3 className="font-display font-semibold text-xl mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* CTA Section */}
          <section className="container mx-auto px-4 py-20">
            <div 
              className="glass rounded-3xl p-12 md:p-16 text-center max-w-3xl mx-auto opacity-0 animate-scale-in relative overflow-hidden"
              style={{ animationDelay: '200ms' }}
            >
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full blur-xl" />
              
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 relative">
                Ready to Find Better Clients?
              </h2>
              <p className="text-muted-foreground text-lg mb-8 relative">
                Join thousands of freelancers using ClientScout to land high-quality projects.
              </p>
              <Button 
                size="lg" 
                className="gradient-primary text-lg h-14 px-10 group relative"
                onClick={() => navigate('/auth')}
              >
                Start Free Today
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="relative z-10 container mx-auto px-4 py-8 border-t border-border/50">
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
