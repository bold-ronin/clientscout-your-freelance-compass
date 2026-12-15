import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSidebarContext } from '@/contexts/SidebarContext';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  Loader2,
  Sparkles,
  ArrowUp,
  SquarePen,
  Paperclip,
  Globe,
  Mic,
  History,
  X,
  RefreshCw,
  Target,
  Lightbulb,
  Zap,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  Pencil,
  RotateCcw,
  MoreHorizontal,
} from 'lucide-react';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Simple prompts that don't need "thinking longer" indicator
const isSimplePrompt = (text: string) => {
  const simple = text.trim().toLowerCase();
  const simplePatterns = [
    /^(hi|hey|hello|yo|sup|hiya|howdy)[\s!.,?]*$/,
    /^(thanks|thank you|thx|ty)[\s!.,?]*$/,
    /^(yes|no|ok|okay|sure|yep|nope|yea|yeah|nah)[\s!.,?]*$/,
    /^(bye|goodbye|see ya|later|cya)[\s!.,?]*$/,
    /^(good|great|nice|cool|awesome|perfect)[\s!.,?]*$/,
  ];
  return simplePatterns.some(p => p.test(simple)) || simple.length < 10;
};

// Code block with copy button
const CodeBlock = ({ language, children }: { language: string; children: string }) => {
  const [copied, setCopied] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  return (
    <div className="relative group my-3 w-full">
      <button
        onClick={handleCopy}
        className="absolute right-2 top-2 p-1.5 rounded-md bg-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-600 transition-all opacity-0 group-hover:opacity-100 z-10"
      >
        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
      </button>
      <SyntaxHighlighter
        language={language || 'text'}
        style={oneDark}
        customStyle={{
          margin: 0,
          borderRadius: '0.5rem',
          fontSize: '0.875rem',
          padding: '1rem',
          background: '#1e1e1e',
        }}
        wrapLines={true}
        wrapLongLines={true}
        lineProps={{ style: { wordBreak: 'break-word', whiteSpace: 'pre-wrap' } }}
      >
        {children}
      </SyntaxHighlighter>
    </div>
  );
};

// Typing cursor - removed, using dots animation instead

const quickActions = [
  { icon: RefreshCw, label: 'Rewrite proposal', prompt: 'Rewrite my proposal to be more compelling and professional' },
  { icon: Target, label: 'Find similar jobs', prompt: 'Find jobs similar to my recent leads' },
  { icon: Lightbulb, label: 'Improve pitch', prompt: 'Help me improve my pitch for freelance clients' },
  { icon: Zap, label: 'Analyze lead', prompt: 'Help me analyze a potential lead and create a winning strategy' },
];

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

interface Conversation {
  id: string;
  title: string;
  created_at: string;
}

export default function Chat() {
  const { user, loading } = useAuth();
  const { collapsed } = useSidebarContext();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showThinkingLonger, setShowThinkingLonger] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const { data } = await supabase
        .from('chat_conversations')
        .select('*')
        .order('updated_at', { ascending: false });

      setConversations(data || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const fetchMessages = async (conversationId: string) => {
    try {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      setMessages((data as Message[]) || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const createNewConversation = () => {
    setCurrentConversation(null);
    setMessages([]);
    setShowHistory(false);
  };

  const loadConversation = (conversation: Conversation) => {
    setCurrentConversation(conversation);
    fetchMessages(conversation.id);
    setShowHistory(false);
  };

  const sendMessage = async (messageContent?: string) => {
    const content = messageContent || input.trim();
    if (!content || !user) return;

    setInput('');
    setIsLoading(true);

    try {
      let conversation = currentConversation;
      if (!conversation) {
        const { data, error } = await supabase
          .from('chat_conversations')
          .insert({ user_id: user.id, title: 'New Chat' })
          .select()
          .single();

        if (error) throw error;
        conversation = data;
        setConversations([data, ...conversations]);
        setCurrentConversation(data);
      }

      const { data: userMessage, error: userError } = await supabase
        .from('chat_messages')
        .insert({
          conversation_id: conversation.id,
          user_id: user.id,
          role: 'user',
          content,
        })
        .select()
        .single();

      if (userError) throw userError;

      setMessages((prev) => [...prev, userMessage as Message]);

      setIsTyping(true);
      // Only show "thinking longer" for complex prompts
      if (!isSimplePrompt(content)) {
        setShowThinkingLonger(true);
      }
      
      // Refresh session to ensure we have a valid token
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        throw new Error('Session expired. Please sign in again.');
      }

      // Create a placeholder message for streaming
      const tempAssistantId = `temp-${Date.now()}`;
      setMessages((prev) => [...prev, {
        id: tempAssistantId,
        role: 'assistant',
        content: '',
        created_at: new Date().toISOString(),
      }]);

      // Call the edge function with streaming
      const response = await fetch(
        `https://begqqelkatucomtrjbmf.supabase.co/functions/v1/ai-chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionData.session.access_token}`,
          },
          body: JSON.stringify({
            message: content,
            conversationHistory: [...messages, { role: 'user', content }].slice(-10),
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      if (reader) {
        setIsTyping(false);
        setShowThinkingLonger(false);
        setStreamingMessageId(tempAssistantId);
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;
              
              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  fullContent += delta;
                  setMessages((prev) => 
                    prev.map((msg) => 
                      msg.id === tempAssistantId 
                        ? { ...msg, content: fullContent }
                        : msg
                    )
                  );
                }
              } catch (e) {
                // Skip invalid JSON lines
              }
            }
          }
        }
      }

      // Save the complete message to database
      const { data: assistantMessage, error: assistantError } = await supabase
        .from('chat_messages')
        .insert({
          conversation_id: conversation.id,
          user_id: user.id,
          role: 'assistant',
          content: fullContent || 'I apologize, but I could not process your request. Please try again.',
        })
        .select()
        .single();

      if (assistantError) throw assistantError;

      // Replace temp message with real one
      setStreamingMessageId(null);
      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === tempAssistantId ? (assistantMessage as Message) : msg
        )
      );

      if (messages.length === 0) {
        const title = content.slice(0, 50) + (content.length > 50 ? '...' : '');
        await supabase
          .from('chat_conversations')
          .update({ title })
          .eq('id', conversation.id);

        setCurrentConversation({ ...conversation, title });
        setConversations((prev) =>
          prev.map((c) => (c.id === conversation.id ? { ...c, title } : c))
        );
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setIsLoading(false);
      setIsTyping(false);
      setShowThinkingLonger(false);
      setStreamingMessageId(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      sendMessage();
    }
  };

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
      <div className="relative -m-4 flex h-[calc(100dvh-4rem)] flex-col overflow-hidden lg:-m-8 lg:h-[calc(100dvh-4rem)]">
        {/* Top Right Actions */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowHistory(!showHistory)}
            className="h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <History className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={createNewConversation}
            className="h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <SquarePen className="w-5 h-5" />
          </Button>
        </div>

        {/* History Panel */}
        {showHistory && (
          <div className="absolute top-16 right-4 w-72 bg-card border border-border rounded-xl shadow-lg z-20 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="text-sm font-medium">Chat History</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowHistory(false)}
                className="h-7 w-7 rounded-md"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <ScrollArea className="h-80">
              {conversations.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No conversations yet
                </div>
              ) : (
                <div className="p-2">
                  {conversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => loadConversation(conv)}
                      className={cn(
                        "w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors",
                        currentConversation?.id === conv.id
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-muted text-foreground"
                      )}
                    >
                      <p className="truncate font-medium">{conv.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(conv.created_at).toLocaleDateString()}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        )}

        {/* Messages Area */}
        <div className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden pt-16",
          messages.length > 0 && "pb-32"
        )} style={{ overflowX: 'hidden' }}>
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 max-w-3xl mx-auto">
              <h1 className="text-3xl font-semibold mb-3 text-foreground">
                How can I help you today?
              </h1>
              <p className="text-muted-foreground mb-8 max-w-md">
                I can help you write proposals, analyze leads, and improve your freelance business.
              </p>
              
              <div className="grid grid-cols-2 gap-3 w-full max-w-md mb-8">
                {quickActions.map((action) => (
                  <button
                    key={action.label}
                    onClick={() => sendMessage(action.prompt)}
                    className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:bg-accent/50 hover:border-border/80 transition-all text-left group"
                  >
                    <action.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                    <span className="text-sm font-medium text-foreground">{action.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-6 space-y-4 max-w-3xl mx-auto overflow-x-hidden" style={{ overflowX: 'hidden' }}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    'flex px-4',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.role === 'user' ? (
                    <div 
                      className="max-w-[85%] overflow-hidden group"
                      onMouseEnter={() => setHoveredMessageId(message.id)}
                      onMouseLeave={() => setHoveredMessageId(null)}
                    >
                      <div className="rounded-2xl px-4 py-3 bg-muted">
                        <p className="text-sm whitespace-pre-wrap leading-relaxed break-words" style={{ wordBreak: 'break-word' }}>{message.content}</p>
                      </div>
                      <div className={cn(
                        "flex items-center justify-end gap-1 mt-1.5 transition-opacity duration-200",
                        hoveredMessageId === message.id ? "opacity-100" : "opacity-0"
                      )}>
                        <button 
                          onClick={() => {
                            setInput(message.content);
                            textareaRef.current?.focus();
                          }}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(message.content);
                            toast.success('Copied to clipboard');
                          }}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                          title="Copy"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full overflow-hidden">
                      <div className="break-words" style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                        {streamingMessageId === message.id ? (
                          <span className="text-sm leading-relaxed text-foreground">
                            {message.content}
                            <span className="inline-block w-0.5 h-4 bg-foreground ml-0.5 animate-pulse" />
                          </span>
                        ) : (
                          <ReactMarkdown
                            components={{
                              code({ node, className, children, ...props }) {
                                const match = /language-(\w+)/.exec(className || '');
                                const codeString = String(children).replace(/\n$/, '');
                                
                                if (match) {
                                  return (
                                    <CodeBlock language={match[1]}>
                                      {codeString}
                                    </CodeBlock>
                                  );
                                }
                                
                                return (
                                  <code className="text-primary bg-muted px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                                    {children}
                                  </code>
                                );
                              },
                              p({ children }) {
                                return <p className="text-sm leading-relaxed my-2 text-foreground">{children}</p>;
                              },
                              ul({ children }) {
                                return <ul className="list-disc pl-5 space-y-1.5 my-3">{children}</ul>;
                              },
                              ol({ children }) {
                                return <ol className="list-decimal pl-5 space-y-1.5 my-3">{children}</ol>;
                              },
                              li({ children }) {
                                return <li className="text-sm leading-relaxed text-foreground">{children}</li>;
                              },
                              strong({ children }) {
                                return <strong className="font-semibold text-foreground">{children}</strong>;
                              },
                              h1({ children }) {
                                return <h1 className="text-lg font-bold mt-4 mb-2 text-foreground">{children}</h1>;
                              },
                              h2({ children }) {
                                return <h2 className="text-base font-bold mt-3 mb-2 text-foreground">{children}</h2>;
                              },
                              h3({ children }) {
                                return <h3 className="text-sm font-bold mt-2 mb-1 text-foreground">{children}</h3>;
                              },
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        )}
                      </div>
                      {message.content && !message.id.startsWith('temp-') && (
                        <div className="flex items-center gap-1 mt-2">
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(message.created_at), 'HH:mm')}
                          </span>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(message.content);
                              toast.success('Copied to clipboard');
                            }}
                            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            title="Copy"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              const msgIndex = messages.findIndex(m => m.id === message.id);
                              if (msgIndex > 0) {
                                const userMsg = messages[msgIndex - 1];
                                if (userMsg.role === 'user') {
                                  sendMessage(userMsg.content);
                                }
                              }
                            }}
                            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            title="Regenerate"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                          <button className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Good response">
                            <ThumbsUp className="w-4 h-4" />
                          </button>
                          <button className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Bad response">
                            <ThumbsDown className="w-4 h-4" />
                          </button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ml-auto" title="More options">
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => {
                                navigator.clipboard.writeText(message.content);
                                toast.success('Copied to clipboard');
                              }}>
                                <Copy className="w-4 h-4 mr-2" />
                                Copy
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => {
                                const msgIndex = messages.findIndex(m => m.id === message.id);
                                if (msgIndex > 0) {
                                  const userMsg = messages[msgIndex - 1];
                                  if (userMsg.role === 'user') {
                                    sendMessage(userMsg.content);
                                  }
                                }
                              }}>
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Regenerate
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex px-4 justify-start">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {showThinkingLonger ? (
                      <>
                        <Lightbulb className="w-4 h-4" />
                        <span className="text-sm">Thinking longer...</span>
                      </>
                    ) : (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Thinking...</span>
                      </>
                    )}
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area - Centered for new chat, fixed bottom for active chat */}
        <div className={cn(
          "p-4 z-30 transition-all duration-300",
          messages.length === 0 
            ? "w-full max-w-3xl mx-auto" 
            : cn("fixed bottom-0 pb-6 pr-4", collapsed ? "left-0 lg:left-16 right-0" : "left-0 lg:left-64 right-0")
        )}>
          <div className="max-w-3xl mx-auto bg-background">
          <div className="relative rounded-3xl border border-border bg-muted/50">
            <div className="flex items-end">
              <textarea
                ref={textareaRef}
                placeholder="Message ClientScout..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                rows={1}
                className="flex-1 min-h-[56px] max-h-[200px] w-full resize-none border-0 bg-transparent px-6 py-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-0 disabled:opacity-50"
              />
            </div>
            
            <div className="flex items-center justify-between px-3 pb-3">
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-background/50"
                  disabled={isLoading}
                >
                  <Paperclip className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-background/50"
                  disabled={isLoading}
                >
                  <Globe className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-background/50"
                  disabled={isLoading}
                >
                  <Mic className="w-5 h-5" />
                </Button>
                <Button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isLoading}
                  size="icon"
                  className={cn(
                    "h-9 w-9 rounded-full transition-all",
                    input.trim() && !isLoading
                      ? "bg-foreground text-background hover:bg-foreground/90"
                      : "bg-muted-foreground/20 text-muted-foreground cursor-not-allowed"
                  )}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <ArrowUp className="w-5 h-5" />
                  )}
                </Button>
              </div>
            </div>
          </div>
          
          {messages.length === 0 && (
            <p className="text-xs text-center text-muted-foreground mt-3">
              ClientScout AI can make mistakes. Consider checking important information.
            </p>
          )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
