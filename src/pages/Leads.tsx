import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import {
  Search,
  Filter,
  ExternalLink,
  Loader2,
  Target,
  ArrowUpDown,
} from 'lucide-react';

interface Lead {
  id: string;
  platform: string;
  budget: string | null;
  description: string;
  match_score: number;
  url: string | null;
  status: string;
  created_at: string;
}

export default function Leads() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchLeads();
    }
  }, [user]);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (error: any) {
      toast.error('Failed to fetch leads');
    } finally {
      setLeadsLoading(false);
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'bg-success text-success-foreground';
    if (score >= 60) return 'bg-warning text-warning-foreground';
    return 'bg-muted text-muted-foreground';
  };

  const getPlatformColor = (platform: string) => {
    const colors: Record<string, string> = {
      upwork: 'bg-green-500/10 text-green-600 border-green-500/20',
      fiverr: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      freelancer: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
      toptal: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    };
    return colors[platform.toLowerCase()] || 'bg-muted text-muted-foreground';
  };

  // Get unique platforms for filter
  const platforms = [...new Set(leads.map((l) => l.platform))];

  // Filter and sort leads
  const filteredLeads = leads
    .filter((lead) => {
      const matchesSearch = lead.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.platform.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPlatform = platformFilter === 'all' || lead.platform.toLowerCase() === platformFilter.toLowerCase();
      return matchesSearch && matchesPlatform;
    })
    .sort((a, b) => {
      if (sortBy === 'score') {
        return b.match_score - a.match_score;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  if (loading) {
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
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Your opportunity pipeline</p>
            <h1 className="page-heading mt-2">Leads</h1>
            <p className="mt-2 text-muted-foreground">All your matched opportunities in one place</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="glass rounded-2xl p-4"><p className="text-xs text-muted-foreground">Total opportunities</p><p className="mt-2 font-display text-2xl font-semibold">{leads.length}</p></div>
          <div className="glass rounded-2xl p-4"><p className="text-xs text-muted-foreground">Strong matches</p><p className="mt-2 font-display text-2xl font-semibold">{leads.filter((lead) => lead.match_score >= 80).length}</p></div>
          <div className="glass rounded-2xl p-4"><p className="text-xs text-muted-foreground">Saved for later</p><p className="mt-2 font-display text-2xl font-semibold">{leads.filter((lead) => lead.status === 'saved').length}</p></div>
          <div className="glass rounded-2xl p-4"><p className="text-xs text-muted-foreground">New this week</p><p className="mt-2 font-display text-2xl font-semibold">{leads.filter((lead) => new Date(lead.created_at).getTime() >= Date.now() - 7 * 24 * 60 * 60 * 1000).length}</p></div>
        </div>

        {/* Filters */}
        <Card className="glass">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search leads..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={platformFilter} onValueChange={setPlatformFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  {platforms.map((platform) => (
                    <SelectItem key={platform} value={platform.toLowerCase()}>
                      {platform}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'date' | 'score')}>
                <SelectTrigger className="w-full md:w-48">
                  <ArrowUpDown className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Newest First</SelectItem>
                  <SelectItem value="score">Highest Score</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Leads Table */}
        <Card className="glass overflow-hidden">
          {leadsLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-16" />
                </div>
              ))}
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="p-12 text-center">
              <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display font-semibold text-lg mb-2">No leads found</h3>
              <p className="text-muted-foreground">
                {searchQuery || platformFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Run the AI Agent to find new opportunities'}
              </p>
            </div>
          ) : (
            <>
            <div className="grid gap-3 p-3 md:hidden">
              {filteredLeads.map((lead) => (
                <button key={lead.id} type="button" onClick={() => navigate(`/leads/${lead.id}`)} className="glass rounded-2xl p-4 text-left transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <div className="flex items-start justify-between gap-3">
                    <Badge variant="outline" className={getPlatformColor(lead.platform)}>{lead.platform}</Badge>
                    <Badge className={getMatchScoreColor(lead.match_score)}>{lead.match_score}% match</Badge>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed">{lead.description}</p>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    <span className="truncate">{lead.budget || 'Budget not listed'}</span>
                    <span className="shrink-0">{new Date(lead.created_at).toLocaleDateString()}</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Platform</TableHead>
                    <TableHead className="min-w-[300px]">Description</TableHead>
                    <TableHead>Budget</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads.map((lead) => (
                    <TableRow
                      key={lead.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => navigate(`/leads/${lead.id}`)}
                    >
                      <TableCell>
                        <Badge variant="outline" className={getPlatformColor(lead.platform)}>
                          {lead.platform}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="line-clamp-2 text-sm">{lead.description}</p>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {lead.budget || '—'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={getMatchScoreColor(lead.match_score)}>
                          {lead.match_score}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {new Date(lead.created_at).toLocaleDateString()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {lead.url && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(lead.url!, '_blank');
                            }}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            </>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
