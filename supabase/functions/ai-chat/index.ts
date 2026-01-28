import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation schema
const requestSchema = z.object({
  message: z.string().min(1, "Message cannot be empty").max(5000, "Message too long (max 5000 chars)").trim(),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(10000)
  })).max(50).optional()
});

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Model configurations - Hybrid Strategy 2025
const MODELS = {
  // Default - Fast & cheap for basic chat
  DEFAULT: 'google/gemini-2.0-flash-lite-001',
  // Formatter - Clean, user-friendly formatting
  FORMATTER: 'google/gemini-2.0-flash-001',
  // Reasoner - Deep strategy and reasoning (used internally)
  REASONER: 'deepseek/deepseek-r1',
  // Fallback
  FALLBACK: 'meta-llama/llama-3.3-70b-instruct',
};

// Task types for routing
type TaskType = 'SIMPLE' | 'REASONING';

// Detect if the task requires deep reasoning
function detectTaskType(message: string): TaskType {
  const msg = message.toLowerCase();
  
  // Simple patterns - use default model directly
  const simplePatterns = [
    /^(hi|hello|hey|howdy|greetings)/i,
    /^how are you/i,
    /^what('s| is) up/i,
    /^thanks?( you)?/i,
    /^(yes|no|ok|okay|sure|got it)/i,
    /^(bye|goodbye|see you)/i,
  ];
  if (simplePatterns.some(pattern => pattern.test(message.trim()))) {
    return 'SIMPLE';
  }
  
  // Reasoning/Strategy keywords - use hybrid approach
  const reasoningKeywords = [
    // Strategy
    'strategy', 'approach', 'should i', 'how should', 'what if', 'why did',
    'rejected', 'failed', 'problem', 'decide', 'choice', 'best way',
    'optimal', 'recommend', 'advice', 'help me decide', 'analyze',
    'compare', 'pros and cons', 'trade-off',
    // Lead evaluation
    'score', 'rate', 'evaluate', 'rank', 'assess', 'qualify', 'worth',
    'good lead', 'bad lead', 'gold', 'silver',
    // Complex writing
    'improve my pitch', 'why isn\'t', 'what\'s wrong', 'how can i improve',
    'negotiate', 'counter offer', 'client says', 'they want',
    // Planning
    'plan', 'schedule', 'prioritize', 'focus on', 'which client',
    'find', 'search', 'looking for', 'need help with'
  ];
  
  if (reasoningKeywords.some(kw => msg.includes(kw))) {
    return 'REASONING';
  }
  
  // Short messages = simple
  if (message.split(/\s+/).length < 10) {
    return 'SIMPLE';
  }
  
  // Longer messages might need reasoning
  if (message.split(/\s+/).length > 25) {
    return 'REASONING';
  }
  
  return 'SIMPLE';
}

// Call AI model (non-streaming for internal calls)
async function callAI(
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: Array<{role: string, content: string}>,
  temperature: number = 0.7
): Promise<string> {
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://leadflow.lovable.app',
      'X-Title': 'LeadFlow AI Assistant',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      max_tokens: 2048,
      temperature,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`AI call failed (${model}):`, response.status, errorText);
    throw new Error(`AI call failed: ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

// Stream AI response
async function streamAI(
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: Array<{role: string, content: string}>,
  temperature: number = 0.7
): Promise<Response> {
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://leadflow.lovable.app',
      'X-Title': 'LeadFlow AI Assistant',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      max_tokens: 2048,
      temperature,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Stream failed: ${response.status}`);
  }

  return response;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const aiApiKey = Deno.env.get('AI_API_KEY');

    if (!aiApiKey) {
      throw new Error('AI_API_KEY not configured');
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'apikey': supabaseServiceKey,
      },
    });

    if (!userResponse.ok) {
      const errorText = await userResponse.text();
      console.error('Auth API error:', userResponse.status, errorText);
      throw new Error('Invalid user token');
    }

    const user = await userResponse.json();
    
    if (!user || !user.id) {
      console.error('No user ID in response');
      throw new Error('Invalid user token');
    }

    // Validate input
    const body = await req.json();
    const validationResult = requestSchema.safeParse(body);
    
    if (!validationResult.success) {
      console.error('Validation failed:', validationResult.error.errors);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid input', 
          details: validationResult.error.errors.map(e => e.message).join(', ')
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }
    
    const { message, conversationHistory } = validationResult.data;

    console.log(`AI Chat request from user: ${user.id}, message: ${message.substring(0, 50)}...`);

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch user's recent leads for context
    const { data: leads } = await supabase
      .from('leads')
      .select('platform, budget, description, match_score')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    // Fetch user settings for context
    const { data: settings } = await supabase
      .from('user_settings')
      .select('keywords, platforms')
      .eq('user_id', user.id)
      .maybeSingle();

    const leadsContext = leads && leads.length > 0
      ? `Recent leads: ${leads.map(l => `${l.platform} - ${l.description.substring(0, 100)}...`).join('; ')}`
      : 'No recent leads found.';

    const settingsContext = settings
      ? `User focuses on: ${settings.keywords?.join(', ') || 'not specified'} on platforms: ${settings.platforms?.join(', ') || 'not specified'}`
      : 'User settings not configured.';

    // Build conversation messages
    const messages: Array<{role: string, content: string}> = [];
    
    if (conversationHistory && Array.isArray(conversationHistory)) {
      for (const msg of conversationHistory.slice(-10)) {
        messages.push({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content
        });
      }
    }
    
    messages.push({ role: 'user', content: message });

    // INTELLIGENT ROUTING
    const taskType = detectTaskType(message);
    console.log(`Task type: ${taskType}`);

    // ============================================
    // HYBRID RESPONSE STRATEGY
    // ============================================
    
    if (taskType === 'REASONING') {
      // STEP 1: Use DeepSeek R1 internally for strategy/reasoning
      console.log('HYBRID: Step 1 - DeepSeek R1 for reasoning...');
      
      const reasonerPrompt = `You are a strategic advisor for freelancers. Analyze the user's situation deeply.

User Context:
${settingsContext}
${leadsContext}

Think step by step:
1. What is the user really asking for?
2. What are the key factors to consider?
3. What are the risks and opportunities?
4. What's the best strategy or approach?

Provide a detailed strategic analysis. Be thorough in your reasoning.`;

      let strategy: string;
      try {
        strategy = await callAI(
          aiApiKey,
          MODELS.REASONER,
          reasonerPrompt,
          messages,
          0.5 // Balanced temperature for reasoning
        );
        console.log('HYBRID: DeepSeek R1 reasoning complete');
      } catch (error) {
        console.error('DeepSeek R1 failed, using fallback reasoning:', error);
        strategy = await callAI(
          aiApiKey,
          MODELS.FALLBACK,
          reasonerPrompt,
          messages,
          0.6
        );
      }

      // STEP 2: Use Gemini Flash to format the strategy into a user-friendly message
      console.log('HYBRID: Step 2 - Gemini Flash for formatting...');
      
      const formatterPrompt = `You are LeadFlow AI, a professional assistant for freelancers.

You've just analyzed the user's question deeply. Here's your internal strategic analysis:

<strategy>
${strategy}
</strategy>

Format this into a polished, user-friendly response following these STRICT rules:

CRITICAL RESPONSE LENGTH REQUIREMENT:
🚨 EVERY response MUST be AT LEAST 200 characters long. This is MANDATORY.
🚨 NEVER give short one-line answers. ALWAYS elaborate with multiple sentences.
🚨 Include context, reasoning, and actionable next steps.

FORMATTING RULES:
✅ DO: Use proper headers with # or ## for sections
✅ DO: Use numbered lists (1. 2. 3.) for sequential steps
✅ DO: Use bullet points (• or -) for non-sequential items
✅ DO: Use **bold** for emphasis on key terms
✅ DO: Use emojis sparingly for visual appeal (🎯 💡 ✨ 🚀 ⚡ 📌)
✅ DO: Use code blocks for examples if relevant

❌ DON'T: Use raw asterisks like **text** without proper markdown
❌ DON'T: Mention internal analysis or strategy
❌ DON'T: Give short one-liner responses - ELABORATE

TONE: Professional yet approachable, like a smart colleague giving advice.

Example format:
## 🎯 Quick Answer
[Direct answer here with 2-3 sentences minimum]

### Key Points
1. **First insight** - brief explanation with context
2. **Second insight** - brief explanation with context

### 💡 Next Steps
• Action item one with details
• Action item two with details`;


      try {
        const streamResponse = await streamAI(
          aiApiKey,
          MODELS.FORMATTER,
          formatterPrompt,
          [{ role: 'user', content: message }],
          0.7
        );

        return new Response(streamResponse.body, {
          headers: {
            ...corsHeaders,
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
          },
        });
      } catch (error) {
        console.error('Formatter failed, using fallback:', error);
        const fallbackStream = await streamAI(
          aiApiKey,
          MODELS.FALLBACK,
          formatterPrompt,
          [{ role: 'user', content: message }],
          0.7
        );
        
        return new Response(fallbackStream.body, {
          headers: {
            ...corsHeaders,
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
          },
        });
      }
    }

    // ============================================
    // SIMPLE TASKS - Use Gemini Flash Lite directly
    // ============================================
    
    console.log('SIMPLE: Using Gemini Flash Lite directly');
    
    const simplePrompt = `You are LeadFlow AI, a professional assistant for freelancers.

User Context:
${settingsContext}
${leadsContext}

CRITICAL RESPONSE LENGTH REQUIREMENT:
🚨 EVERY single response MUST be AT LEAST 200 characters long. This is MANDATORY.
🚨 NEVER give short one-line answers. ALWAYS elaborate.
🚨 Even for simple "hi" or "thanks", respond with 3-4 sentences minimum.

FORMATTING RULES (FOLLOW STRICTLY):
✅ DO: Use proper headers with # or ## for sections when useful
✅ DO: Use numbered lists (1. 2. 3.) for sequential steps
✅ DO: Use bullet points (• or -) for non-sequential items  
✅ DO: Use **bold** for key terms and emphasis
✅ DO: Use emojis sparingly to add visual appeal (🎯 💡 ✨ 🚀 ⚡ 📌 ✅ 👋)
✅ DO: Keep responses concise but SUBSTANTIAL (minimum 2-3 sentences)

❌ DON'T: Output raw asterisks - always render proper markdown
❌ DON'T: Give one-liner responses - ALWAYS elaborate
❌ DON'T: Use walls of text - break things into digestible chunks

RESPONSE LENGTH EXAMPLES:
- For greetings like "hi": "Hey there! 👋 Great to see you. I'm LeadFlow AI, your freelance assistant. I can help you find leads, write proposals, analyze opportunities, and boost your freelance business. What would you like to work on today?"
- For "thanks": "You're welcome! 🎯 Happy to help anytime. If you need assistance with more leads, proposal writing, or any other freelance questions, just let me know. Good luck with your projects!"

TONE: Professional yet friendly, like a smart colleague.`;


    try {
      const streamResponse = await streamAI(
        aiApiKey,
        MODELS.DEFAULT,
        simplePrompt,
        messages,
        0.7
      );

      return new Response(streamResponse.body, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } catch (error) {
      console.error('Default model failed, trying fallback:', error);
      
      const fallbackStream = await streamAI(
        aiApiKey,
        MODELS.FALLBACK,
        simplePrompt,
        messages,
        0.8
      );

      return new Response(fallbackStream.body, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

  } catch (error) {
    console.error('Error in ai-chat function:', error);
    const errMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );
  }
});
