import React, { useState, useEffect, useRef } from 'react';
import Markdown from 'react-markdown';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  RotateCcw, 
  Copy, 
  Check, 
  AlertCircle, 
  ChevronDown, 
  GraduationCap, 
  Cpu, 
  Coins, 
  Zap, 
  ArrowRight,
  ExternalLink,
  Laptop as LaptopIcon,
  X
} from 'lucide-react';
import { useRouter, Link } from '../router.tsx';

export type ChatRole = 'academic' | 'hardware' | 'budget' | 'fast';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  model?: string;
  roleName?: string;
}

interface ChatInterfaceProps {
  contextLaptopSlug?: string;
  initialRole?: ChatRole;
  isCompact?: boolean;
  onClose?: () => void;
}

const ROLES: Array<{
  id: ChatRole;
  name: string;
  shortName: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  description: string;
  recommendedModel: string;
  defaultPrompt: string;
}> = [
  {
    id: 'academic',
    name: 'Academic Curriculum Advisor',
    shortName: 'Curriculum',
    icon: GraduationCap,
    badge: 'Curriculum & Software',
    description: 'Expert on university course syllabi (B.Tech, CS, Mech, Civil, Design) & required software (CAD, SolidWorks, Docker, MATLAB).',
    recommendedModel: 'gemini-3.1-flash-lite',
    defaultPrompt: 'Hello! I am your Academic Hardware Advisor. Tell me your degree course (e.g. Mechanical Engineering, CS, Architecture), college year, and budget, and I will tell you the exact hardware requirements and verified laptops that will last your entire college degree.'
  },
  {
    id: 'hardware',
    name: 'Hardware & Thermals Specialist',
    shortName: 'Thermals & Specs',
    icon: Cpu,
    badge: 'Deep Tech & Benchmarks',
    description: 'Deep technical analysis: GPU TGP wattage, thermal throttling, dual-channel RAM, sRGB color accuracy, and upgradability.',
    recommendedModel: 'gemini-3.1-flash-lite',
    defaultPrompt: 'Greetings! I specialize in dissecting laptop architectures—TGP wattage, thermal heatpipe arrays, display color gamuts (45% NTSC vs 100% sRGB), and SODIMM memory expansion. What laptop specs are you evaluating?'
  },
  {
    id: 'budget',
    name: 'Student Budget Strategist',
    shortName: 'Student Value',
    icon: Coins,
    badge: 'Price-to-Performance',
    description: 'Maximizing value per Rupee (₹), student education store discounts, and smart performance trade-offs under tight budgets.',
    recommendedModel: 'gemini-3.1-flash-lite',
    defaultPrompt: 'Hi student! My job is making every Rupee count. Whether your budget is under ₹50,000, ₹70,000, or ₹1,00,000, I will help you avoid underpowered traps and get the strongest machine for your money.'
  },
  {
    id: 'fast',
    name: 'Rapid Spec Checker',
    shortName: 'Rapid Spec',
    icon: Zap,
    badge: 'Instant Factual Lookup',
    description: 'Ultra-concise, bulleted answers to direct comparison questions and software compatibility queries.',
    recommendedModel: 'gemini-3.1-flash-lite',
    defaultPrompt: 'Ready. Ask me any direct spec question, software compatibility check, or quick laptop comparison for instant bulleted facts.'
  }
];

const MODELS: Array<{
  id: string;
  name: string;
  tier: string;
  description: string;
}> = [
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash Lite',
    tier: 'Default / Fast',
    description: 'Fast, reliable responses (~3s) ideal for laptop advice and spec checks.'
  },
  {
    id: 'gemini-3.5-flash',
    name: 'Gemini 3.5 Flash',
    tier: 'Detailed / Slower',
    description: 'More detailed reasoning for deeper comparisons and budgeting.'
  },
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    tier: 'Deep Reasoning',
    description: 'Thorough multi-turn analysis (takes longer to reply).'
  },
  {
    id: 'gemini-3.1-pro-preview',
    name: 'Gemini 3.1 Pro',
    tier: 'Complex Tasks',
    description: 'Advanced reasoning for intricate multi-variable engineering simulations.'
  }
];

const QUICK_PROMPTS = [
  'Which laptop is best for Mechanical Engineering (SolidWorks/ANSYS) under ₹70,000?',
  'Is 16GB RAM mandatory for CS coding with Docker and Android Studio?',
  'Compare MacBook Air M2 vs Lenovo Legion Slim 5 for data science & machine learning',
  'Can the ASUS Vivobook 15 handle AutoCAD and basic 3D rendering?',
  'What is GPU TGP wattage and why does it matter more than raw RTX model names?'
];

const STORAGE_KEY_PREFIX = 'laptopmatch_advisor_chat_v1';

function isValidChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    (item.role === 'user' || item.role === 'assistant') &&
    typeof item.content === 'string' &&
    typeof item.timestamp === 'string'
  );
}

export function ChatInterface({
  contextLaptopSlug,
  initialRole = 'academic',
  isCompact = false,
  onClose
}: ChatInterfaceProps) {
  const storageKey = `${STORAGE_KEY_PREFIX}:${contextLaptopSlug || 'global'}`;
  const [selectedRole, setSelectedRole] = useState<ChatRole>(initialRole);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.1-flash-lite');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);

  // Close model dropdown on Escape or outside click
  useEffect(() => {
    if (!modelDropdownOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModelDropdownOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (modelMenuRef.current && !modelMenuRef.current.contains(e.target as Node)) {
        setModelDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [modelDropdownOpen]);

  // Initialize messages from localStorage or default prompt
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(isValidChatMessage).slice(-60);
          if (valid.length > 0) {
            setMessages(valid);
            return;
          }
        }
      }
    } catch {
      // Ignore parse errors
    }

    // Default first message from current role
    const roleObj = ROLES.find(r => r.id === initialRole) || ROLES[0];
    setMessages([
      {
        id: 'msg-welcome',
        role: 'assistant',
        content: roleObj.defaultPrompt,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        model: 'gemini-3.1-flash-lite',
        roleName: roleObj.name
      }
    ]);
  }, [storageKey, initialRole]);

  // Save messages to localStorage
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(messages.slice(-60)));
      } catch {
        // storage full / ignored
      }
    }
  }, [messages, storageKey]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Change role
  const handleRoleChange = (newRole: ChatRole) => {
    setSelectedRole(newRole);
    const roleObj = ROLES.find(r => r.id === newRole) || ROLES[0];
    
    // Automatically tune model if on default
    if (newRole === 'fast') {
      setSelectedModel('gemini-3.1-flash-lite');
    } else if (newRole === 'academic' || newRole === 'hardware') {
      setSelectedModel('gemini-3.1-flash-lite');
    }

    // Append switch notice if conversation has messages
    const switchNotice: ChatMessage = {
      id: `role-switch-${Date.now()}`,
      role: 'assistant',
      content: `*Switched to **${roleObj.name}** mode.*\n\n${roleObj.defaultPrompt}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      model: selectedModel,
      roleName: roleObj.name
    };
    setMessages(prev => [...prev, switchNotice]);
  };

  // Clear conversation
  const handleClearHistory = () => {
    const roleObj = ROLES.find(r => r.id === selectedRole) || ROLES[0];
    const initialMsg: ChatMessage = {
      id: `msg-welcome-${Date.now()}`,
      role: 'assistant',
      content: roleObj.defaultPrompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      model: selectedModel,
      roleName: roleObj.name
    };
    setMessages([initialMsg]);
    setErrorMessage(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  };

  // Copy message text
  const handleCopy = async (id: string, text: string) => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setErrorMessage('Could not copy automatically. Please select the text manually.');
    }
  };

  // Send message
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    setInputText('');
    setErrorMessage(null);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Prepare payload for server
      // Filter only user & assistant content
      const historyPayload = newMessages
        .filter(m => m.content && !m.content.startsWith('*Switched to'))
        .slice(-20)
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: historyPayload,
          role: selectedRole,
          model: selectedModel,
          context: contextLaptopSlug ? { currentLaptopSlug: contextLaptopSlug } : undefined
        })
      });

      const rawText = await res.text();
      let data: { reply?: string; model?: string; error?: string } | null = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        if (data?.error) {
          throw new Error(data.error);
        }
        if (res.status === 504 || res.status === 502 || res.status === 503) {
          throw new Error('The advisor took too long to respond on the server. Please try again with a shorter question.');
        }
        throw new Error('The server returned an unexpected error. Please check that the latest code is deployed and GEMINI_API_KEY is configured.');
      }

      if (!data?.reply) {
        throw new Error('The server returned an empty response. Please try again.');
      }

      const roleObj = ROLES.find(r => r.id === selectedRole);
      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        model: data.model || selectedModel,
        roleName: roleObj?.name
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMessage(err.message || 'An unexpected error occurred while communicating with Gemini.');
    } finally {
      setIsLoading(false);
      // Re-focus input on desktop
      if (!isCompact) {
        inputRef.current?.focus();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const currentRoleObj = ROLES.find(r => r.id === selectedRole) || ROLES[0];
  const CurrentRoleIcon = currentRoleObj.icon;

  return (
    <div className={`flex flex-col bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden ${isCompact ? 'min-h-[380px] h-[min(580px,72dvh)]' : 'min-h-[420px] h-[min(740px,80dvh)]'}`}>
      
      {/* Top Header Bar */}
      <div className="px-4 sm:px-6 py-3.5 bg-stone-900 text-stone-100 flex items-center justify-between gap-3 border-b border-stone-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-stone-800 border border-stone-700 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight truncate">
                LaptopMatch AI Advisor
              </h3>
              {!isCompact && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-semibold">
                  Powered by Gemini
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-400 truncate">
              {currentRoleObj.name} · {selectedModel}
            </p>
          </div>
        </div>

        {/* Controls: Model Selector, Reset, Close */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Model Switcher Pill */}
          <div ref={modelMenuRef} className="relative">
            <button
              type="button"
              aria-expanded={modelDropdownOpen}
              aria-haspopup="menu"
              onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs border border-stone-700 transition-colors cursor-pointer"
              title="Select Gemini Model"
            >
              <span className="text-[11px] font-mono truncate max-w-[110px] sm:max-w-none">
                {selectedModel.replace('gemini-', '')}
              </span>
              <ChevronDown className="w-3 h-3 text-stone-400" />
            </button>

            {modelDropdownOpen && (
              <div className="absolute right-0 mt-1 w-64 bg-stone-900 border border-stone-700 rounded-xl shadow-xl py-1.5 z-50 animate-in fade-in">
                <div className="px-3 py-1 text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                  Select Gemini Model
                </div>
                {MODELS.map(m => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedModel(m.id);
                      setModelDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors flex flex-col ${selectedModel === m.id ? 'bg-stone-800 text-amber-400' : 'text-stone-300 hover:bg-stone-800/60'}`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{m.name}</span>
                      <span className="text-[10px] text-stone-400">{m.tier}</span>
                    </div>
                    <span className="text-[10px] text-stone-400 font-normal mt-0.5">{m.description}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reset History */}
          <button
            onClick={handleClearHistory}
            className="p-1.5 text-stone-400 hover:text-stone-200 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
            title="Reset Conversation History"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Close button if provided */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-stone-200 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
              title="Close Chat"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Role Switcher Tabs */}
      <div className="px-4 sm:px-6 py-2 bg-stone-50 border-b border-stone-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider shrink-0 mr-1">
          Role:
        </span>
        {ROLES.map(role => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.id;
          return (
            <button
              key={role.id}
              onClick={() => handleRoleChange(role.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100 hover:text-stone-900'
              }`}
              title={role.description}
            >
              <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-400' : 'text-stone-400'}`} />
              <span>{role.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Optional Context Banner (e.g. current laptop) */}
      {contextLaptopSlug && (
        <div className="px-4 sm:px-6 py-1.5 bg-amber-50/80 border-b border-amber-200/60 text-xs text-amber-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LaptopIcon className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span className="font-medium truncate">
              Active Context: Currently discussing <strong className="font-bold">{contextLaptopSlug}</strong>
            </span>
          </div>
          <button
            onClick={() => handleSendMessage(`Can this laptop (${contextLaptopSlug}) handle my college syllabus software?`)}
            className="text-[11px] font-bold text-amber-800 underline hover:text-amber-950 shrink-0 ml-2 cursor-pointer"
          >
            Ask about this model &rarr;
          </button>
        </div>
      )}

      {/* Scrollable Messages Thread */}
      <div 
        id="advisor-chat-thread"
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-stone-50/40"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[88%] sm:max-w-[80%] ${
                isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'bg-amber-500/10 text-amber-900 border border-amber-500/20 shadow-xs'
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5 text-amber-700" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`group relative rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-stone-900 text-stone-100 rounded-tr-xs shadow-xs'
                    : 'bg-white text-stone-800 border border-stone-200/90 rounded-tl-xs shadow-xs'
                }`}
              >
                {/* Assistant Sub-header (Role & Timestamp) */}
                {!isUser && (
                  <div className="flex items-center justify-between gap-3 mb-1.5 pb-1 border-b border-stone-100 text-[11px] text-stone-400 font-medium">
                    <span className="font-semibold text-stone-700 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      {msg.roleName || currentRoleObj.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {msg.model && (
                        <span className="text-[10px] text-stone-400 font-mono">
                          {msg.model.replace('gemini-', '')}
                        </span>
                      )}
                      <span>{msg.timestamp}</span>
                    </div>
                  </div>
                )}

                {/* Content Rendered */}
                <div className="markdown-body">
                  <Markdown
                    components={{
                      // Custom link renderer to keep user inside app if link is internal
                      a: ({ node, href, children, ...props }) => {
                        const isInternal = href?.startsWith('/') || href?.startsWith('#');
                        if (isInternal && href) {
                          return (
                            <Link
                              href={href}
                              className="font-bold text-amber-700 hover:text-amber-800 underline decoration-amber-300 underline-offset-2 inline-flex items-center gap-0.5"
                            >
                              <span>{children}</span>
                            </Link>
                          );
                        }
                        return (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-amber-700 hover:text-amber-800 underline inline-flex items-center gap-0.5"
                            {...props}
                          >
                            <span>{children}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        );
                      },
                      p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                      ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-1">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-1">{children}</ol>,
                      li: ({ children }) => <li className="leading-snug">{children}</li>,
                      strong: ({ children }) => <strong className="font-bold text-stone-950">{children}</strong>,
                      code: ({ children }) => (
                        <code className="px-1 py-0.5 bg-stone-100 border border-stone-200 text-stone-800 rounded text-[11px] font-mono">
                          {children}
                        </code>
                      )
                    }}
                  >
                    {msg.content}
                  </Markdown>
                </div>

                {/* User timestamp */}
                {isUser && (
                  <div className="text-[10px] text-stone-400 text-right mt-1">
                    {msg.timestamp}
                  </div>
                )}

                {/* Assistant Copy Action */}
                {!isUser && (
                  <button
                    type="button"
                    aria-label="Copy response"
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="absolute -bottom-2 right-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity bg-white border border-stone-200 text-stone-500 hover:text-stone-900 rounded-md p-1 shadow-xs cursor-pointer"
                    title="Copy response"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] mr-auto">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-900 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5 text-amber-700 animate-pulse" />
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl rounded-tl-xs px-4 py-3 text-xs text-stone-500 shadow-xs flex items-center gap-2">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce"></div>
              </div>
              <span className="text-stone-500 font-medium text-xs">
                {selectedRole === 'fast' 
                  ? 'Checking hardware specifications...' 
                  : selectedRole === 'hardware'
                  ? 'Analyzing thermal headroom & architecture...'
                  : 'Synthesizing academic requirements...'}
              </span>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Unable to complete response</p>
              <p className="text-[11px] text-rose-700 mt-0.5">{errorMessage}</p>
            </div>
            <button
              onClick={() => handleSendMessage()}
              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompt Chips (if few messages) */}
      {messages.length <= 3 && !isLoading && (
        <div className="px-4 py-2 bg-stone-50/80 border-t border-stone-200">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-stone-500 mb-1.5">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Try asking:</span>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-700 hover:text-stone-900 text-xs border border-stone-200 rounded-xl whitespace-nowrap transition-colors shrink-0 cursor-pointer text-left"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Composer Box */}
      <div className="p-3 sm:p-4 bg-white border-t border-stone-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-end gap-2"
        >
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask ${currentRoleObj.name}... (Press Enter to send)`}
              rows={isCompact ? 2 : 2}
              className="w-full resize-none px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-stone-900/10 focus:border-stone-900 transition-all leading-normal"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className={`p-3 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
              inputText.trim() && !isLoading
                ? 'bg-stone-900 hover:bg-stone-800 text-white shadow-sm active:scale-95'
                : 'bg-stone-100 text-stone-300 cursor-not-allowed'
            }`}
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-2 flex items-center justify-between text-[11px] text-stone-400">
          <span>
            Model: <strong className="text-stone-600">{selectedModel}</strong> ({currentRoleObj.badge})
          </span>
          <span className="hidden sm:inline">Press Shift + Enter for new line</span>
        </div>
      </div>

    </div>
  );
}
