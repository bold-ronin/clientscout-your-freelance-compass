import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const OPENROUTER_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const FIRECRAWL_API_URL = 'https://api.firecrawl.dev/v2';

// Groq Self-Serve Multi-Model Strategy
const MODELS = {
  SUMMARIZER: 'openai/gpt-oss-20b',
  SCORER: 'openai/gpt-oss-120b',
  WRITER: 'openai/gpt-oss-120b',
  FALLBACK: 'openai/gpt-oss-20b',
};


// Real job board URLs to scrape
const JOB_SOURCES: Record<string, string[]> = {
  'Upwork': [
    'https://www.upwork.com/nx/search/jobs/?q=',
    'https://www.upwork.com/freelance-jobs/',
  ],
  'Freelancer': [
    'https://www.freelancer.com/jobs/',
  ],
  'Fiverr': [
    'https://www.fiverr.com/search/gigs?query=',
  ],
  'Remote OK': [
    'https://remoteok.com/remote-',
  ],
  'We Work Remotely': [
    'https://weworkremotely.com/remote-jobs/search?term=',
  ],
  'LinkedIn': [
    'https://www.linkedin.com/jobs/search/?keywords=',
  ],
};

// Call Groq with a specific model
async function callAI(apiKey: string, model: string, systemPrompt: string, userPrompt: string, temperature = 0.7): Promise<string> {
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 2048,
      temperature,
    }),
  });

  if (!response.ok) {
    console.error(`Model ${model} failed, trying fallback...`);
    const fallbackResponse = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODELS.FALLBACK,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 2048,
        temperature,
      }),
    });
    
    if (!fallbackResponse.ok) {
      const errText = await fallbackResponse.text();
      throw new Error(`AI API error: ${fallbackResponse.status} - ${errText}`);
    }
    const fallbackData = await fallbackResponse.json();
    return fallbackData.choices[0].message.content;
  }

  const data = await response.json();
  return data.choices[0].message.content;
}


// Step 1: Scrape real job listings using Firecrawl
async function scrapeRealJobs(firecrawlKey: string, keywords: string[], platforms: string[]): Promise<any[]> {
  console.log('Step 1: Scraping real job listings with Firecrawl');
  
  const allJobs: any[] = [];
  
  // Build search queries from keywords
  const searchQueries = keywords.slice(0, 3).map(k => `freelance ${k} jobs`);
  
  for (const query of searchQueries) {
    try {
      console.log(`Searching for: "${query}"`);
      
      // Use Firecrawl search to find real job postings
      const searchResponse = await fetch(`${FIRECRAWL_API_URL}/search`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: query,
          limit: 5,
          scrapeOptions: {
            formats: ['markdown'],
          },
        }),
      });

      if (!searchResponse.ok) {
        console.error(`Search failed for "${query}": ${searchResponse.status}`);
        continue;
      }

      const searchData = await searchResponse.json();
      const resultsList = Array.isArray(searchData.data)
        ? searchData.data
        : (searchData.data?.web || []);
      console.log(`Found ${resultsList.length} results for "${query}"`);
      
      if (resultsList.length > 0) {
        for (const result of resultsList) {

          // Determine platform from URL
          let platform = 'Web';
          const url = result.url?.toLowerCase() || '';
          
          for (const [name, _] of Object.entries(JOB_SOURCES)) {
            if (url.includes(name.toLowerCase().replace(' ', ''))) {
              platform = name;
              break;
            }
          }
          
          // Filter by user's preferred platforms if specified
          if (platforms.length > 0 && !platforms.some(p => 
            platform.toLowerCase().includes(p.toLowerCase()) || 
            p.toLowerCase().includes(platform.toLowerCase()) ||
            platform === 'Web'
          )) {
            continue;
          }

          allJobs.push({
            title: result.title || 'Job Opportunity',
            url: result.url,
            description: result.description || result.markdown?.slice(0, 500) || 'No description available',
            markdown: result.markdown?.slice(0, 2000),
            platform,
            source: 'firecrawl_search',
          });
        }
      }
    } catch (e) {
      console.error(`Error searching for "${query}":`, e);
    }
  }

  // Also try to scrape specific job board pages
  for (const platform of platforms.slice(0, 2)) {
    const sources = JOB_SOURCES[platform];
    if (!sources) continue;

    for (const baseUrl of sources.slice(0, 1)) {
      const keyword = keywords[0] || 'developer';
      const url = baseUrl.includes('?') ? `${baseUrl}${encodeURIComponent(keyword)}` : `${baseUrl}${encodeURIComponent(keyword)}-jobs`;
      
      try {
        console.log(`Scraping: ${url}`);
        
        const scrapeResponse = await fetch(`${FIRECRAWL_API_URL}/scrape`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${firecrawlKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url,
            formats: ['markdown', 'links'],
            onlyMainContent: true,
            waitFor: 2000,
          }),
        });

        if (!scrapeResponse.ok) {
          console.error(`Scrape failed for ${url}: ${scrapeResponse.status}`);
          continue;
        }

        const scrapeData = await scrapeResponse.json();
        const data = scrapeData.data || scrapeData;
        
        if (data.markdown) {
          allJobs.push({
            title: data.metadata?.title || `${platform} Jobs`,
            url: url,
            description: data.metadata?.description || 'Job listings from ' + platform,
            markdown: data.markdown.slice(0, 3000),
            platform,
            source: 'firecrawl_scrape',
            links: data.links?.slice(0, 10) || [],
          });
        }
      } catch (e) {
        console.error(`Error scraping ${url}:`, e);
      }
    }
  }

  console.log(`Total scraped: ${allJobs.length} job sources`);
  return allJobs;
}

// Step 2: Use AI to extract structured job data from scraped content
async function extractJobsFromContent(aiApiKey: string, scrapedData: any[], keywords: string[], minBudget: number, maxBudget: number): Promise<any[]> {
  console.log('Step 2: Extracting job details with Gemini Flash-Lite');
  
  if (scrapedData.length === 0) {
    console.log('No scraped data, returning empty');
    return [];
  }

  // Combine all scraped content
  const contentSummary = scrapedData.map(d => 
    `Source: ${d.platform} (${d.url})\nTitle: ${d.title}\nContent: ${d.markdown?.slice(0, 1000) || d.description}`
  ).join('\n\n---\n\n');

  const prompt = `From the following real job listings scraped from freelance platforms, extract individual job opportunities.

SCRAPED CONTENT:
${contentSummary}

USER PREFERENCES:
- Skills: ${keywords.join(', ')}
- Budget range: $${minBudget} - $${maxBudget}

Extract up to 5 REAL jobs from this content. For each job, provide:
1. The actual URL from the scraped content (use real URLs only)
2. Platform name
3. Job title/description
4. Budget if mentioned (or estimate based on context)

Return ONLY valid JSON array (no markdown):
[
  {
    "platform": "platform name",
    "title": "actual job title",
    "description": "2-3 sentence description of what the client needs",
    "budget": "$X,XXX or 'Not specified'",
    "url": "the actual URL from the scraped content"
  }
]

IMPORTANT: Only include jobs that have valid URLs from the scraped content. Do not make up URLs.`;

  const systemPrompt = "You are a job data extractor. Extract real job listings from scraped content. Only use URLs that appear in the content. Return only valid JSON.";
  
  try {
    const result = await callAI(aiApiKey, MODELS.SUMMARIZER, systemPrompt, prompt, 0.3);
    
    let cleaned = result.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    }
    
    const jobs = JSON.parse(cleaned);
    
    // Validate URLs - only keep jobs with real URLs from scraped data
    const allUrls = new Set(scrapedData.flatMap(d => [d.url, ...(d.links || [])]));
    
    return jobs.filter((job: any) => {
      // Keep if URL exists in our scraped data or is a valid URL
      const isValidUrl = job.url && (
        allUrls.has(job.url) || 
        job.url.startsWith('http://') || 
        job.url.startsWith('https://')
      );
      return isValidUrl;
    });
  } catch (e) {
    console.error('Failed to extract jobs:', e);
    // Return basic data from scraped content
    return scrapedData.slice(0, 5).map(d => ({
      platform: d.platform,
      title: d.title,
      description: d.description?.slice(0, 300) || 'Job opportunity',
      budget: 'Not specified',
      url: d.url,
    }));
  }
}

// Step 3: Use DeepSeek R1 to score leads
async function scoreLeads(apiKey: string, leads: any[], keywords: string[]): Promise<any[]> {
  console.log('Step 3: Scoring leads with DeepSeek R1 (reasoning)');
  
  const scoredLeads = [];
  
  for (const lead of leads) {
    const prompt = `Evaluate this freelance job lead for someone with skills in: ${keywords.join(', ')}

Lead:
- Platform: ${lead.platform}
- Title: ${lead.title}
- Description: ${lead.description}
- Budget: ${lead.budget}
- URL: ${lead.url}

Rate this lead:
1. Match Score (0-100): How well does this match the skills?
2. Category: "GOLD" (high potential), "SILVER" (worth pursuing), or "BRONZE" (low priority)

Return ONLY valid JSON: {"match_score": 85, "category": "GOLD"}`;

    const systemPrompt = "You are a lead evaluator. Return only valid JSON.";
    
    try {
      const result = await callAI(apiKey, MODELS.SCORER, systemPrompt, prompt, 0.3);
      let cleaned = result.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      }
      // Handle potential extra text from reasoning model
      const jsonMatch = cleaned.match(/\{[^}]+\}/);
      if (jsonMatch) {
        const scoring = JSON.parse(jsonMatch[0]);
        scoredLeads.push({
          ...lead,
          match_score: Math.min(100, Math.max(0, scoring.match_score || 70)),
          category: scoring.category || 'SILVER',
        });
      } else {
        throw new Error('No JSON found');
      }
    } catch (e) {
      console.error('Scoring failed for lead:', e);
      scoredLeads.push({
        ...lead,
        match_score: 70,
        category: 'SILVER',
      });
    }
  }
  
  return scoredLeads;
}

// Step 4: Generate proposals with Gemini Flash
async function generateProposals(apiKey: string, leads: any[], keywords: string[]): Promise<any[]> {
  console.log('Step 4: Writing proposals with Gemini Flash');
  
  const leadsWithProposals = [];
  
  for (const lead of leads) {
    const prompt = `Write a compelling freelance proposal for this real job:

Job Title: ${lead.title}
Description: ${lead.description}
Platform: ${lead.platform}
Budget: ${lead.budget}
My Skills: ${keywords.join(', ')}

Write a 3-4 sentence proposal that:
- Opens with a hook about their specific need
- Highlights relevant experience
- Ends with a clear call to action

Return ONLY the proposal text.`;

    const systemPrompt = "You are an expert freelance proposal writer. Be professional and specific.";
    
    try {
      const proposal = await callAI(apiKey, MODELS.WRITER, systemPrompt, prompt, 0.8);
      leadsWithProposals.push({
        ...lead,
        ai_proposal: proposal.trim()
      });
    } catch (e) {
      console.error('Proposal generation failed');
      leadsWithProposals.push({
        ...lead,
        ai_proposal: `Hi! I noticed your ${lead.title} opportunity and I'm very interested. With expertise in ${keywords.slice(0, 2).join(' and ')}, I can deliver quality results. Let's discuss your project needs!`
      });
    }
  }
  
  return leadsWithProposals;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const aiApiKey = Deno.env.get('AI_API_KEY');
    const firecrawlKey = Deno.env.get('FIRECRAWL_API_KEY');
    
    if (!aiApiKey) {
      throw new Error('AI_API_KEY not configured');
    }
    
    if (!firecrawlKey) {
      throw new Error('FIRECRAWL_API_KEY not configured - connect Firecrawl in Settings');
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('Invalid user token');
    }

    console.log(`Running REAL lead agent for user: ${user.id}`);
    console.log('Using Firecrawl for real web scraping + Multi-Model AI');

    // Fetch user settings
    const { data: settings } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    const keywords = settings?.keywords || ['web development', 'react', 'javascript'];
    const platforms = settings?.platforms || ['Upwork', 'Freelancer', 'Remote OK'];
    const minBudget = settings?.min_budget || 500;
    const maxBudget = settings?.max_budget || 10000;

    console.log('User settings:', { keywords, platforms, minBudget, maxBudget });

    const { data: profile } = await supabase
      .from('profiles')
      .select('plan')
      .eq('id', user.id)
      .maybeSingle();

    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const isPro = profile?.plan === 'pro' || user.email === 'naol662@gmail.com';
    const scansToday = settings?.last_scan_date === today ? (settings?.daily_scans_count || 0) : 0;
    const DAILY_FREE_LIMIT = 2;

        if (!isPro && scansToday >= DAILY_FREE_LIMIT) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `You've used all ${DAILY_FREE_LIMIT} free scans for today. Upgrade to Pro for unlimited scans!`,
          upgrade_required: true,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }


    // STEP 1: Scrape real job listings with Firecrawl
    const scrapedData = await scrapeRealJobs(firecrawlKey, keywords, platforms);
    console.log(`Scraped ${scrapedData.length} sources`);

    // STEP 2: Extract structured job data with AI
    const extractedJobs = await extractJobsFromContent(aiApiKey, scrapedData, keywords, minBudget, maxBudget);
    console.log(`Extracted ${extractedJobs.length} jobs`);

    if (extractedJobs.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'No matching jobs found. Try adjusting your keywords or platforms.',
          leads_count: 0 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // STEP 3: Score leads with DeepSeek R1
    const scoredLeads = await scoreLeads(aiApiKey, extractedJobs, keywords);
    console.log('Leads scored');

    // STEP 4: Generate proposals with Gemini Flash
    const finalLeads = await generateProposals(aiApiKey, scoredLeads, keywords);
    console.log('Proposals written');

    // Prepare leads for database
    const leadsToInsert = finalLeads.map(lead => ({
      user_id: user.id,
      platform: lead.platform,
      budget: lead.budget || 'Not specified',
      description: `${lead.title}\n\n${lead.description}`,
      match_score: lead.match_score,
      url: lead.url,
      ai_proposal: lead.ai_proposal,
      status: 'new',
    }));

    // Insert new leads
    if (leadsToInsert.length > 0) {
      const { error: insertError } = await supabase
        .from('leads')
        .insert(leadsToInsert);

      if (insertError) {
        console.error('Error inserting leads:', insertError);
        throw insertError;
      }

      console.log(`Inserted ${leadsToInsert.length} REAL leads`);
    }

await supabase
  .from('user_settings')
  .upsert(
    {
      user_id: user.id,
      daily_scans_count: scansToday + 1,
      last_scan_date: today,
    },
    { onConflict: 'user_id' }
  );

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Found ${leadsToInsert.length} real job leads`,
        leads_count: leadsToInsert.length,
        sources_scraped: scrapedData.length,
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in run-agent function:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );
  }
});
