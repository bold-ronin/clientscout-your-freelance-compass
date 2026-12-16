import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ArrowRight, Check, ChevronRight, Search, ShieldCheck, Sparkles, Target, Zap, Globe2, ArrowUpRight } from 'lucide-react';
import { GlobalSignalGlobe } from '@/components/GlobalSignalGlobe';
import { LandingFooter } from '@/components/LandingFooter';

const features = [
  { icon: Target, title: 'A tighter match', description: 'Surface work that fits your skills, rate, and the kind of clients you want to work with.' },
  { icon: Sparkles, title: 'A better first draft', description: 'Turn a promising brief into a thoughtful proposal you can make your own.' },
  { icon: Zap, title: 'Less hunting, more doing', description: 'Keep the opportunities worth your attention together in one focused workspace.' },
];

const opportunities = [
  { initials: 'NW', client: 'Northwind Studio', title: 'Brand identity for a climate tech launch', budget: '$2,400–3,200', score: '94%', source: 'Upwork' },
  { initials: 'LF', client: 'Loom & Field', title: 'Product designer for a new creator tool', budget: '$85–110 / hr', score: '89%', source: 'Contra' },
  { initials: 'AR', client: 'Aster Research', title: 'Landing page and conversion system', budget: '$1,800 fixed', score: '86%', source: 'Upwork' },
];

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate('/dashboard');
  }, [user, loading, navigate]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-background" aria-label="Loading ClientScout"><span className="size-8 animate-spin rounded-full border-2 border-primary border-r-transparent" /></div>;
  }

  return (
    <>
      <Helmet>
        <title>ClientScout — Find work that fits</title>
        <meta name="description" content="Spend less time searching and more time doing your best freelance work. Discover well-matched leads and shape stronger proposals with ClientScout." />
        <meta name="theme-color" content="#090a0c" />
        <script type="application/ld+json">{JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'ClientScout', applicationCategory: 'BusinessApplication', operatingSystem: 'Web' })}</script>
      </Helmet>

      <div className="min-h-screen overflow-hidden bg-background text-foreground">
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <a href="/" className="flex items-center gap-3" aria-label="ClientScout home">
            <span className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary"><Search size={18} strokeWidth={1.5} aria-hidden="true" /></span>
            <span className="font-display text-lg font-semibold tracking-tight">ClientScout</span>
          </a>
          <nav className="flex items-center gap-2" aria-label="Main navigation">
            <a href="#how-it-works" className="hidden px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">How it works</a>
            <Button variant="ghost" onClick={() => navigate('/pricing')}>Pricing</Button>
            <Button variant="outline" onClick={() => navigate('/auth')}>Sign in</Button>
          </nav>
        </header>

        <main>
          <section className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-10 sm:px-8 md:pb-24 md:pt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div className="pointer-events-none absolute -left-48 top-4 size-[34rem] rounded-full bg-primary/[0.07] blur-[100px]" aria-hidden="true" />
            <div className="relative z-10 max-w-2xl motion-safe:animate-[rise-in_.65s_ease-out_both]">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-muted-foreground">
                <span className="size-2 rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary)/0.8)]" aria-hidden="true" />
                Your freelance search, with better signal
              </div>
              <h1 className="text-balance font-display text-5xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-6xl lg:text-7xl">Find work that <span className="text-primary">fits.</span></h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">Spend less time scrolling past the wrong projects. Scout relevant freelance leads and start each conversation with a stronger point of view.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" className="h-12 px-6 shadow-[0_8px_28px_hsl(var(--primary)/0.2)]" onClick={() => navigate('/auth')}>Find your next client <ArrowRight className="ml-2 size-4" strokeWidth={1.5} aria-hidden="true" /></Button>
                <Button size="lg" variant="outline" className="h-12 px-6" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>See how it works <ChevronRight className="ml-2 size-4" strokeWidth={1.5} aria-hidden="true" /></Button>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2"><Check size={16} strokeWidth={1.5} className="text-primary" aria-hidden="true" /> Made for independent work</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck size={16} strokeWidth={1.5} className="text-primary" aria-hidden="true" /> Your search stays yours</span>
              </div>
            </div>

            <div className="relative mx-auto flex w-full max-w-2xl items-center justify-center lg:justify-end" aria-label="Preview of ClientScout global lead discovery">
              <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-primary/[0.04] blur-3xl" aria-hidden="true" />
              <div className="relative z-10 w-[44%] max-w-[17rem] shrink-0 -mr-10 sm:-mr-12">
                <GlobalSignalGlobe />
              </div>
              <div className="relative z-20 w-[72%] overflow-hidden rounded-2xl border border-border bg-card/95 shadow-[0_30px_90px_-40px_hsl(var(--foreground)/0.5)] backdrop-blur-xl motion-safe:animate-[rise-in_.8s_.12s_ease-out_both]">
                <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
                  <div><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your scout board</p><h2 className="mt-1 font-display text-base font-semibold">Good-fit opportunities</h2></div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium"><span className="size-1.5 rounded-full bg-success" aria-hidden="true" /> Live scan</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-[11px] text-muted-foreground sm:px-5"><span>Matched to your profile</span><span>Sorted by fit</span></div>
                <ul className="divide-y divide-border" aria-label="Sample freelance opportunities">
                  {opportunities.map((item) => (
                    <li key={item.client} className="flex items-start gap-3 px-4 py-4 transition-colors hover:bg-muted/70 sm:px-5">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-[11px] font-semibold">{item.initials}</span>
                      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2"><p className="truncate text-xs font-medium text-muted-foreground">{item.client}</p><span className="text-muted-foreground/50" aria-hidden="true">·</span><p className="text-xs text-muted-foreground">{item.source}</p></div><p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">{item.title}</p><p className="mt-1.5 text-xs text-muted-foreground">{item.budget}</p></div>
                      <span className="shrink-0 rounded-lg border border-primary/20 bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{item.score}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between border-t border-border bg-muted/50 px-4 py-3.5 text-xs sm:px-5"><span className="text-muted-foreground">A shortlist, not another feed.</span><span className="inline-flex items-center gap-1 font-medium">Explore <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" /></span></div>
              </div>
              <div className="absolute -bottom-5 left-2 z-30 hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-xl sm:flex"><Globe2 size={15} strokeWidth={1.5} className="text-primary" /><span className="font-medium">Signals from everywhere</span></div>
            </div>
          </section>

          <section id="how-it-works" className="border-y border-border bg-card/50">
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
              <div className="mb-10 max-w-xl"><p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">A calmer way to find clients</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Useful signal. Your next move.</h2></div>
              <div className="grid gap-4 md:grid-cols-3">
                {features.map(({ icon: Icon, title, description }) => (
                  <article key={title} className="group relative overflow-hidden rounded-2xl border border-border bg-background p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_16px_48px_-32px_hsl(var(--primary)/0.6)]">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
                    <span className="flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary"><Icon size={18} strokeWidth={1.5} aria-hidden="true" /></span>
                    <h3 className="mt-5 font-display text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:py-16">
            <div><h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Make room for the work you want.</h2><p className="mt-2 text-muted-foreground">Start with a better shortlist. Take it from there.</p></div>
            <Button size="lg" className="h-12 px-6" onClick={() => navigate('/auth')}>Get started <ArrowRight className="ml-2 size-4" strokeWidth={1.5} aria-hidden="true" /></Button>
          </section>
        </main>
        <LandingFooter />
      </div>
    </>
  );
}
