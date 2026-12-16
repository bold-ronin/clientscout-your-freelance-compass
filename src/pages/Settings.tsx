import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { Save, X, Plus, Loader2, Sun, Moon, Monitor } from 'lucide-react';

interface UserSettings {
  id: string;
  keywords: string[];
  platforms: string[];
  min_budget: number;
  max_budget: number;
  notifications_enabled: boolean;
  timezone: string;
}

const AVAILABLE_PLATFORMS = ['Upwork', 'Fiverr', 'Freelancer', 'Toptal', 'PeoplePerHour', 'Guru'];
const TIMEZONES = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Europe/Paris', label: 'Paris (CET)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
];

export default function Settings() {
  const { user, loading } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [newKeyword, setNewKeyword] = useState('');

  const [keywords, setKeywords] = useState<string[]>([]);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [budgetRange, setBudgetRange] = useState([0, 10000]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [timezone, setTimezone] = useState('UTC');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchSettings();
    }
  }, [user]);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setSettings(data);
        setKeywords(data.keywords || []);
        setPlatforms(data.platforms || []);
        setBudgetRange([data.min_budget || 0, data.max_budget || 10000]);
        setNotificationsEnabled(data.notifications_enabled ?? true);
        setTimezone(data.timezone || 'UTC');
      }
    } catch (error: unknown) {
      console.error('Error fetching settings:', error);
    } finally {
      setSettingsLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      const settingsData = {
        user_id: user.id,
        keywords,
        platforms,
        min_budget: budgetRange[0],
        max_budget: budgetRange[1],
        notifications_enabled: notificationsEnabled,
        timezone,
      };

      if (settings) {
        const { error } = await supabase
          .from('user_settings')
          .update(settingsData)
          .eq('id', settings.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('user_settings').insert(settingsData);
        if (error) throw error;
      }

      toast.success('Settings saved successfully!');
      fetchSettings();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter((k) => k !== keyword));
  };

  const togglePlatform = (platform: string) => {
    if (platforms.includes(platform)) {
      setPlatforms(platforms.filter((p) => p !== platform));
    } else {
      setPlatforms([...platforms, platform]);
    }
  };

  if (loading || settingsLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold">Settings</h1>
            <p className="text-muted-foreground mt-1">Configure your lead matching preferences</p>
          </div>
          <Button onClick={saveSettings} disabled={isSaving} className="gradient-primary">
            {isSaving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>

        <Card className="glass">
          <CardHeader>
            <CardTitle className="font-display">Appearance</CardTitle>
            <CardDescription>Choose how ClientScout looks on this device</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="inline-flex rounded-xl border border-border bg-secondary/60 p-1" role="group" aria-label="Color theme">
              {[{ value: 'light', label: 'Light', Icon: Sun }, { value: 'dark', label: 'Dark', Icon: Moon }, { value: 'system', label: 'System', Icon: Monitor }].map(({ value, label, Icon }) => (
                <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${theme === value ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
                  <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Keywords */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="font-display">Keywords</CardTitle>
            <CardDescription>
              Add keywords that match your skills and the type of work you're looking for
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="e.g. React, Node.js, UI/UX"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
              />
              <Button onClick={addKeyword} variant="secondary">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {keywords.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {keywords.map((keyword) => (
                  <Badge key={keyword} variant="secondary" className="gap-1 py-1.5 px-3">
                    {keyword}
                    <button
                      onClick={() => removeKeyword(keyword)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No keywords added yet</p>
            )}
          </CardContent>
        </Card>

        {/* Platforms */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="font-display">Platforms</CardTitle>
            <CardDescription>Select the freelance platforms you want to monitor</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_PLATFORMS.map((platform) => (
                <Badge
                  key={platform}
                  variant={platforms.includes(platform) ? 'default' : 'outline'}
                  className={`cursor-pointer py-2 px-4 transition-all ${
                    platforms.includes(platform) ? 'gradient-primary' : 'hover:bg-muted'
                  }`}
                  onClick={() => togglePlatform(platform)}
                >
                  {platform}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Budget Range */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="font-display">Budget Range</CardTitle>
            <CardDescription>Set your minimum and maximum budget preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between text-sm font-medium">
              <span>${budgetRange[0].toLocaleString()}</span>
              <span>${budgetRange[1].toLocaleString()}</span>
            </div>

            <Slider
              value={budgetRange}
              onValueChange={setBudgetRange}
              min={0}
              max={50000}
              step={100}
              className="mt-2"
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="min-budget">Minimum</Label>
                <Input
                  id="min-budget"
                  type="number"
                  value={budgetRange[0]}
                  onChange={(e) => setBudgetRange([Number(e.target.value), budgetRange[1]])}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="max-budget">Maximum</Label>
                <Input
                  id="max-budget"
                  type="number"
                  value={budgetRange[1]}
                  onChange={(e) => setBudgetRange([budgetRange[0], Number(e.target.value)])}
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Timezone & Notifications */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="font-display">Preferences</CardTitle>
            <CardDescription>Configure your timezone and notification settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Timezone</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger>
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>
                      {tz.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive email alerts for new matching leads
                </p>
              </div>
              <Switch
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
