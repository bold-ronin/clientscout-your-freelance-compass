import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { Moon, Monitor, Search, Sun } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const legalCopy: Record<string, string> = {
  Privacy: 'ClientScout uses account information and the preferences you provide to operate your workspace and tailor lead discovery. Avoid submitting sensitive personal or client information unless it is needed for your use of the service. For questions about your account data, contact the ClientScout team.',
  Terms: 'Use ClientScout only for lawful professional purposes. You remain responsible for reviewing opportunities, verifying information, and approving any proposal before it is sent. Features and availability may change as the service evolves.',
  Cookies: 'ClientScout may use essential browser storage to keep the application working, remember your selected appearance, and support sign-in. Your browser settings can control or clear site storage; doing so may sign you out or reset preferences.',
  Security: 'ClientScout uses hosted authentication and database services to support account access and workspace data. Use a unique password, keep your sign-in credentials private, and report suspected unauthorized account access to the ClientScout team.',
};

function ThemeModePill() {
  const { theme, setTheme } = useTheme();
  const options = [
    { value: 'light', label: 'Light theme', Icon: Sun },
    { value: 'system', label: 'System theme', Icon: Monitor },
    { value: 'dark', label: 'Dark theme', Icon: Moon },
  ];

  return (
    <ToggleGroup
      type="single"
      value={theme}
      onValueChange={(value) => { if (value) setTheme(value); }}
      aria-label="Color theme"
      className="inline-flex items-center gap-0 rounded-full border border-border bg-secondary/70 p-1"
    >
      {options.map(({ value, label, Icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          aria-label={label}
          className="size-8 rounded-full border-0 bg-transparent p-0 text-muted-foreground hover:bg-muted hover:text-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm"
        >
          <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export default function SiteFooter() {
  const navigate = useNavigate();
  const [activeLegal, setActiveLegal] = useState<string | null>(null);

  return (
    <>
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
                  <button key={label} type="button" onClick={() => setActiveLegal(label)} className="w-fit text-left transition-colors hover:text-foreground">
                    {label === 'Terms' ? 'Terms of Service' : label === 'Cookies' ? 'Cookie Policy' : `${label} Policy`}
                  </button>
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
    </>
  );
}
