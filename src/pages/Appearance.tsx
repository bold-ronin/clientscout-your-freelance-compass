import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Monitor, Moon, Sun, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const appearanceOptions = [
  { value: 'light', label: 'Light', detail: 'Bright, clear surfaces for daytime work.', icon: Sun },
  { value: 'dark', label: 'Dark', detail: 'A quieter canvas for focused sessions.', icon: Moon },
  { value: 'system', label: 'System', detail: 'Follow the appearance set on your device.', icon: Monitor },
] as const;

export default function Appearance() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  if (loading) return <DashboardLayout><div className="h-64" /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="space-y-3">
          <p className="eyebrow">Workspace preferences</p>
          <h1 className="page-heading">Appearance</h1>
          <p className="max-w-2xl text-muted-foreground">Set the visual tone of your ClientScout workspace. Your choice updates instantly.</p>
        </header>

        <section className="grid gap-4 md:grid-cols-3" aria-label="Theme options">
          {appearanceOptions.map(({ value, label, detail, icon: Icon }) => {
            const selected = theme === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => setTheme(value)}
                className={cn('glass group rounded-3xl p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', selected && 'border-primary/55 shadow-[0_16px_48px_-28px_hsl(var(--primary)/.6)]')}
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className={cn('grid size-11 place-items-center rounded-2xl border border-border/70 bg-background/65', selected && 'border-primary/30 text-primary')}><Icon aria-hidden="true" className="size-5" /></span>
                  {selected && <Badge className="gap-1"><Check aria-hidden="true" className="size-3.5" />Active</Badge>}
                </div>
                <h2 className="font-display text-lg font-semibold">{label}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{detail}</p>
              </button>
            );
          })}
        </section>

        <Card className="glass overflow-hidden rounded-3xl">
          <CardHeader className="border-b border-border/60 p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><Sparkles aria-hidden="true" className="size-5" /></span>
              <div>
                <CardTitle className="font-display">A calmer workspace</CardTitle>
                <CardDescription className="mt-1">Glass surfaces, clear contrast, and a restrained indigo accent keep your opportunities in focus.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-5 sm:p-7">
            <div className="glass-static flex flex-col gap-5 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Live preview</p>
                <p className="mt-2 truncate font-display text-lg font-semibold">Your next great client is closer.</p>
                <p className="mt-1 text-sm text-muted-foreground">This sample reflects your current theme.</p>
              </div>
              <div className="flex shrink-0 items-center gap-2 rounded-xl border border-border/70 bg-background/70 p-2">
                <span className="size-3 rounded-full bg-primary" />
                <span className="size-3 rounded-full bg-secondary" />
                <span className="size-3 rounded-full border border-border bg-card" />
                <span className="ml-2 text-xs text-muted-foreground">{appearanceOptions.find((option) => option.value === theme)?.label ?? 'System'} mode</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
