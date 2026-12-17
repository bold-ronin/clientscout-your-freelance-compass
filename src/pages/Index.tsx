import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowUpRight, Check, Search, Sparkles } from 'lucide-react';

const opportunities = [
  { client: 'Northwind Studio', type: 'Brand identity', detail: 'Climate-tech launch', budget: '$2,400–3,200', score: '94', initials: 'NW' },
  { client: 'Loom & Field', type: 'Product design', detail: 'Creator platform', budget: '$85–110 / hr', score: '89', initials: 'LF' },
  { client: 'Aster Research', type: 'Web design', detail: 'Conversion system', budget: '$1,800 fixed', score: '86', initials: 'AR' },
];

const steps = [
  { title: 'Set your direction', description: 'Tell ClientScout what you do, the work you want, and the rate that makes sense.' },
  { title: 'Let the right work surface', description: 'Your scout scans freelance marketplaces and brings promising briefs into one place.' },
  { title: 'Start with a stronger point of view', description: 'Review a tailored match and shape a thoughtful proposal that still sounds like you.' },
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
        <meta name="description" content="Find better-fit freelance work with a calmer, more focused way to scout leads and shape proposals." />
        <meta name="theme-color" content="#f6f5f1" />
      </Helmet>

      <div className="min-h-screen overflow-hidden bg-background text-foreground">
        <header className="relative z-20 mx-auto flex w-full max-w-[1400px] items-center justify-between border-b border-border px-5 py-5 sm:px-8 lg:px-12">
          <a href="/" className="flex items-center gap-3" aria-label="ClientScout home">
            <span className="flex size-9 items-center justify-center border border-foreground"><Search size={17} aria-hidden="true" /></span>
            <span className="font-sans text-base font-semibold tracking-tight">ClientScout</span>
          </a>
          <nav className="flex items-center gap-2 sm:gap-6" aria-label="Main navigation">
            <a href="#how-it-works" className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">How it works</a>
            <Button variant="ghost" onClick={() => navigate('/pricing')}>Pricing</Button>
            <Button variant="outline" className="rounded-none border-foreground bg-transparent" onClick={() => navigate('/auth')}>Sign in</Button>
          </nav>
        </header>

        <main>
          <section className="optimus-grid relative border-b border-border">
            <div className="mx-auto grid min-h-[680px] max-w-[1400px] items-center gap-14 px-5 py-20 sm:px-8 md:py-24 lg:grid-cols-[0.92fr_1.08fr] lg:px-12 lg:py-28">
              <div className="relative z-10 max-w-2xl">
                <p className="mb-8 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground"><span className="h-px w-8 bg-foreground/40" /> A clearer path to your next client</p>
                <h1 className="text-balance font-display text-6xl leading-[0.98] tracking-[-0.035em] sm:text-7xl lg:text-[6.5rem]">Find work that <em className="font-normal">fits.</em></h1>
                <p className="mt-8 max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">A focused freelance scout for people who would rather do great work than spend all day looking for it.</p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" className="h-12 rounded-none px-6" onClick={() => navigate('/auth')}>Find your next client <ArrowRight className="ml-2 size-4" aria-hidden="true" /></Button>
                  <Button size="lg" variant="outline" className="h-12 rounded-none border-foreground bg-transparent px-6" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>See how it works</Button>
                </div>
                <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-2"><Check size={15} aria-hidden="true" /> Built for independent work</span>
                  <span className="inline-flex items-center gap-2"><Check size={15} aria-hidden="true" /> Your search stays yours</span>
                </div>
              </div>

              <div className="relative z-10 w-full max-w-2xl justify-self-end">
                <div className="border border-foreground bg-card">
                  <div className="flex items-start justify-between border-b border-border px-5 py-5 sm:px-7">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">ClientScout / live board</p>
                      <h2 className="mt-2 font-display text-3xl">Good-fit opportunities</h2>
                    </div>
                    <span className="mt-1 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wide text-muted-foreground"><span className="size-2 rounded-full bg-success" /> Scanning</span>
                  </div>
                  <div className="flex justify-between border-b border-border px-5 py-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground sm:px-7"><span>Matched to your profile</span><span>Fit score ↓</span></div>
                  <ul aria-label="Sample freelance opportunities">
                    {opportunities.map((item, index) => (
                      <li key={item.client} className="grid grid-cols-[auto_1fr_auto] items-start gap-4 border-b border-border px-5 py-5 transition-colors hover:bg-secondary/60 sm:px-7">
                        <span className="flex size-10 items-center justify-center border border-border font-mono text-xs">{item.initials}</span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground"><span>{item.client}</span><span aria-hidden="true">/</span><span>{item.type}</span></div>
                          <p className="mt-1 text-sm font-medium leading-relaxed">{item.detail}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{item.budget}</p>
                        </div>
                        <div className="text-right"><span className="font-mono text-lg">{item.score}</span><p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">match</p></div>
                        {index === 0 && <span className="col-start-2 -mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Strong fit · new today</span>}
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-between bg-foreground px-5 py-4 text-background sm:px-7"><span className="text-sm">A shortlist, not another feed.</span><span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider">Open scout board <ArrowUpRight size={14} aria-hidden="true" /></span></div>
                </div>
                <p className="mt-3 text-right font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">A little less noise. A lot more signal.</p>
              </div>
            </div>
          </section>

          <section className="border-b border-border bg-secondary/45">
            <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Made for independent creatives and specialists</p>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-2 font-display text-xl text-muted-foreground"><span>Design</span><span>Development</span><span>Writing</span><span>Strategy</span></div>
            </div>
          </section>

          <section id="how-it-works" className="border-b border-border">
            <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 md:py-28 lg:px-12">
              <div className="mb-14 grid gap-6 md:grid-cols-2 md:items-end">
                <div><p className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground"><span className="h-px w-8 bg-foreground/40" /> How it works</p><h2 className="max-w-xl text-balance font-display text-5xl leading-tight sm:text-6xl">The right work is out there.</h2></div>
                <p className="max-w-md text-base leading-relaxed text-muted-foreground md:justify-self-end">ClientScout brings your search into focus, so you can spend your energy on the conversations and craft that move your freelance work forward.</p>
              </div>
              <div className="grid border-l border-t border-border md:grid-cols-3">
                {steps.map((step, index) => (
                  <article key={step.title} className="min-h-56 border-b border-r border-border p-6 sm:p-8">
                    <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">0{index + 1} / 03</p>
                    <h3 className="mt-12 font-display text-3xl">{step.title}</h3>
                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto flex max-w-[1400px] flex-col gap-8 px-5 py-16 sm:px-8 md:flex-row md:items-center md:justify-between md:py-20 lg:px-12">
            <div><p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Your next good-fit project</p><h2 className="mt-3 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">Spend less time searching. Put more into the work.</h2></div>
            <Button size="lg" className="h-12 shrink-0 rounded-none px-6" onClick={() => navigate('/auth')}>Get started <ArrowRight className="ml-2 size-4" aria-hidden="true" /></Button>
          </section>
        </main>

        <footer className="border-t border-foreground">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-5 px-5 py-6 text-sm sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
            <a href="/" className="flex items-center gap-2 font-semibold"><Sparkles size={15} aria-hidden="true" /> ClientScout</a>
            <p className="text-muted-foreground">Find work that fits.</p>
            <div className="flex items-center gap-5"><button onClick={() => navigate('/pricing')} className="text-muted-foreground transition-colors hover:text-foreground">Pricing</button><button onClick={() => navigate('/auth')} className="text-muted-foreground transition-colors hover:text-foreground">Sign in</button></div>
          </div>
        </footer>
      </div>
    </>
  );
}
