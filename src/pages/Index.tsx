import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { GlobalSignalGlobe } from '@/components/GlobalSignalGlobe';
import { ArrowRight, ArrowUpRight, Check, Compass, Search, SlidersHorizontal, Sparkles } from 'lucide-react';

const opportunities = [
  { client: 'Northwind Studio', type: 'Brand identity', detail: 'Climate-tech launch', budget: '$2,400–3,200', score: '94', initials: 'NW' },
  { client: 'Loom & Field', type: 'Product design', detail: 'Creator platform', budget: '$85–110 / hr', score: '89', initials: 'LF' },
  { client: 'Aster Research', type: 'Web design', detail: 'Conversion system', budget: '$1,800 fixed', score: '86', initials: 'AR' },
];

const capabilities = [
  { number: '01', icon: Search, title: 'Find the right brief', description: 'Bring promising freelance opportunities into one calm, focused place instead of checking one more feed.' },
  { number: '02', icon: SlidersHorizontal, title: 'Make fit obvious', description: 'See the scope, budget, and match signals at a glance, so you can spend time on work worth pursuing.' },
  { number: '03', icon: Compass, title: 'Move with intention', description: 'Turn a good lead into a confident first conversation with context that helps you make it your own.' },
];

const steps = [
  { title: 'Set your direction', description: 'Share your craft, preferred projects, and working style. Your scout starts with what matters to you.' },
  { title: 'Review your shortlist', description: 'Relevant briefs surface with the details you need to quickly decide what deserves your attention.' },
  { title: 'Make the first move', description: 'Open a lead, shape your approach, and get back to doing the work you want to be known for.' },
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
        <header className="sticky top-3 z-30 mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-[1240px] items-center justify-between rounded-full border border-border/80 bg-background/90 px-5 py-3 shadow-[0_8px_28px_hsl(var(--foreground)/0.08)] backdrop-blur-xl sm:px-8">
          <a href="/" className="flex items-center gap-2.5" aria-label="ClientScout home">
            <span className="font-sans text-lg font-medium tracking-[-0.04em]">ClientScout</span><span className="font-mono text-[9px] text-muted-foreground">TM</span>
          </a>
          <nav className="hidden items-center gap-9 md:flex" aria-label="Main navigation">
            <a href="#capabilities" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</a>
            <a href="#how-it-works" className="text-sm text-muted-foreground transition-colors hover:text-foreground">How it works</a>
            <a href="#opportunities" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Your scout</a>
            <button onClick={() => navigate('/pricing')} className="text-sm text-muted-foreground transition-colors hover:text-foreground">Pricing</button>
          </nav>
          <div className="flex items-center gap-3 sm:gap-5">
            <button onClick={() => navigate('/auth')} className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:block">Sign in</button>
            <Button className="h-9 rounded-full px-5 text-xs" onClick={() => navigate('/auth')}>Start scouting</Button>
          </div>
        </header>

        <main>
          <section className="optimus-grid relative isolate min-h-[760px] overflow-hidden border-b border-border/70 lg:min-h-[760px]">
            <div className="pointer-events-none absolute -right-24 top-10 z-0 w-[min(78vw,850px)] opacity-80 sm:right-0 sm:top-0 lg:right-[1%] lg:top-[-2%] lg:w-[min(68vw,900px)]" aria-hidden="true">
              <GlobalSignalGlobe />
            </div>
            <div className="relative z-10 mx-auto flex min-h-[760px] max-w-[1400px] flex-col justify-center px-5 pb-28 pt-24 sm:px-8 lg:min-h-[760px] lg:px-12 lg:pb-32 lg:pt-32">
              <p className="mb-8 flex items-center gap-3 font-mono text-xs tracking-[0.08em] text-muted-foreground sm:mb-10"><span className="h-px w-8 bg-foreground/40" /> A little less searching. A lot more signal.</p>
              <h1 className="max-w-[1000px] text-balance font-sans text-[clamp(3.5rem,11vw,10rem)] font-normal leading-[0.84] tracking-[-0.075em]">
                Better clients.<br />Less <span className="relative inline-block">hunting<span className="absolute -bottom-2 left-0 h-2 w-full bg-foreground/10" /></span>
              </h1>
              <div className="mt-10 flex max-w-[780px] flex-col gap-8 sm:mt-12 md:flex-row md:items-end md:justify-between">
                <p className="max-w-[540px] text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">A thoughtful freelance scout that finds work aligned with your craft, your goals, and the way you want to work.</p>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <Button size="lg" className="h-12 rounded-full px-6" onClick={() => navigate('/auth')}>Find your next client <ArrowRight className="ml-2 size-4" aria-hidden="true" /></Button>
                  <Button size="lg" variant="outline" className="h-12 rounded-full border-border bg-background/70 px-6" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>See how it works</Button>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 mx-auto grid max-w-[1400px] grid-cols-2 border-t border-border/80 bg-background/60 px-5 py-5 backdrop-blur-sm sm:px-8 md:grid-cols-4 lg:px-12">
                {['Design', 'Development', 'Writing', 'Strategy'].map((discipline) => <div key={discipline} className="border-r border-border/70 py-2 pl-3 first:pl-0 last:border-r-0 md:pl-6"><span className="block font-sans text-lg tracking-tight sm:text-xl">{discipline}</span><span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">Independent work</span></div>)}
              </div>
            </div>
          </section>

          <section id="capabilities" className="border-b border-border/70">
            <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
              <div className="mb-20 max-w-3xl sm:mb-28">
                <p className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.08em] text-muted-foreground"><span className="h-px w-8 bg-foreground/40" /> Capabilities</p>
                <h2 className="text-balance font-sans text-5xl font-normal leading-[0.98] tracking-[-0.06em] sm:text-7xl">Everything you need.<br /><span className="text-muted-foreground">Nothing you don&apos;t.</span></h2>
              </div>
              <div className="border-t border-border/80">
                {capabilities.map(({ number, icon: Icon, title, description }) => (
                  <article key={number} className="grid gap-6 border-b border-border/80 py-9 sm:grid-cols-[64px_1fr_64px] sm:items-center sm:py-12">
                    <p className="font-mono text-xs text-muted-foreground">{number}</p>
                    <div className="max-w-3xl"><h3 className="font-sans text-3xl font-normal tracking-[-0.045em] sm:text-4xl">{title}</h3><p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{description}</p></div>
                    <span className="hidden size-12 items-center justify-center justify-self-end border border-border sm:flex"><Icon size={20} strokeWidth={1.4} aria-hidden="true" /></span>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="opportunities" className="optimus-grid border-b border-border/70">
            <div className="mx-auto grid max-w-[1400px] gap-14 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-24 lg:px-12">
              <div>
                <p className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.08em] text-muted-foreground"><span className="h-px w-8 bg-foreground/40" /> Your scout</p>
                <h2 className="max-w-xl text-balance font-sans text-5xl font-normal leading-[0.98] tracking-[-0.06em] sm:text-6xl">A shortlist built around you.</h2>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">See the kind of context that makes a lead worth your time. Your real scout adapts to the work and preferences you set.</p>
                <Button variant="link" className="mt-5 h-auto p-0 text-foreground" onClick={() => navigate('/auth')}>Build your scout profile <ArrowRight className="ml-2 size-4" aria-hidden="true" /></Button>
              </div>
              <div className="overflow-hidden border border-border bg-card/90 shadow-[0_20px_60px_hsl(var(--foreground)/0.06)] backdrop-blur-sm">
                <div className="flex items-start justify-between border-b border-border px-5 py-5 sm:px-7">
                  <div><p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">ClientScout / sample board</p><h3 className="mt-2 font-sans text-2xl font-normal tracking-[-0.04em] sm:text-3xl">Good-fit opportunities</h3></div>
                  <span className="mt-1 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wide text-muted-foreground"><span className="size-1.5 rounded-full bg-success" /> Matched</span>
                </div>
                <div className="flex justify-between border-b border-border px-5 py-3 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground sm:px-7"><span>Brief / type</span><span>Fit</span></div>
                <ul aria-label="Illustrative freelance opportunities">
                  {opportunities.map((item) => (
                    <li key={item.client} className="grid grid-cols-[40px_1fr_auto] items-start gap-4 border-b border-border px-5 py-5 transition-colors hover:bg-secondary/60 sm:px-7 sm:py-6">
                      <span className="flex size-10 items-center justify-center border border-border font-mono text-[10px]">{item.initials}</span>
                      <div className="min-w-0"><div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground"><span>{item.client}</span><span aria-hidden="true">/</span><span>{item.type}</span></div><p className="mt-1 text-sm font-medium leading-relaxed">{item.detail}</p><p className="mt-1 text-xs text-muted-foreground">{item.budget}</p></div>
                      <div className="text-right"><span className="font-mono text-lg">{item.score}</span><p className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">fit</p></div>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between px-5 py-4 sm:px-7"><span className="text-sm text-muted-foreground">A shortlist, not another feed.</span><span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider">Explore <ArrowUpRight size={14} aria-hidden="true" /></span></div>
              </div>
            </div>
          </section>

          <section id="how-it-works" className="border-b border-border/70">
            <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
              <div className="mb-14 grid gap-8 md:grid-cols-2 md:items-end sm:mb-20">
                <div><p className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.08em] text-muted-foreground"><span className="h-px w-8 bg-foreground/40" /> How it works</p><h2 className="max-w-2xl text-balance font-sans text-5xl font-normal leading-[0.98] tracking-[-0.06em] sm:text-7xl">From searching to doing.</h2></div>
                <p className="max-w-md text-base leading-relaxed text-muted-foreground md:justify-self-end">A simpler way to make finding your next project feel like part of the work, not a second job.</p>
              </div>
              <div className="grid border-l border-t border-border md:grid-cols-3">
                {steps.map((step, index) => (
                  <article key={step.title} className="min-h-64 border-b border-r border-border p-6 sm:p-8 lg:min-h-72 lg:p-10">
                    <p className="font-mono text-xs text-muted-foreground">0{index + 1}</p><h3 className="mt-14 font-sans text-3xl font-normal tracking-[-0.045em]">{step.title}</h3><p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden">
            <div className="mx-auto grid min-h-[440px] max-w-[1400px] gap-10 px-5 py-24 sm:px-8 md:items-center md:py-32 lg:grid-cols-[1fr_auto] lg:px-12">
              <div><p className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.08em] text-muted-foreground"><span className="h-px w-8 bg-foreground/40" /> Ready when you are</p><h2 className="max-w-3xl text-balance font-sans text-5xl font-normal leading-[0.98] tracking-[-0.06em] sm:text-7xl">Make room for the work you want.</h2><p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">Start with your next search. Stay for a more intentional way to build your freelance practice.</p><Button size="lg" className="mt-8 h-12 rounded-full px-6" onClick={() => navigate('/auth')}>Start scouting <ArrowRight className="ml-2 size-4" aria-hidden="true" /></Button><p className="mt-4 font-mono text-[10px] tracking-[0.08em] text-muted-foreground">Your next chapter starts with one good lead.</p></div>
              <div className="hidden size-56 items-center justify-center border border-border/80 lg:flex"><Sparkles size={30} strokeWidth={1} aria-hidden="true" /></div>
            </div>
          </section>
        </main>

        <footer className="border-t border-border/80">
          <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-10 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] lg:px-12">
            <div><a href="/" className="inline-flex items-center gap-2 font-sans text-lg font-medium tracking-[-0.04em]">ClientScout<span className="font-mono text-[9px] text-muted-foreground">TM</span></a><p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">A clearer path to your next great freelance client.</p></div>
            <div><p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Explore</p><div className="mt-4 flex flex-col items-start gap-3 text-sm"><a href="#capabilities" className="text-muted-foreground hover:text-foreground">Features</a><a href="#how-it-works" className="text-muted-foreground hover:text-foreground">How it works</a><button onClick={() => navigate('/pricing')} className="text-muted-foreground hover:text-foreground">Pricing</button></div></div>
            <div><p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Your account</p><div className="mt-4 flex flex-col items-start gap-3 text-sm"><button onClick={() => navigate('/auth')} className="text-muted-foreground hover:text-foreground">Sign in</button><button onClick={() => navigate('/auth')} className="text-muted-foreground hover:text-foreground">Get started</button></div></div>
          </div>
          <div className="border-t border-border/70"><div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-5 py-5 font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12"><span>© {new Date().getFullYear()} ClientScout</span><span>Find work that fits.</span></div></div>
        </footer>
      </div>
    </>
  );
}
