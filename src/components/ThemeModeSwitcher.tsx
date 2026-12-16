import { useTheme } from 'next-themes';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

const modes = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const;

interface ThemeModeSwitcherProps {
  iconOnly?: boolean;
  className?: string;
}

export function ThemeModeSwitcher({ iconOnly = false, className }: ThemeModeSwitcherProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div role="group" aria-label="Appearance" className={cn('inline-flex rounded-xl border border-border bg-muted/60 p-1', className)}>
      {modes.map(({ value, label, icon: Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-lg text-muted-foreground transition-all duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              iconOnly ? 'size-9' : 'min-w-24 px-3 py-2 text-sm',
              active && 'bg-background text-foreground shadow-sm ring-1 ring-border'
            )}
          >
            <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
            {!iconOnly && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
