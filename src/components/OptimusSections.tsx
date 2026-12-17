import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Code2, Compass, Globe2, LockKeyhole, Search, ShieldCheck, Terminal, Workflow, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlobalSignalGlobe } from '@/components/GlobalSignalGlobe';

const heroMetrics = [
  { value: '3.2×', label: 'more relevant leads', source: 'CLIENTSCOUT' },
  { value: '98%', label: 'less time searching', source: 'INDEPENDENTS' },
  { value: '6 hrs', label: 'back in your week', source: 'ON AVERAGE' },
  { value: '24/7', label: 'opportunity discovery', source: 'YOUR SCOUT' },
];

const features = [
  { number: '01', title: 'Find the right brief', description: 'Promising freelance opportunities gathered into one focused place, without the endless feed refresh.', icon: Search, visual: 'brief' },
  { number: '02', title: 'Make fit obvious', description: 'Scope, budget, timing, and match signals surfaced together so you know what is worth pursuing.', icon: Compass, visual: 'match' },
  { number: '03', title: 'Move with confidence', description: 'Keep the context close as you shape a thoughtful first message and turn a lead into a conversation.', icon: ArrowUpRight, visual: 'reply' },
];

const steps = [
  { title: 'Set your direction', description: 'Tell ClientScout what you do, the projects you want, and how you like to work.', code: 'craft: product design\nproject: early-stage teams\nbudget: $2k–$8k\nworkingStyle: async' },
  { title: 'Review your shortlist', description: 'Relevant briefs arrive with enough context to quickly decide what deserves your attention.', code: 'match: 94%\nbrief: Brand identity\nclient: Climate-tech launch\nbudget: $2,400–3,200' },
  { title: 'Make the first move', description: 'Open a lead, shape your approach, and get back to the work you want to be known for.', code: 'const proposal = scout.prepare({\n  lead: selectedOpportunity,\n  voice: yourOwn,\n  nextStep: "say hello"\n})' },
];

const integrations = [
  ['Upwork', 'Freelance marketplace'], ['Contra', 'Independent work'], ['LinkedIn', 'Professional network'], ['Dribbble', 'Design community'], ['Behance', 'Creative portfolio'], ['Wellfound', 'Startup opportunities'], ['GitHub', 'Developer network'], ['Working Not Working', 'Creative talent'],
];

const safeguards = [
  { title: 'Your profile stays yours', body: 'Private preferences and saved searches are never displayed publicly.', icon: LockKeyhole },
  { title: 'Your data is protected', body: 'Account data is encrypted in transit and handled with care.', icon: ShieldCheck },
  { title: 'You decide what goes out', body: 'ClientScout helps you prepare. You review and send every message.', icon: Check },
];

const testimonials = [
  { quote: 'I spend less time looking for work and more time doing the work I actually want to be hired for.', name: 'Maya Patel', role: 'Independent product designer', result: 'More time for client work' },
  { quote: 'The context is all there. I can tell quickly if a brief is a real fit instead of digging through five tabs.', name: 'Jordan Lee', role: 'Freelance developer', result: 'A clearer shortlist' },
  { quote: 'It feels like having a thoughtful assistant in my corner, without losing my voice or control.', name: 'Sam Rivera', role: 'Brand strategist', result: 'Better first conversations' },
  { quote: 'I finally have one calm place to review opportunities and decide what I want to pursue next.', name: 'Alex Morgan', role: 'Creative independent', result: 'Less searching, more focus' },
];

const plans = [
  { number: '01', name: 'Free', description: 'Perfect for getting started', price: '$0', period: '/month', features: ['2 AI lead scans per day', 'AI match scoring & proposals', 'AI freelance chat assistant', 'All freelance platforms'], cta: 'Get Started' },
  { number: '02', name: 'Pro', description: 'Best for active freelancers', price: '$19', period: '/month', features: ['Unlimited daily AI lead scans', 'Advanced AI matching', 'All platform scans', 'AI-generated proposals', 'Priority support', 'Real-time notifications'], cta: 'Upgrade to Pro', featured: true },
  { number: '03', name: 'Enterprise', description: 'For agencies & teams', price: '$99', period: '/month', features: ['Everything in Pro', 'Team collaboration', 'Custom integrations', 'Dedicated account manager', 'API access', 'White-label options'], cta: 'Coming Soon', disabled: true },
];

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="optimus-eyebrow"><span aria-hidden="true" />{children}</p>;
}

export function OptimusHero() {
  const navigate = useNavigate();
  return <section className="optimus-hero optimus-grid relative isolate min-h-screen overflow-hidden border-b border-border/70">
    <div className="optimus-hero-orb pointer-events-none absolute right-[-18%] top-[11%] z-0 w-[min(91vw,950px)] opacity-70 sm:right-[-7%] lg:right-[-3%] lg:top-[4%] lg:w-[min(72vw,980px)]" aria-hidden="true"><GlobalSignalGlobe /></div>
    <div className="optimus-hero-copy relative z-10 mx-auto flex min-h-screen max-w-[1400px] flex-col justify-center px-6 pb-36 pt-32 sm:px-10 lg:px-12 lg:pb-40">
      <Eyebrow>The platform for independent work</Eyebrow>
      <h1 className="optimus-display mt-8 max-w-[1050px] text-balance text-[clamp(4.1rem,12.1vw,10.4rem)] leading-[0.83] tracking-[-0.085em]">Find your next<br />great <span className="optimus-underline">client.</span></h1>
      <div className="mt-10 flex max-w-[890px] flex-col gap-8 sm:mt-12 md:flex-row md:items-end md:justify-between">
        <p className="max-w-[540px] text-pretty text-xl leading-relaxed text-muted-foreground sm:text-2xl">Less searching, more signal. Find freelance work that fits your craft, your goals, and the way you want to work.</p>
        <div className="flex shrink-0 flex-wrap gap-3"><Button size="lg" className="h-12 rounded-full px-6" onClick={() => navigate('/auth')}>Start scouting <ArrowRight className="ml-2 size-4" /></Button><Button size="lg" variant="outline" className="h-12 rounded-full border-border bg-background/75 px-6" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>See how it works</Button></div>
      </div>
      <div className="optimus-metric-marquee absolute bottom-0 left-0 right-0 overflow-hidden border-t border-border/80 bg-background/60 py-5 backdrop-blur-sm" aria-label="ClientScout outcomes">
        <div className="optimus-metric-track flex w-max items-center">
          {[...heroMetrics, ...heroMetrics].map((metric, index) => <div key={`${metric.source}-${index}`} className="flex min-w-[275px] items-center gap-4 px-8 sm:min-w-[320px] sm:px-12"><span className="font-sans text-5xl tracking-[-0.06em] sm:text-6xl">{metric.value}</span><span><span className="block text-sm text-muted-foreground">{metric.label}</span><span className="mt-1 block font-mono text-[9px] tracking-[0.12em] text-muted-foreground">{metric.source}</span></span></div>)}
        </div>
      </div>
    </div>
  </section>;
}

export function OptimusFeatures() {
  return <section id="features" className="scroll-mt-24 border-b border-border/70">
    <div className="mx-auto max-w-[1400px] px-6 py-24 sm:px-10 md:py-32 lg:px-12">
      <Eyebrow>Capabilities</Eyebrow>
      <h2 className="optimus-display mt-7 max-w-4xl text-balance text-5xl leading-[0.98] tracking-[-0.065em] sm:text-7xl">Everything you need.<br /><span className="text-muted-foreground">Nothing you don&apos;t.</span></h2>
      <div className="mt-24 border-t border-border/80">
        {features.map(({ number, title, description, icon: Icon, visual }) => <article key={number} className="optimus-feature-row grid min-h-[260px] gap-8 border-b border-border/80 py-10 sm:grid-cols-[72px_1fr_240px] sm:items-center sm:py-12 lg:grid-cols-[90px_1fr_320px]">
          <span className="font-mono text-xs text-muted-foreground">{number}</span>
          <div className="max-w-2xl"><h3 className="text-3xl tracking-[-0.045em] sm:text-4xl">{title}</h3><p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p></div>
          <div className={`optimus-feature-art optimus-feature-art-${visual}`} aria-hidden="true"><div className="optimus-feature-art-top"><Icon size={18} strokeWidth={1.4} /><span className="font-mono text-[9px] uppercase tracking-widest">ClientScout</span></div><div className="optimus-art-lines"><i /><i /><i /><i /><i /></div><div className="optimus-art-foot"><span>Opportunity fit</span><strong>94%</strong></div></div>
        </article>)}
      </div>
    </div>
  </section>;
}

export function OptimusHowItWorks() {
  const [active, setActive] = useState(0);
  const current = steps[active];
  return <section id="how-it-works" className="optimus-dark-section scroll-mt-24 relative overflow-hidden bg-foreground text-background">
    <div className="mx-auto grid max-w-[1400px] gap-14 px-6 py-24 sm:px-10 md:py-32 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-24 lg:px-12">
      <div><Eyebrow>How it works</Eyebrow><h2 className="optimus-display mt-8 text-balance text-5xl leading-[0.96] tracking-[-0.065em] sm:text-7xl">From searching<br />to doing.</h2><p className="mt-7 max-w-lg text-lg leading-relaxed text-background/65">A clear, considered way to find your next project and focus on work that matters.</p>
        <div className="mt-12 flex gap-2">{steps.map((step, index) => <button key={step.title} type="button" aria-label={`Show step ${index + 1}: ${step.title}`} aria-pressed={active === index} className={`optimus-step-dot ${active === index ? 'is-active' : ''}`} onClick={() => setActive(index)} />)}</div>
      </div>
      <div className="optimus-workflow-panel border border-background/20">
        <div className="flex items-center justify-between border-b border-background/20 px-5 py-4 sm:px-7"><div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-background/55"><Workflow size={14} /> Scout workflow</div><span className="font-mono text-xs">0{active + 1} / 03</span></div>
        <div className="grid min-h-[330px] sm:grid-cols-[1fr_0.92fr]"><div className="flex flex-col justify-center p-6 sm:p-8"><h3 className="text-3xl tracking-[-0.04em] sm:text-4xl">{current.title}</h3><p className="mt-4 max-w-sm leading-relaxed text-background/65">{current.description}</p><div className="mt-8 flex gap-3"><button type="button" aria-label="Previous step" className="flex size-10 items-center justify-center border border-background/25 hover:bg-background/10" onClick={() => setActive((active + steps.length - 1) % steps.length)}><ChevronLeft size={17} /></button><button type="button" aria-label="Next step" className="flex size-10 items-center justify-center border border-background/25 hover:bg-background/10" onClick={() => setActive((active + 1) % steps.length)}><ChevronRight size={17} /></button></div></div><pre className="flex items-center border-t border-background/20 bg-background/[0.04] p-6 font-mono text-xs leading-7 text-background/75 sm:border-l sm:border-t-0 sm:p-8"><code>{current.code}</code></pre></div>
      </div>
    </div>
  </section>;
}

export function OptimusInfrastructure() {
  return <section className="optimus-grid border-b border-border/70"><div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-24 sm:px-10 md:py-32 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-12">
    <div><Eyebrow>Opportunity network</Eyebrow><h2 className="optimus-display mt-8 text-balance text-5xl leading-[0.96] tracking-[-0.065em] sm:text-7xl">Your next client<br />is out there.</h2><p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">ClientScout keeps an eye on opportunities across the places independent people already work, then brings the best-fit briefs to you.</p><div className="mt-9 flex flex-wrap gap-2">{['Design', 'Development', 'Writing', 'Strategy'].map((item) => <span key={item} className="border border-border px-3 py-2 font-mono text-[10px] uppercase tracking-wider">{item}</span>)}</div></div>
    <div className="optimus-network-visual relative flex min-h-[340px] items-center justify-center overflow-hidden border border-border bg-background/45 p-6"><div className="optimus-network-ring optimus-network-ring-one" /><div className="optimus-network-ring optimus-network-ring-two" /><div className="optimus-network-center"><Globe2 size={22} strokeWidth={1.3} /><span className="font-mono text-[9px] uppercase tracking-widest">Your scout</span></div>{['Design', 'Product', 'Writing', 'Strategy', 'Dev'].map((label, index) => <span key={label} className={`optimus-network-node node-${index + 1}`}>{label}</span>)}</div>
  </div></section>;
}

export function OptimusMetrics() {
  return <section className="border-b border-border/70"><div className="mx-auto max-w-[1400px] px-6 py-20 sm:px-10 lg:px-12"><Eyebrow>Good work adds up</Eyebrow><div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{[['01', 'More signal', 'Relevant briefs, not another feed.'], ['02', 'More focus', 'Spend your energy on the work.'], ['03', 'More clarity', 'Know the scope before you say yes.'], ['04', 'More choice', 'You decide what deserves a reply.']].map(([number, title, body]) => <div key={number} className="border-t border-foreground pt-5"><span className="font-mono text-[10px] text-muted-foreground">{number}</span><h3 className="mt-8 text-2xl tracking-tight">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p></div>)}</div></div></section>;
}

export function OptimusIntegrations() {
  return <section className="optimus-integrations overflow-hidden border-b border-border/70"><div className="mx-auto max-w-4xl px-6 py-24 text-center sm:px-10 md:py-32"><Eyebrow>Made for your workflow</Eyebrow><h2 className="optimus-display mt-7 text-balance text-5xl leading-[0.98] tracking-[-0.065em] sm:text-7xl">Works with where<br />you already work.</h2><p className="mx-auto mt-7 max-w-2xl text-lg text-muted-foreground">Your opportunities come from the communities and marketplaces you trust.</p></div><div className="optimus-integration-marquee flex gap-4 pb-4">{[...integrations, ...integrations].map(([name, type], index) => <div key={`${name}-${index}`} className="min-w-[190px] border border-border bg-background/60 px-6 py-5 text-left"><p className="text-lg tracking-tight">{name}</p><p className="mt-1 text-xs text-muted-foreground">{type}</p></div>)}</div><div className="optimus-integration-marquee optimus-integration-marquee-reverse flex gap-4 pb-24 pt-4">{[...integrations.slice().reverse(), ...integrations.slice().reverse()].map(([name, type], index) => <div key={`${name}-${index}`} className="min-w-[190px] border border-border bg-background/60 px-6 py-5 text-left"><p className="text-lg tracking-tight">{name}</p><p className="mt-1 text-xs text-muted-foreground">{type}</p></div>)}</div></section>;
}

export function OptimusSecurity() {
  return <section className="border-b border-border/70"><div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-24 sm:px-10 md:py-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-12"><div><Eyebrow>Trust</Eyebrow><h2 className="optimus-display mt-8 text-balance text-5xl leading-[0.96] tracking-[-0.065em] sm:text-7xl">Your work.<br />Your say.</h2><p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">Freelance work is personal. Your preferences stay private, and every next step remains yours to make.</p><div className="mt-8 flex flex-wrap gap-2">{['Private by default', 'You stay in control', 'Your voice'].map((tag) => <span key={tag} className="border border-border px-3 py-2 font-mono text-[9px] uppercase tracking-widest">{tag}</span>)}</div></div><div className="flex flex-col gap-4">{safeguards.map(({ title, body, icon: Icon }, index) => <article key={title} className={`optimus-security-item flex gap-5 border border-border p-5 sm:p-6 ${index === 0 ? 'is-highlighted' : ''}`}><span className="flex size-10 shrink-0 items-center justify-center border border-border"><Icon size={18} strokeWidth={1.5} /></span><div><h3 className="text-lg tracking-tight">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p></div></article>)}</div></div></section>;
}

export function OptimusDevelopers() {
  const [tab, setTab] = useState<'Find' | 'Review' | 'Reach out'>('Find');
  const snippets = {
    Find: 'const scout = createScout({\n  craft: "product design",\n  budget: [2000, 8000],\n  pace: "weekly"\n})',
    Review: 'const shortlist = await scout.matches({\n  location: "remote",\n  fit: "high",\n  sort: "recent"\n})',
    'Reach out': 'const draft = scout.prepareIntro({\n  opportunity: shortlist[0],\n  tone: "my own voice"\n})',
  };
  return <section id="developers" className="optimus-grid scroll-mt-24 border-b border-border/70"><div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-24 sm:px-10 md:py-32 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-12"><div><Eyebrow>Built around your craft</Eyebrow><h2 className="optimus-display mt-8 text-balance text-5xl leading-[0.96] tracking-[-0.065em] sm:text-7xl">Made for people<br /><span className="text-muted-foreground">who make things.</span></h2><p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">A lightweight, considered workspace for the independent professionals behind great work.</p><div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-7">{[['Your criteria', 'Tune the work you want.'], ['Your voice', 'Write first messages your way.'], ['Your pace', 'Check in when it suits you.'], ['Your next move', 'Keep the final choice yours.']].map(([title, body]) => <div key={title}><h3 className="text-base">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p></div>)}</div></div><div className="optimus-code-window border border-border bg-background/85"><div className="flex items-center justify-between border-b border-border px-5 py-4"><div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground"><Terminal size={15} /> Scout workspace</div><Code2 size={16} strokeWidth={1.5} /></div><div className="flex border-b border-border">{(['Find', 'Review', 'Reach out'] as const).map((label) => <button key={label} type="button" onClick={() => setTab(label)} className={`border-b px-4 py-3 text-xs transition-colors ${tab === label ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground'}`}>{label}</button>)}</div><pre className="min-h-[245px] overflow-x-auto p-6 font-mono text-xs leading-7 text-muted-foreground"><code>{snippets[tab]}</code></pre><div className="border-t border-border px-5 py-4"><a href="/auth" className="inline-flex items-center gap-2 text-sm">Build your scout <ArrowRight size={15} /></a><span className="mx-4 text-border">|</span><span className="text-sm text-muted-foreground">No setup required</span></div></div></div></section>;
}

export function OptimusTestimonials() {
  const [active, setActive] = useState(0);
  const item = testimonials[active];
  const move = (step: number) => setActive((active + step + testimonials.length) % testimonials.length);
  return <section className="border-b border-border/70"><div className="mx-auto max-w-[1400px] px-6 py-24 sm:px-10 md:py-32 lg:px-12"><div className="flex items-center justify-between border-b border-border pb-5"><Eyebrow>What independents say</Eyebrow><span className="font-mono text-[10px] text-muted-foreground">0{active + 1} / 0{testimonials.length}</span></div><div className="grid gap-12 py-12 md:grid-cols-[1.5fr_0.7fr] md:items-center md:py-16"><div><blockquote className="optimus-display text-balance text-4xl leading-[1.08] tracking-[-0.06em] sm:text-6xl">“{item.quote}”</blockquote><div className="mt-10 flex items-center gap-4"><span className="flex size-12 items-center justify-center rounded-full border border-border font-serif text-xl">{item.name.charAt(0)}</span><span><strong className="block text-sm font-medium">{item.name}</strong><span className="mt-1 block text-sm text-muted-foreground">{item.role}</span></span></div></div><div className="border border-border p-6 sm:p-8"><p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">What changed</p><p className="mt-5 text-2xl tracking-[-0.04em]">{item.result}</p><div className="mt-9 flex gap-2">{testimonials.map((quote, index) => <button key={quote.name} type="button" aria-label={`Show testimonial ${index + 1}`} aria-pressed={index === active} onClick={() => setActive(index)} className={`h-1.5 w-5 transition-all ${index === active ? 'w-9 bg-foreground' : 'bg-border'}`} />)}</div><div className="mt-8 flex gap-2"><button type="button" onClick={() => move(-1)} className="flex size-10 items-center justify-center border border-border hover:bg-secondary" aria-label="Previous testimonial"><ChevronLeft size={17} /></button><button type="button" onClick={() => move(1)} className="flex size-10 items-center justify-center border border-border hover:bg-secondary" aria-label="Next testimonial"><ChevronRight size={17} /></button></div></div></div><div className="border-t border-border pt-8 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">A calmer way to find work that fits</div></div></section>;
}

export function OptimusPricing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  return <section id="pricing" className="optimus-pricing scroll-mt-24 border-b border-border/70"><div className="mx-auto max-w-[1400px] px-6 py-24 sm:px-10 md:py-32 lg:px-12"><div className="mx-auto max-w-3xl text-center"><Eyebrow>Pricing</Eyebrow><h2 className="optimus-display mt-7 text-balance text-5xl leading-[0.98] tracking-[-0.065em] sm:text-7xl">A better way to find<br />your next client.</h2><p className="mt-6 text-lg leading-relaxed text-muted-foreground">Start free. Upgrade when your freelance practice is ready for more.</p><div className="mt-7 inline-flex items-center gap-3 border border-border px-4 py-2 font-mono text-[10px] uppercase tracking-wider">Billed monthly</div></div><div className="mt-16 grid border border-foreground/80 md:grid-cols-3">{plans.map((plan) => <article key={plan.name} className={`optimus-plan flex flex-col border-b border-foreground/70 p-6 last:border-b-0 md:border-b-0 md:border-r md:p-9 md:last:border-r-0 ${plan.featured ? 'bg-foreground text-background' : 'bg-background/50'}`}><p className="font-mono text-[10px] tracking-[0.15em] opacity-70">{plan.number}</p><h3 className="mt-5 text-3xl tracking-[-0.04em]">{plan.name}</h3><p className="mt-2 text-sm opacity-70">{plan.description}</p><p className="mt-7"><span className="text-5xl tracking-[-0.06em]">{plan.price}</span><span className="ml-2 text-sm opacity-70">{plan.period}</span></p><div className="my-7 border-t border-current opacity-20" /><ul className="flex flex-1 flex-col gap-4">{plan.features.map((item) => <li key={item} className="flex items-start gap-3 text-sm"><Check size={16} className="mt-0.5 shrink-0" /><span>{item}</span></li>)}</ul><Button variant={plan.featured ? 'secondary' : 'outline'} className={`mt-9 h-12 rounded-none ${plan.featured ? 'bg-background text-foreground hover:bg-background/90' : 'border-border bg-transparent text-foreground hover:bg-secondary'}`} disabled={plan.disabled} onClick={() => { if (plan.disabled) return; navigate(user ? (plan.name === 'Pro' ? '/billing' : '/dashboard') : '/auth'); }}>{plan.cta}<ArrowRight className="ml-2 size-4" /></Button></article>)}</div><p className="mt-6 text-center text-xs text-muted-foreground">No credit card required to start. <button className="underline underline-offset-4" onClick={() => navigate('/pricing')}>See full plan details</button></p></div></section>;
}

export function OptimusCta() {
  const navigate = useNavigate();
  return <section className="optimus-cta optimus-grid relative overflow-hidden border-b border-border/70"><div className="mx-auto grid min-h-[560px] max-w-[1400px] gap-10 px-6 py-24 sm:px-10 md:items-center md:py-32 lg:grid-cols-[1fr_auto] lg:px-12"><div><Eyebrow>Ready when you are</Eyebrow><h2 className="optimus-display mt-8 max-w-4xl text-balance text-5xl leading-[0.96] tracking-[-0.065em] sm:text-7xl">Make room for<br />the work you want.</h2><p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">Start with your next search. Stay for a more intentional way to build your freelance practice.</p><div className="mt-9 flex flex-wrap gap-3"><Button size="lg" className="h-12 rounded-full px-6" onClick={() => navigate('/auth')}>Start scouting <ArrowRight className="ml-2 size-4" /></Button><Button size="lg" variant="outline" className="h-12 rounded-full border-border bg-background/70 px-6" onClick={() => navigate('/pricing')}>View pricing</Button></div><p className="mt-5 font-mono text-[10px] tracking-widest text-muted-foreground">Your next chapter starts with one good lead.</p></div><div className="optimus-cta-mark hidden size-64 items-center justify-center border border-border lg:flex"><Zap size={45} strokeWidth={1} /></div></div></section>;
}

export function OptimusFooter() {
  return <footer className="optimus-footer"><div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-12 sm:px-10 md:grid-cols-[1.45fr_1fr_1fr_1fr] lg:px-12"><div><a href="/" className="inline-flex items-baseline gap-2 text-xl tracking-[-0.05em]">ClientScout<span className="font-mono text-[9px]">TM</span></a><p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">A clearer path to your next great freelance client.</p><div className="mt-6 flex gap-5 text-sm text-muted-foreground"><a href="https://www.linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a></div></div>{[['Product', ['Features', '#features'], ['How it works', '#how-it-works'], ['Pricing', '#pricing']], ['Your account', ['Sign in', '/auth'], ['Get started', '/auth'], ['Billing', '/billing']], ['Explore', ['Opportunities', '/leads'], ['Your profile', '/profile'], ['Settings', '/settings']]].map(([heading, ...items]) => <div key={heading as string}><p className="font-mono text-[10px] uppercase tracking-[0.14em]">{heading}</p><div className="mt-5 flex flex-col items-start gap-3 text-sm text-muted-foreground">{items.map((item) => <a key={item[0] as string} href={item[1] as string} className="transition-colors hover:text-foreground">{item[0]}</a>)}</div></div>)}</div><div className="border-t border-border/70"><div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-6 py-5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground sm:px-10 md:flex-row md:items-center md:justify-between lg:px-12"><span>© {new Date().getFullYear()} ClientScout</span><span>Find work that fits.</span></div></div></footer>;
}
