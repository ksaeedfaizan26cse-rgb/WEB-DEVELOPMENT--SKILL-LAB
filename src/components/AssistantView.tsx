import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Loader2,
  Send,
  Trash2,
} from 'lucide-react';
import { AssistantMessage, FeatureId, LanguageCode } from '../types';
import { ASSISTANT_STARTERS, INTENT_META, LANGUAGE_OPTIONS } from '../data/demoData';
import { askAssistant } from '../services/api';
import { ReadAloudButton, VoiceInputButton } from './VoiceControls';
import { EmergencyBanner } from './EmergencyBanner';
import { SimpleTextRenderer } from './SimpleTextRenderer';

interface AssistantViewProps {
  language: LanguageCode;
  initialQuery?: string;
  autoSubmit?: boolean;
  onConsumeInitialQuery?: () => void;
  onNavigate: (feature: FeatureId, query?: string) => void;
}

const STORAGE_KEY = 'schg_assistant_messages_v1';

export function AssistantView({
  language,
  initialQuery,
  autoSubmit,
  onConsumeInitialQuery,
  onNavigate,
}: AssistantViewProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const consumedRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setError('');
    setInput('');

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const historyPayload = messages.slice(-8).map((m) => ({ role: m.role, text: m.text }));
      const data = await askAssistant(text, language, historyPayload);

      const botMsg: AssistantMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
        detectedIntent: data.detectedIntent,
        isEmergency: data.isEmergency,
        emergencyGuidance: data.emergencyGuidance,
        followUps: Array.isArray(data.followUps) ? data.followUps.slice(0, 3) : [],
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to reach the AI assistant right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery && !consumedRef.current) {
      consumedRef.current = true;
      if (autoSubmit) {
        void sendMessage(initialQuery);
      } else {
        setInput(initialQuery);
      }
      onConsumeInitialQuery?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError('Could not copy text to clipboard.');
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError('');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const activeLangLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.nativeLabel || 'English';

  return (
    <div className="space-y-6 animate-soft-in">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-blue-800">
            Conversational AI · Responding in {activeLangLabel}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
            AI Senior Citizen Assistant
          </h1>
          <p className="text-base text-slate-600 mt-1">
            Ask everyday questions by typing or speaking. Answers are kept warm, simple, and respectful.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={clearChat}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>New Conversation</span>
          </button>
        )}
      </div>

      {/* Chat Transcript Surface */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col min-h-[480px]">
        <div className="flex-1 p-5 sm:p-6 space-y-6 overflow-y-auto max-h-[620px]">
          {messages.length === 0 ? (
            <div className="py-8 max-w-2xl mx-auto text-center space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  How can I help you today?
                </h2>
                <p className="text-base text-slate-600 mt-2">
                  Tap any example below, type your own question, or press the green Speak button.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {ASSISTANT_STARTERS[language].map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => void sendMessage(starter)}
                    className="p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-slate-800 hover:text-blue-900 text-base font-medium leading-snug transition-colors cursor-pointer flex items-start justify-between gap-3"
                  >
                    <span>{starter}</span>
                    <ArrowRight className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              const meta = msg.detectedIntent ? INTENT_META[msg.detectedIntent] : null;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`w-full max-w-3xl rounded-2xl p-5 ${
                      isUser
                        ? 'bg-blue-700 text-white max-w-xl'
                        : 'bg-slate-50 border border-slate-200 text-slate-900'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                      <span className={`font-semibold ${isUser ? 'text-blue-100' : 'text-slate-700'}`}>
                        {isUser ? 'You' : 'Helper Guide'}
                      </span>
                      <span aria-hidden="true" className={isUser ? 'text-blue-200' : 'text-slate-400'}>
                        ·
                      </span>
                      <span className={`tabular-nums ${isUser ? 'text-blue-100' : 'text-slate-500'}`}>
                        {msg.timestamp}
                      </span>
                      {!isUser && meta && (
                        <>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="font-medium text-blue-800">{meta.label}</span>
                        </>
                      )}
                    </div>

                    {isUser ? (
                      <p className="text-base leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <div className="space-y-4">
                        {msg.isEmergency && (
                          <EmergencyBanner reason={msg.emergencyGuidance} compact />
                        )}

                        <SimpleTextRenderer content={msg.text} className="text-base" />

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                          <ReadAloudButton
                            text={msg.text}
                            language={msg.language}
                            onError={(m) => setError(m)}
                          />
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg.id, msg.text)}
                            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-4 h-4 text-emerald-700" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          {meta && meta.targetFeature !== 'assistant' && !msg.isEmergency && (
                            <button
                              type="button"
                              onClick={() => onNavigate(meta.targetFeature, msg.text)}
                              className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 hover:bg-emerald-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>Open {meta.targetLabel}</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {msg.followUps && msg.followUps.length > 0 && (
                          <div className="space-y-2 pt-1">
                            <p className="text-xs font-medium text-slate-500">
                              Suggested follow-up questions
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {msg.followUps.map((f) => (
                                <button
                                  key={f}
                                  type="button"
                                  onClick={() => void sendMessage(f)}
                                  className="text-sm text-left text-blue-800 bg-white hover:bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
                                >
                                  {f}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-3 px-5 py-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900">
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span className="text-base font-medium">
                  Preparing a clear, helpful answer in {activeLangLabel}…
                </span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Error Display */}
        {error && (
          <div
            role="alert"
            className="mx-5 mb-3 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm"
          >
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="assistant-input" className="sr-only">
              Type your question
            </label>
            <input
              id="assistant-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask in ${activeLangLabel}…`}
              disabled={loading}
              className="flex-1 min-h-[52px] px-4 py-3 text-base rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-500"
            />
            <div className="flex gap-2.5 shrink-0">
              <VoiceInputButton
                language={language}
                label="Speak"
                onTranscript={(text) => {
                  setInput(text);
                }}
                onError={(msg) => setError(msg)}
                className="min-h-[52px]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-5 h-5 shrink-0" />
                <span>Send</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
