import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Copy,
  Check,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  DollarSign,
  Calendar,
  Sparkles,
  Loader2,
  Target,
} from 'lucide-react';

interface Lead {
  id: string;
  platform: string;
  budget: string | null;
  description: string;
  match_score: number;
  url: string | null;
  ai_proposal: string | null;
  status: string;
  created_at: string;
}

export default function LeadDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [lead, setLead] = useState<Lead | null>(null);
  const [leadLoading, setLeadLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [savingLead, setSavingLead] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user && id) {
      fetchLead();
      checkIfSaved();
    }
  }, [user, id]);

  const fetchLead = async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        toast.error('Lead not found');
        navigate('/leads');
        return;
      }
      setLead(data);
    } catch (error: any) {
      toast.error('Failed to fetch lead');
      navigate('/leads');
    } finally {
      setLeadLoading(false);
    }
  };

  const checkIfSaved = async () => {
    if (!user || !id) return;
    
    const { data } = await supabase
      .from('saved_leads')
      .select('id')
      .eq('user_id', user.id)
      .eq('lead_id', id)
      .maybeSingle();

    setIsSaved(!!data);
  };

  const toggleSaveLead = async () => {
    if (!user || !id) return;
    
    setSavingLead(true);
    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_leads')
          .delete()
          .eq('user_id', user.id)
          .eq('lead_id', id);

        if (error) throw error;
        setIsSaved(false);
        toast.success('Lead removed from saved');
      } else {
        const { error } = await supabase
          .from('saved_leads')
          .insert({ user_id: user.id, lead_id: id });

        if (error) throw error;
        setIsSaved(true);
        toast.success('Lead saved!');
      }
    } catch (error: any) {
      toast.error('Failed to save lead');
    } finally {
      setSavingLead(false);
    }
  };

  const copyProposal = async () => {
    if (!lead?.ai_proposal) return;

    try {
      await navigator.clipboard.writeText(lead.ai_proposal);
      setCopied(true);
      toast.success('Proposal copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy proposal');
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'bg-success text-success-foreground';
    if (score >= 60) return 'bg-warning text-warning-foreground';
    return 'bg-muted text-muted-foreground';
  };

  if (loading || leadLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!lead) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Lead not found</h2>
          <Button asChild>
            <Link to="/leads">Back to Leads</Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/leads')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="capitalize">
                {lead.platform}
              </Badge>
              <Badge className={getMatchScoreColor(lead.match_score)}>
                {lead.match_score}% Match
              </Badge>
            </div>
            <h1 className="text-2xl font-display font-bold">Lead Details</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={toggleSaveLead}
              disabled={savingLead}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 mr-2" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4 mr-2" />
                  Save Lead
                </>
              )}
            </Button>
            {lead.url && (
              <Button onClick={() => window.open(lead.url!, '_blank')}>
                <ExternalLink className="w-4 h-4 mr-2" />
                View Original
              </Button>
            )}
          </div>
        </div>

        {/* Meta Info */}
        <Card className="glass">
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-6 text-sm">
              {lead.budget && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">Budget</p>
                    <p className="font-medium">{lead.budget}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-muted-foreground">Posted</p>
                  <p className="font-medium">
                    {new Date(lead.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="font-display">Project Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {lead.description}
            </p>
          </CardContent>
        </Card>

        {/* AI Proposal */}
        <Card className="glass border-2 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <CardTitle className="font-display">AI-Generated Proposal</CardTitle>
            </div>
            <CardDescription>
              Copy and customize this proposal for your application
            </CardDescription>
          </CardHeader>
          <CardContent>
            {lead.ai_proposal ? (
              <>
                <div className="bg-muted/50 rounded-lg p-6 mb-4">
                  <p className="leading-relaxed whitespace-pre-wrap">{lead.ai_proposal}</p>
                </div>
                <Button onClick={copyProposal} size="lg" className="w-full gradient-primary">
                  {copied ? (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5 mr-2" />
                      Copy Proposal
                    </>
                  )}
                </Button>
              </>
            ) : (
              <div className="text-center py-8">
                <Sparkles className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  No AI proposal generated yet. Run the AI agent to generate proposals.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
