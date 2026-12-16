import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CircularProgress } from '@/components/ui/circular-progress';
import { UpgradeModal } from '@/components/UpgradeModal';
import { toast } from 'sonner';
import {
  TrendingUp,
  Sparkles,
  Clock,
  MessageSquare,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Target,
  DollarSign,
  Zap,
  Radar,
  Activity,
  Bot,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Lead {
  id: string;
  platform: string;
  budget: string | null;
  description: string;
  match_score: number;
  created_at: string;
}

interface AgentRun {
  id: string;
  status: string;
  leads_found: number;
  started_at: string | null;
  completed_at: string | null;
}

const LEADS_PER_PAGE = 6;

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [allLeads, setAllLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(true);
  const [leadsError, setLeadsError] = useState('');
  const [agentStatus, setAgentStatus] = useState<'idle' | 'running'>('idle');
  const [lastRun, setLastRun] = useState<AgentRun | null>(null);
  const [isRunningAgent, setIsRunningAgent] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeMessage, setUpgradeMessage] = useState<string>();


  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchLeads();
      fetchAgentStatus();
    }
  }, [user]);

  const fetchLeads = async () => {
    setLeadsError('');
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAllLeads(data || []);
      setLeads(data?.slice(0, LEADS_PER_PAGE) || []);
    } catch (error: unknown) {
      console.error('[v0] Could not load leads:', error);
      setLeadsError('We could not load your leads. Check your connection and try again.');
    } finally {
      setLeadsLoading(false);
    }
  };

  const fetchAgentStatus = async () => {
    try {
      const { data } = await supabase
        .from('agent_runs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        setLastRun(data);
        setAgentStatus(data.status === 'running' ? 'running' : 'idle');
      }
    } catch (error) {
      console.error('Error fetching agent status:', error);
    }
  };

  const runAIAgent = async () => {
    if (!user) return;
    
    setIsRunningAgent(true);
    setAgentStatus('running');

    let runId: string | null = null;
    try {
      // Create agent run record
      const { data: runData, error: runError } = await supabase
        .from('agent_runs')
        .insert({
          user_id: user.id,
          status: 'running',
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (runError) throw runError;
      runId = runData.id;

      // Call the edge function
      const { data, error } = await supabase.functions.invoke('run-agent');
      
      if (error) throw error;
      
      if (data?.upgrade_required) {
        await supabase
          .from('agent_runs')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            leads_found: 0,
          })
          .eq('id', runId);

        setUpgradeMessage(data.error);
        setShowUpgradeModal(true);
        return;
      }

      // Update agent run record
      const { error: completionError } = await supabase
        .from('agent_runs')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          leads_found: data?.leads_count || 0,
        })
        .eq('id', runId);
      if (completionError) throw completionError;

      toast.success(`Found ${data?.leads_count || 0} new leads!`);
      fetchLeads();
      fetchAgentStatus();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to run AI agent';
      if (runId) {
        try {
          const { error: statusError } = await supabase
            .from('agent_runs')
            .update({ status: 'failed', completed_at: new Date().toISOString() })
            .eq('id', runId);
          if (statusError) console.error('[v0] Could not mark agent run as failed:', statusError.message);
        } catch (statusError) {
          console.error('[v0] Could not mark agent run as failed:', statusError);
        }
      }
      toast.error(message);
      setAgentStatus('idle');
    } finally {
      setIsRunningAgent(false);
      setAgentStatus('idle');
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'bg-success text-success-foreground';
    if (score >= 60) return 'bg-warning text-warning-foreground';
    return 'bg-muted text-muted-foreground';
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 animate-pulse" />
            <Loader2 className="w-8 h-8 animate-spin text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const todayLeads = allLeads.filter((l) => {
    const today = new Date().toDateString();
    return new Date(l.created_at).toDateString() === today;
  }).length;

  const highMatchLeads = allLeads.filter((l) => l.match_score >= 80).length;
  const highMatchPercentage = allLeads.length > 0 ? Math.round((highMatchLeads / allLeads.length) * 100) : 0;
  const todayPercentage = allLeads.length > 0 ? Math.round((todayLeads / allLeads.length) * 100) : 0;

  // Pagination
  const totalPages = Math.ceil(allLeads.length / LEADS_PER_PAGE);
  const paginatedLeads = allLeads.slice((currentPage - 1) * LEADS_PER_PAGE, currentPage * LEADS_PER_PAGE);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header - Clean & Minimal */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Your freelance command center</p>
            <h1 className="page-heading mt-2">Dashboard</h1>
            <p className="mt-2 text-sm text-muted-foreground">A clear view of your pipeline and the next opportunity.</p>
          </div>
          <Button
            onClick={runAIAgent}
            disabled={isRunningAgent}
            className="h-10 w-full border border-primary/30 px-5 font-medium shadow-[0_4px_20px_hsl(var(--primary)/0.12)] transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_28px_hsl(var(--primary)/0.22)] sm:w-auto"
          >
            {isRunningAgent ? (
              <>
                <span className="mr-2 inline-flex size-5 items-center justify-center rounded-full bg-primary-foreground/10"><Radar className="size-4 animate-spin" strokeWidth={1.5} /></span>
                Scanning...
              </>
            ) : (
              <>
                <Radar className="mr-2 size-4" strokeWidth={1.5} />
                Find Leads
              </>
            )}
          </Button>
        </div>

        {/* Agent Status Card */}
        <div className="glass rounded-xl p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className={`flex size-12 items-center justify-center rounded-xl border border-border ${
                agentStatus === 'running' ? 'bg-warning/10' : 'bg-success/10'
              }`}>
                <Bot className={`size-5 ${agentStatus === 'running' ? 'text-warning' : 'text-success'}`} strokeWidth={1.5} />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-lg">AI Agent</span>
                  <Badge variant={agentStatus === 'running' ? 'default' : 'secondary'} className="font-normal">
                    {agentStatus === 'running' ? (
                      <><span className="w-1.5 h-1.5 rounded-full bg-warning animate-pulse mr-1.5" /> Scanning</>
                    ) : (
                      <><span className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" /> Ready</>
                    )}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {lastRun?.completed_at 
                    ? `Last scan: ${new Date(lastRun.completed_at).toLocaleDateString()} · ${lastRun.leads_found} leads found`
                    : 'No scans yet. Click "Find Leads" to start.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass rounded-xl p-4 sm:p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Target className="w-5 h-5 text-primary" />
              </div>
            </div>
            <p className="text-3xl font-bold font-display">{allLeads.length}</p>
            <p className="text-sm text-muted-foreground mt-1">Total Leads</p>
          </div>

          <div className="glass rounded-xl p-4 sm:p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-success" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold font-display">{highMatchLeads}</p>
              <span className="text-sm text-success font-medium">{highMatchPercentage}%</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">High Match (80%+)</p>
          </div>

          <div className="glass rounded-xl p-4 sm:p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-accent" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold font-display">{todayLeads}</p>
              <span className="text-sm text-accent font-medium">{todayPercentage}%</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">New Today</p>
          </div>

          <Link to="/chat" className="block group">
            <div className="glass h-full rounded-xl p-4 transition-colors sm:p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground ml-auto group-hover:text-primary transition-colors" />
              </div>
              <p className="font-semibold group-hover:text-primary transition-colors">AI Assistant</p>
              <p className="text-sm text-muted-foreground mt-1">Get help with leads</p>
            </div>
          </Link>
        </div>

        {/* Recent Leads */}
        <div className="glass rounded-xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-border p-5">
            <div>
              <h2 className="text-lg font-semibold">Recent Leads</h2>
              <p className="text-sm text-muted-foreground">Latest opportunities found</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/leads">
                View all
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Link>
            </Button>
          </div>
          
          <div className="p-5">
            {leadsLoading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-4 rounded-xl border border-border bg-secondary p-4">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-2/3 mb-2" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                    <Skeleton className="h-12 w-12 rounded-full" />
                  </div>
                ))}
              </div>
            ) : leadsError ? (
              <div className="flex flex-col items-center gap-3 py-12 text-center" role="alert">
                <p className="max-w-md text-sm text-muted-foreground">{leadsError}</p>
                <Button variant="outline" size="sm" onClick={fetchLeads}>Try again</Button>
              </div>
            ) : allLeads.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                  <Target className="w-7 h-7 text-muted-foreground/50" />
                </div>
                <p className="text-muted-foreground mb-4">No leads yet. Start a scan to find opportunities.</p>
                <Button onClick={runAIAgent} disabled={isRunningAgent}>
                  <Zap className="w-4 h-4 mr-2" />
                  Find Leads
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {paginatedLeads.map((lead) => (
                    <Link
                      key={lead.id}
                      to={`/leads/${lead.id}`}
                      className="group flex min-h-44 flex-col rounded-xl border border-border bg-card/80 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:bg-card hover:shadow-[0_12px_36px_-24px_hsl(var(--foreground)/0.28)]"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-xs font-semibold tracking-wide">{lead.platform.slice(0, 2).toUpperCase()}</span>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 min-h-10 text-sm font-semibold leading-relaxed transition-colors group-hover:text-primary">{lead.description}</p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="text-xs font-normal capitalize">{lead.platform}</Badge>
                            {lead.budget && <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground"><DollarSign size={13} strokeWidth={1.5} className="mr-0.5" />{lead.budget}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                        <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', getMatchScoreColor(lead.match_score))}>{lead.match_score}% match</span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">View lead &amp; proposal <ArrowUpRight size={14} strokeWidth={1.5} /></span>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 border-t border-border pt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="gap-1"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => goToPage(page)}
                          className={cn(
                            "w-8 h-8 rounded-lg text-sm font-medium transition-colors",
                            page === currentPage
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground"
                          )}
                        >
                          {page}
                        </button>
                      ))}
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="gap-1"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
          <UpgradeModal
      open={showUpgradeModal}
      onOpenChange={setShowUpgradeModal}
      message={upgradeMessage}
    />
    </DashboardLayout>
  );
}
