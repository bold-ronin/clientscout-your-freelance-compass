import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const links = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Developers', href: '#developers' },
  { label: 'Pricing', href: '#pricing' },
];

export function OptimusNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="optimus-nav-wrap fixed inset-x-0 top-3 z-50 px-5 sm:top-4 sm:px-10">
      <nav className="optimus-nav mx-auto flex h-14 max-w-[1160px] items-center justify-between rounded-2xl border border-border/80 bg-background/90 px-5 shadow-[0_10px_25px_hsl(var(--foreground)/0.12)] backdrop-blur-xl sm:px-8" aria-label="Main navigation">
        <a href="/" className="flex items-baseline gap-2 text-xl tracking-[-0.05em] text-foreground" aria-label="ClientScout home">
          ClientScout <span className="font-mono text-[9px] tracking-normal text-muted-foreground">TM</span>
        </a>
        <div className="hidden items-center gap-10 md:flex">
          {links.map((link) => <a key={link.href} href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{link.label}</a>)}
        </div>
        <div className="hidden items-center gap-5 sm:flex">
          <button onClick={() => navigate('/auth')} className="text-sm text-muted-foreground transition-colors hover:text-foreground">Sign in</button>
          <Button onClick={() => navigate('/auth')} className="h-9 rounded-full px-5 text-xs">Start scouting</Button>
        </div>
        <button type="button" className="flex size-9 items-center justify-center rounded-full border border-border md:hidden" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>
      {menuOpen && <div className="mx-auto mt-2 flex max-w-[1160px] flex-col gap-1 rounded-2xl border border-border bg-background p-3 shadow-xl md:hidden">
        {links.map((link) => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="rounded-xl px-4 py-3 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground">{link.label}</a>)}
        <button onClick={() => { setMenuOpen(false); navigate('/auth'); }} className="rounded-xl px-4 py-3 text-left text-sm text-muted-foreground hover:bg-secondary hover:text-foreground">Sign in</button>
        <Button onClick={() => navigate('/auth')} className="mt-1 h-10 rounded-full">Start scouting</Button>
      </div>}
    </header>
  );
}
