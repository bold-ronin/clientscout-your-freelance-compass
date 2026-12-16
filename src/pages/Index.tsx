import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowRight, Check, ChevronRight, Search, ShieldCheck, Sparkles, Target, Zap, Sun, Moon, Monitor } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'A tighter match',
    description: 'Surface work that fits your skills, rate, and the kind of clients you want to work with.',
  },
  {
    icon: Sparkles,
    title: 'A better first draft',
    description: 'Turn a promising brief into a thoughtful proposal you can make your own.',
  },
  {
    icon: Zap,
    title: 'Less hunting, more doing',
    description: 'Keep the opportunities worth your attention together in one focused workspace.',
  },
];

const opportunities = [
  { initials: 'NW', client: 'Northwind Studio', title: 'Brand identity for a climate tech launch', budget: '$2,400–3,200', score: '94%', source: 'Upwork' },
  { initials: 'LF', client: 'Loom & Field', title: 'Product designer for a new creator tool', budget: '$85–110 / hr', score: '89%', source: 'Contra' },
  { initials: 'AR', client: 'Aster Research', title: 'Landing page and conversion system', budget: '$1,800 fixed', score: '86%', source: 'Upwork' },
];

function DiscoveryGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);
  const dragRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const radius = Math.min(width, height) * 0.39;
      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const rotation = rotationRef.current;
      context.lineWidth = 0.7;

      for (let latitude = -1.25; latitude <= 1.25; latitude += 0.2) {
        for (let longitude = 0; longitude < Math.PI * 2; longitude += 0.17) {
          const x = Math.cos(latitude) * Math.sin(longitude + rotation);
          const y = Math.sin(latitude);
          const z = Math.cos(latitude) * Math.cos(longitude + rotation);
          if (z < -0.12) continue;
          const depth = (z + 1) / 2;
          const size = 0.7 + depth * 1.3;
          context.beginPath();
          context.arc(centerX + x * radius, centerY - y * radius, size, 0, Math.PI * 2);
          context.fillStyle = `rgba(112, 164, 255, ${0.16 + depth * 0.62})`;
          context.fill();
        }
      }
      rotationRef.current += dragRef.current === null ? 0.0018 : 0;
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="size-full touch-none"
      role="img"
      aria-label="Animated globe illustrating freelance opportunities discovered worldwide"
      onPointerDown={(event) => { dragRef.current = event.clientX; event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerMove={(event) => {
        if (dragRef.current !== null) {
          rotationRef.current += (event.clientX - dragRef.current) * 0.008;
          dragRef.current = event.clientX;
        }
      }}
      onPointerUp={() => { dragRef.current = null; }}
      onPointerCancel={() => { dragRef.current = null; }}
    />
  );
}

function ThemeModePill() {
  const { theme, setTheme } = useTheme();
  const options = [
    { value: 'light', label: 'Light theme', Icon: Sun },
    { value: 'system', label: 'System theme', Icon: Monitor },
    { value: 'dark', label: 'Dark theme', Icon: Moon },
  ];
  return (
    <div className="inline-flex items-center rounded-full border border-border bg-secondary/70 p-1" role="group" aria-label="Color theme">
      {options.map(({ value, label, Icon }) => (
        <button key={value} type="button" aria-label={label} aria-pressed={theme === value} onClick={() => setTheme(value)} className={`flex size-8 items-center justify-center rounded-full transition-colors ${theme === value ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
          <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

const legalCopy: Record<string, string> = {
  Privacy: 'ClientScout uses account information and the preferences you provide to operate your workspace and tailor lead discovery. Avoid submitting sensitive personal or client information unless it is needed for your use of the service. For questions about your account data, contact the ClientScout team.',
  Terms: 'Use ClientScout only for lawful professional purposes. You remain responsible for reviewing opportunities, verifying information, and approving any proposal before it is sent. Features and availability may change as the service evolves.',
  Cookies: 'ClientScout may use essential browser storage to keep the application working, remember your selected appearance, and support sign-in. Your browser settings can control or clear site storage; doing so may sign you out or reset preferences.',
  Security: 'ClientScout uses hosted authentication and database services to support account access and workspace data. Use a unique password, keep your sign-in credentials private, and report suspected unauthorized account access to the ClientScout team.',
};

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [activeLegal, setActiveLegal] = useState<string | null>(null);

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
        <meta name="theme-color" content="#f5f7fa" />
        <script type="application/ld+json">
          {JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'ClientScout', applicationCategory: 'BusinessApplication', operatingSystem: 'Web' })}
        </script>
      </Helmet>

      <div className="min-h-screen overflow-hidden bg-background text-foreground">
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <a href="/" className="flex items-center gap-3" aria-label="ClientScout home">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Search className="size-5" aria-hidden="true" /></span>
            <span className="font-display text-lg font-bold tracking-tight">ClientScout</span>
          </a>
          <nav className="flex items-center gap-3" aria-label="Main navigation">
            <a href="#how-it-works" className="hidden px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">How it works</a>
            <Button variant="ghost" onClick={() => navigate('/pricing')}>Pricing</Button>
            <Button variant="outline" onClick={() => navigate('/auth')}>Sign in</Button>
          </nav>
        </header>

        <main>
          <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 md:pb-24 md:pt-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
            <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-muted-foreground">
                <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
                Your freelance search, with better signal
              </div>
              <h1 className="text-balance font-display text-5xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
                Find work that <span className="text-primary">fits.</span>
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground sm:text-xl">
                Spend less time scrolling past the wrong projects. Scout relevant freelance leads and start each conversation with a stronger point of view.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" className="h-12 px-6" onClick={() => navigate('/auth')}>
                  Find your next client <ArrowRight className="ml-2 size-4" data-icon="inline-end" />
                </Button>
                <Button size="lg" variant="outline" className="h-12 px-6" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>
                  See how it works <ChevronRight className="ml-2 size-4" data-icon="inline-end" />
                </Button>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2"><Check className="size-4 text-primary" aria-hidden="true" /> Made for independent work</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-primary" aria-hidden="true" /> Your search stays yours</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-2xl lg:mx-0" role="region" aria-label="Preview of a ClientScout lead list">
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_80px_-32px_hsl(var(--foreground)/0.25)]">
                <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your scout board</p>
                    <h2 className="mt-1 font-display text-lg font-semibold">Good-fit opportunities</h2>
                  </div>
                  <div className="hidden size-16 shrink-0 cursor-grab touch-none active:cursor-grabbing sm:block">
                    <DiscoveryGlobe />
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground"><span className="size-1.5 rounded-full bg-primary" aria-hidden="true" /> Live scan</span>
                </div>
                <div className="flex items-center justify-between px-5 py-3 text-xs text-muted-foreground sm:px-6">
                  <span>Matched to your profile</span><span>Sorted by fit</span>
                </div>
                <ul className="divide-y divide-border" aria-label="Sample freelance opportunities">
                  {opportunities.map((item) => (
                    <li key={item.client} className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-secondary/60 sm:gap-4 sm:px-6">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-xs font-semibold text-foreground">{item.initials}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <p className="truncate text-xs font-medium text-muted-foreground">{item.client}</p><span className="text-muted-foreground/50" aria-hidden="true">·</span><p className="text-xs text-muted-foreground">{item.source}</p>
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">{item.title}</p>
                        <p className="mt-1.5 text-xs text-muted-foreground">{item.budget}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="rounded-lg bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{item.score}</span>
                        <p className="mt-2 text-[11px] text-muted-foreground">match</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between border-t border-border bg-secondary/50 px-5 py-3.5 text-xs sm:px-6">
                  <span className="text-muted-foreground">A shortlist, not another feed.</span>
                  <span className="font-medium text-foreground">View all leads <ArrowRight className="ml-1 inline size-3.5" aria-hidden="true" /></span>
                </div>
              </div>
            </div>
          </section>

          <section id="how-it-works" className="border-y border-border bg-card/70">
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
              <div className="mb-10 max-w-xl">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">A calmer way to find clients</p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Useful signal. Your next move.</h2>
              </div>
              <div className="grid gap-8 md:grid-cols-3 md:gap-10">
                {features.map(({ icon: Icon, title, description }) => (
                  <article key={title} className="feature-beam relative rounded-xl border border-border bg-background/40 p-5">
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                    <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:py-16">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Make room for the work you want.</h2>
              <p className="mt-2 text-muted-foreground">Start with a better shortlist. Take it from there.</p>
            </div>
            <Button size="lg" className="h-12 px-6" onClick={() => navigate('/auth')}>Get started <ArrowRight className="ml-2 size-4" data-icon="inline-end" /></Button>
          </section>
        </main>

        <footer className="border-t border-border bg-card/50">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
              <div className="max-w-xs">
                <a href="/" className="inline-flex items-center gap-2.5 font-display text-lg font-semibold text-foreground" aria-label="ClientScout home">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Search className="size-4" strokeWidth={1.5} aria-hidden="true" /></span>
                  ClientScout
                </a>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">A clearer path to freelance work that fits your craft, rates, and goals.</p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Product</h2>
                <div className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground">
                  <a href="#how-it-works" className="transition-colors hover:text-foreground">How it works</a>
                  <button type="button" onClick={() => navigate('/pricing')} className="w-fit text-left transition-colors hover:text-foreground">Pricing</button>
                  <button type="button" onClick={() => navigate('/auth')} className="w-fit text-left transition-colors hover:text-foreground">Get started</button>
                </div>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Resources</h2>
                <div className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground">
                  <a href="#how-it-works" className="transition-colors hover:text-foreground">Freelance matching</a>
                  <button type="button" onClick={() => navigate('/chat')} className="w-fit text-left transition-colors hover:text-foreground">AI assistant</button>
                  <button type="button" onClick={() => navigate('/auth')} className="w-fit text-left transition-colors hover:text-foreground">Your workspace</button>
                </div>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Legal</h2>
                <div className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground">
                  {Object.keys(legalCopy).map((label) => (
                    <button key={label} type="button" onClick={() => setActiveLegal(label)} className="w-fit text-left transition-colors hover:text-foreground">{label === 'Terms' ? 'Terms of Service' : label === 'Cookies' ? 'Cookie Policy' : `${label} Policy`}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>© {new Date().getFullYear()} ClientScout. All rights reserved.</span>
              <ThemeModePill />
            </div>
          </div>
        </footer>

        <Dialog open={Boolean(activeLegal)} onOpenChange={(open) => { if (!open) setActiveLegal(null); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{activeLegal === 'Terms' ? 'Terms of Service' : activeLegal === 'Cookies' ? 'Cookie Policy' : activeLegal === 'Privacy' ? 'Privacy Policy' : 'Security'}</DialogTitle>
              <DialogDescription className="pt-3 text-left leading-relaxed">{activeLegal ? legalCopy[activeLegal] : ''}</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
