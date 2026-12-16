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
import { Save, X, Plus, Loader2, Monitor } from 'lucide-react';
import { ThemeModeSwitcher } from '@/components/ThemeModeSwitcher';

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
    } catch (error: any) {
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
    } catch (error: any) {
      toast.error(error.message || 'Failed to save settings');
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
      <div className="mx-auto max-w-3xl space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Make ClientScout yours</p>
            <h1 className="page-heading mt-2">Settings</h1>
            <p className="mt-2 text-muted-foreground">Tune the signals that shape your lead recommendations.</p>
          </div>
          <Button onClick={saveSettings} disabled={isSaving} className="w-full gradient-primary sm:w-auto">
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
            <div className="flex items-start gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.08] text-primary"><Monitor size={18} strokeWidth={1.5} aria-hidden="true" /></span>
              <div><CardTitle className="font-display">Appearance</CardTitle><CardDescription>Choose a theme for ClientScout, or follow your device preference.</CardDescription></div>
            </div>
          </CardHeader>
          <CardContent><ThemeModeSwitcher /></CardContent>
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
                onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229 && addKeyword()}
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
