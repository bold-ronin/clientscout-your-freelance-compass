import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ThemeModeSwitcher } from '@/components/ThemeModeSwitcher';

const legalPages = {
  'Privacy Policy': 'ClientScout uses account and profile information to provide lead discovery, matching, and proposal tools. Your information is used to operate and improve the service, and is not sold. You can manage your profile and preferences in Settings. For privacy requests, contact the ClientScout team.',
  'Terms of Service': 'Use ClientScout only for lawful freelance-work discovery. You are responsible for reviewing leads and proposals before acting on them. Availability and match scores are provided as guidance and are not guarantees. Service features may evolve as ClientScout develops.',
  'Cookie Policy': 'ClientScout uses essential browser storage to maintain your session and remember your appearance preference. These technologies support core product functionality. You can clear browser data at any time, though this may sign you out or reset preferences.',
  'Security Policy': 'ClientScout uses Supabase authentication and access controls to protect account data. Keep your sign-in credentials private, use a unique password, and contact the team promptly if you suspect unauthorized account activity.',
} as const;

type LegalPage = keyof typeof legalPages;

export function LandingFooter() {
  const [activePage, setActivePage] = useState<LegalPage | null>(null);

  return (
    <>
      <section className="border-y border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Make room for the work you want.</h2>
            <p className="mt-2 text-muted-foreground">Start with a better shortlist. Take it from there.</p>
          </div>
          <a href="/auth" className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Get started <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </section>
      <footer className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div className="max-w-xs">
              <a href="/" className="flex items-center gap-3" aria-label="ClientScout home">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Search size={17} strokeWidth={1.5} aria-hidden="true" /></span>
                <span className="font-display text-lg font-semibold tracking-tight">ClientScout</span>
              </a>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">A clearer path to freelance work that fits your craft, rates, and goals.</p>
            </div>
            <FooterColumn title="Product" links={['How it works', 'Pricing', 'Get started']} onLegal={setActivePage} />
            <FooterColumn title="Resources" links={['Freelance matching', 'AI assistant', 'Your workspace']} onLegal={setActivePage} />
            <FooterColumn title="Legal" links={['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Security Policy']} onLegal={setActivePage} />
          </div>
          <div className="mt-10 flex flex-col gap-4 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} ClientScout. All rights reserved.</span>
            <ThemeModeSwitcher iconOnly className="self-start sm:self-auto" />
          </div>
        </div>
      </footer>
      <Dialog open={activePage !== null} onOpenChange={(open) => !open && setActivePage(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{activePage}</DialogTitle>
            <DialogDescription className="pt-2 leading-relaxed">{activePage ? legalPages[activePage] : ''}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}

function FooterColumn({ title, links, onLegal }: { title: string; links: string[]; onLegal: (page: LegalPage) => void }) {
  const destinations: Record<string, string> = {
    'How it works': '/#how-it-works',
    Pricing: '/pricing',
    'Get started': '/auth',
    'Freelance matching': '/leads',
    'AI assistant': '/chat',
    'Your workspace': '/dashboard',
  };

  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-4 flex flex-col gap-3">
        {links.map((label) => (
          <li key={label}>
            {label in legalPages ? (
              <button type="button" onClick={() => onLegal(label as LegalPage)} className="text-left text-sm text-muted-foreground transition-colors hover:text-foreground">{label}</button>
            ) : (
              <a href={destinations[label]} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{label}</a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
