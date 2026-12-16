import { useState } from 'react';
import { useTheme } from 'next-themes';
import { Check } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const legalCopy: Record<string, string> = {
  Privacy: 'ClientScout uses account information and the preferences you provide to operate your workspace and tailor lead discovery. Avoid submitting sensitive personal or client information unless it is needed for your use of the service. For questions about your account data, contact the ClientScout team.',
  Terms: 'Use ClientScout only for lawful professional purposes. You remain responsible for reviewing opportunities, verifying information, and approving any proposal before it is sent. Features and availability may change as the service evolves.',
  Cookies: 'ClientScout may use essential browser storage to keep the application working, remember your selected appearance, and support sign-in. Your browser settings can control or clear site storage; doing so may sign you out or reset preferences.',
  Security: 'ClientScout uses hosted authentication and database services to support account access and workspace data. Use a unique password, keep your sign-in credentials private, and report suspected unauthorized account access to the ClientScout team.',
};

function AppearanceIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 3a9 9 0 0 0 0 18V3Z" fill="currentColor" />
    </svg>
  );
}

function AppearanceMenu() {
  const { theme, setTheme } = useTheme();
  const options = [
    { value: 'light', label: 'Light' },
    { value: 'system', label: 'System' },
    { value: 'dark', label: 'Dark' },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Appearance"
          className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <AppearanceIcon />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {options.map(({ value, label }) => (
          <DropdownMenuItem key={value} onClick={() => setTheme(value)}>
            <span>{label}</span>
            {theme === value && <Check className="ml-auto size-4" aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function SiteFooter() {
  const [activeLegal, setActiveLegal] = useState<string | null>(null);

  return (
    <>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} ClientScout</span>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {Object.keys(legalCopy).map((label) => (
              <button key={label} type="button" onClick={() => setActiveLegal(label)} className="transition-colors hover:text-foreground">
                {label === 'Terms' ? 'Terms of Service' : label === 'Cookies' ? 'Cookie Policy' : `${label} Policy`}
              </button>
            ))}
          </nav>
          <AppearanceMenu />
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
