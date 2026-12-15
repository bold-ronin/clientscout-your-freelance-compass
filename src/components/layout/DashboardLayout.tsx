import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSidebarContext } from '@/contexts/SidebarContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  LayoutDashboard,
  Target,
  MessageSquare,
  Settings,
  CreditCard,
  Palette,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
  Monitor,
  Moon,
  Sun,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import { useTheme } from 'next-themes';

interface DashboardLayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/leads', label: 'Leads', icon: Target },
  { href: '/chat', label: 'AI Chat', icon: MessageSquare },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '/billing', label: 'Billing', icon: CreditCard },
  { href: '/appearance', label: 'Appearance', icon: Palette },
];

const themeOptions = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { collapsed, setCollapsed } = useSidebarContext();
  const { theme, setTheme } = useTheme();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const userInitials = user?.email?.charAt(0).toUpperCase() || 'U';
  const currentTheme = themeOptions.find(t => t.value === theme) || themeOptions[0];

  return (
    <TooltipProvider delayDuration={0}>
      <div className="min-h-screen bg-background">
        {/* Sidebar - Desktop */}
        <aside 
          className={cn(
            "hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:flex-col transition-all duration-300 ease-in-out p-3",
            collapsed ? "lg:w-16" : "lg:w-64"
          )}
        >
          <div className="flex grow flex-col overflow-y-auto rounded-3xl border border-sidebar-border bg-sidebar shadow-[0_20px_60px_-32px_hsl(var(--foreground)/0.24)]">
            {/* Header with Logo and Toggle */}
            <div className={cn(
              "flex items-center h-14 border-b border-border px-3",
              collapsed ? "justify-center" : "justify-between"
            )}>
              <Link to="/dashboard" className={cn(
                "flex items-center gap-2.5",
                collapsed && "justify-center"
              )}>
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-primary-foreground" />
                </div>
                {!collapsed && (
                  <span className="font-display font-semibold text-lg text-foreground">ClientScout</span>
                )}
              </Link>
              {!collapsed && (
                <button
                  onClick={() => setCollapsed(true)}
                  className="p-1.5 rounded-md hover:bg-sidebar-accent text-muted-foreground hover:text-foreground transition-colors"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Expand button when collapsed */}
            {collapsed && (
              <div className="px-3 py-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setCollapsed(false)}
                      className="w-full p-2 rounded-md hover:bg-sidebar-accent text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center"
                    >
                      <PanelLeft className="w-4 h-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="right">Expand sidebar</TooltipContent>
                </Tooltip>
              </div>
            )}

            {/* Navigation */}
            <nav className="flex flex-1 flex-col px-3 py-2">
              <ul className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.href;
                  const linkContent = (
                    <Link
                      to={item.href}
                      className={cn(
                        'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-sidebar-accent text-foreground'
                          : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground',
                        collapsed && 'justify-center px-2'
                      )}
                    >
                      <item.icon className={cn(
                        'w-5 h-5 flex-shrink-0',
                        isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                      )} />
                      {!collapsed && item.label}
                    </Link>
                  );

                  return (
                    <li key={item.href}>
                      {collapsed ? (
                        <Tooltip>
                          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                          <TooltipContent side="right">{item.label}</TooltipContent>
                        </Tooltip>
                      ) : (
                        linkContent
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* Theme Switcher - Dropdown */}
              <div className="mt-auto pt-4 border-t border-border">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className={cn(
                      "flex items-center rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition-colors",
                      collapsed ? "w-full justify-center p-2.5" : "w-full gap-3 px-3 py-2.5"
                    )}>
<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 2a10 10 0 0 0 0 20V2z" fill="currentColor" stroke="none" />
                      </svg>
                      {!collapsed && (
                        <>
                          <span className="text-sm font-medium">Appearance</span>
                          <span className="ml-auto text-xs text-muted-foreground/60">{currentTheme.label}</span>
                        </>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="start"
                    side="right" 
                    sideOffset={8}
                    className="w-40 z-50"
                  >
                    {themeOptions.map((option) => {
                      const isSelected = theme === option.value;
                      return (
                        <DropdownMenuItem
                          key={option.value}
                          onClick={() => setTheme(option.value)}
                          className={cn(
                            "flex items-center gap-2 cursor-pointer",
                            isSelected && "bg-sidebar-accent"
                          )}
                        >
                          <option.icon className={cn(
                            "w-4 h-4",
                            isSelected ? "text-primary" : "text-muted-foreground"
                          )} />
                          <span>{option.label}</span>
                          {isSelected && (
                            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                          )}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </nav>

            {/* User Menu */}
            <div className="p-3 border-t border-border">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className={cn(
                    "flex items-center gap-3 w-full rounded-lg p-2 hover:bg-sidebar-accent transition-colors",
                    collapsed && "justify-center"
                  )}>
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarImage src={user?.user_metadata?.avatar_url} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                    {!collapsed && (
                      <div className="flex-1 text-left min-w-0">
                        <p className="text-sm font-medium truncate text-foreground">
                          {user?.user_metadata?.full_name || 'User'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                      </div>
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align={collapsed ? "center" : "start"} side={collapsed ? "right" : "top"} className="w-56">
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/settings')}>
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </aside>

        {/* Mobile Header */}
        <div className="sticky top-0 z-40 flex items-center gap-x-4 border-b border-border/70 bg-background/85 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="-m-2.5 rounded-xl p-2.5 text-foreground transition-colors hover:bg-muted"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold">ClientScout</span>
          </div>
          <Avatar className="h-7 w-7">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {userInitials}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className="fixed inset-y-0 left-0 w-full max-w-xs bg-sidebar border-r border-border p-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
                  </div>
                  <span className="font-display font-semibold">ClientScout</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-md hover:bg-sidebar-accent">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-sidebar-accent text-foreground'
                          : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground'
                      )}
                    >
                      <item.icon className={cn(
                        'w-5 h-5',
                        isActive ? 'text-primary' : 'text-muted-foreground'
                      )} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Mobile Theme - Dropdown */}
              <div className="mt-6 pt-4 border-t border-border">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition-colors">
                      <currentTheme.icon className="w-5 h-5" />
                      <span>Appearance</span>
                      <span className="ml-auto text-xs text-muted-foreground/60">{currentTheme.label}</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" side="top" className="w-40">
                    {themeOptions.map((option) => {
                      const isSelected = theme === option.value;
                      return (
                        <DropdownMenuItem
                          key={option.value}
                          onClick={() => setTheme(option.value)}
                          className={cn(
                            "flex items-center gap-2 cursor-pointer",
                            isSelected && "bg-sidebar-accent"
                          )}
                        >
                          <option.icon className={cn(
                            "w-4 h-4",
                            isSelected ? "text-primary" : "text-muted-foreground"
                          )} />
                          <span>{option.label}</span>
                          {isSelected && (
                            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                          )}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="absolute bottom-4 left-4 right-4">
                <Button variant="outline" size="sm" className="w-full" onClick={handleSignOut}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign out
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className={cn(
          "transition-all duration-300 ease-in-out overflow-x-hidden",
          collapsed ? "lg:pl-16" : "lg:pl-64"
        )}>
          <div className="p-4 lg:p-8 overflow-x-hidden">{children}</div>
        </main>
      </div>
    </TooltipProvider>
  );
}
