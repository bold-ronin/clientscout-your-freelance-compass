import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { OptimusNavigation } from '@/components/OptimusNavigation';
import { OptimusCta, OptimusDevelopers, OptimusFeatures, OptimusFooter, OptimusHero, OptimusHowItWorks, OptimusInfrastructure, OptimusIntegrations, OptimusMetrics, OptimusPricing, OptimusSecurity, OptimusTestimonials } from '@/components/OptimusSections';

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate('/dashboard');
  }, [user, loading, navigate]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-background" aria-label="Loading ClientScout"><span className="size-8 animate-spin rounded-full border-2 border-primary border-r-transparent" /></div>;
  }

  return <>
    <Helmet>
      <title>ClientScout — Find work that fits</title>
      <meta name="description" content="Find better-fit freelance work with a calmer, more focused way to scout leads and shape proposals." />
      <meta name="theme-color" content="#f6f5f1" />
    </Helmet>
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <OptimusNavigation />
      <main className="optimus-page">
        <OptimusHero />
        <OptimusFeatures />
        <OptimusHowItWorks />
        <OptimusInfrastructure />
        <OptimusMetrics />
        <OptimusIntegrations />
        <OptimusSecurity />
        <OptimusDevelopers />
        <OptimusTestimonials />
        <OptimusPricing />
        <OptimusCta />
      </main>
      <OptimusFooter />
    </div>
  </>;
}
