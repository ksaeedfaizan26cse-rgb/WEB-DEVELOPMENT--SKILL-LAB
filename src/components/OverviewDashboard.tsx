import React, { useState } from 'react';
import {
  ArrowRight,
  Brain,
  FileText,
  HeartPulse,
  Landmark,
  Languages,
  Loader2,
  MessageCircleHeart,
  Mic,
  Search,
  AlertCircle,
} from 'lucide-react';
import { FeatureId, HandledRoutePayload, IntentResult, LanguageCode } from '../types';
import {
  HERO_IMAGE_URL,
  INTENT_META,
  LANGUAGE_OPTIONS,
  UI_COPY,
} from '../data/demoData';
import { classifyIntent } from '../services/api';
import { VoiceInputButton } from './VoiceControls';
import { EmergencyBanner } from './EmergencyBanner';

interface OverviewDashboardProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigate: (feature: FeatureId) => void;
  onRouteQuery: (payload: HandledRoutePayload) => void;
  onIntentLogged: (query: string, result: IntentResult) => void;
}

export function OverviewDashboard({
  language,
  onLanguageChange,
  onNavigate,
  onRouteQuery,
  onIntentLogged,
}: OverviewDashboardProps) {
  const copy = UI_COPY[language];
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<IntentResult | null>(null);
  const [imgError, setImgError] = useState(false);

  const handleAnalyze = async (textOverride?: string) => {
    const text = (textOverride ?? query).trim();
    if (!text) {
      setError('Please type or speak a question first.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await classifyIntent(text, language);
      setResult(data);
      onIntentLogged(text, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze your question right now.');
    } finally {
      setLoading(false);
    }
  };

  const quickExamples: Record<LanguageCode, string[]> = {
    en: [
      'Old age pension schemes in Karnataka',
      'What does HbA1c 6.7% mean?',
      'How do I stay safe from fake OTP calls?',
    ],
    kn: [
      'ಕರ್ನಾಟಕದಲ್ಲಿ ವೃದ್ಧಾಪ್ಯ ಪಿಂಚಣಿ ಯೋಜನೆ',
      'HbA1c ಪರೀಕ್ಷೆ ಎಂದರೇನು?',
      'ನಕಲಿ OTP ಕರೆಗಳಿಂದ ರಕ್ಷಣೆ ಹೇಗೆ?',
    ],
    hi: [
      'वरिष्ठ नागरिक पेंशन योजनाएं',
      'HbA1c टेस्ट का क्या मतलब है?',
      'नकली OTP कॉल से कैसे बचें?',
    ],
  };

  const featureCards: Array<{
    id: FeatureId;
    title: string;
    category: string;
    description: string;
    actionLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    tintClass: string;
    iconClass: string;
  }> = [
    {
      id: 'assistant',
      title: 'AI Senior Citizen Assistant',
      category: 'Everyday Help · Voice & Chat',
      description:
        'Have a calm, respectful conversation about daily tasks, scam safety, banking basics, life certificates, and wellbeing.',
      actionLabel: 'Open Assistant',
      icon: MessageCircleHeart,
      tintClass: 'bg-blue-50 border-blue-200',
      iconClass: 'text-blue-700',
    },
    {
      id: 'schemes',
      title: 'Government Scheme Finder',
      category: 'Central & State · Official Links',
      description:
        'Enter age, state, and income category to discover potentially relevant Indian schemes with official portals to verify.',
      actionLabel: 'Find Schemes',
      icon: Landmark,
      tintClass: 'bg-emerald-50 border-emerald-200',
      iconClass: 'text-emerald-700',
    },
    {
      id: 'simplifier',
      title: 'AI Text Simplifier',
      category: 'Plain Language · Word Glossary',
      description:
        'Paste complicated hospital summaries, insurance terms, or bank circulars to rewrite them into calm, everyday sentences.',
      actionLabel: 'Simplify Text',
      icon: FileText,
      tintClass: 'bg-blue-50 border-blue-200',
      iconClass: 'text-blue-700',
    },
    {
      id: 'health',
      title: 'Health Information Guide',
      category: 'Education · Emergency Check',
      description:
        'Understand medical terms and general senior health habits safely. Always flags urgent warning signs to 108 / 112.',
      actionLabel: 'Open Health Guide',
      icon: HeartPulse,
      tintClass: 'bg-emerald-50 border-emerald-200',
      iconClass: 'text-emerald-700',
    },
    {
      id: 'intent',
      title: 'AI Intent Recognition Lab',
      category: 'Live Classifier · EN / KN / HI',
      description:
        'Test how Gemini classifies user questions into Schemes, Assistance, Health, or Emergency with confidence breakdowns.',
      actionLabel: 'Test Classifier',
      icon: Brain,
      tintClass: 'bg-blue-50 border-blue-200',
      iconClass: 'text-blue-700',
    },
    {
      id: 'assistant',
      title: 'Voice & Multilingual Support',
      category: 'English · ಕನ್ನಡ · हिन्दी',
      description:
        'Speak your questions into the microphone and listen to calm read-aloud answers across every tool in three languages.',
      actionLabel: 'Try Voice Chat',
      icon: Languages,
      tintClass: 'bg-emerald-50 border-emerald-200',
      iconClass: 'text-emerald-700',
    },
  ];

  const activeMeta = result ? INTENT_META[result.intent] : null;

  return (
    <div className="space-y-8 animate-soft-in">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-blue-800 mb-3">
              English · ಕನ್ನಡ · हिन्दी
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 leading-tight text-balance">
              {copy.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed max-w-2xl">
              {copy.heroSubtitle}
            </p>
          </div>

          <div className="space-y-4">
            {/* Smart Intent Router Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAnalyze();
              }}
              className="space-y-3"
            >
              <label htmlFor="smart-router-input" className="sr-only">
                Ask any question
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="smart-router-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={copy.askPlaceholder}
                    className="w-full min-h-[54px] pl-12 pr-4 py-3 text-base rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-slate-900 placeholder:text-slate-500 transition-colors"
                  />
                </div>
                <VoiceInputButton
                  language={language}
                  label="Speak"
                  onTranscript={(text) => {
                    setQuery(text);
                    void handleAnalyze(text);
                  }}
                  onError={(msg) => setError(msg)}
                  className="min-h-[54px]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 min-h-[54px] px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                      <span>Checking…</span>
                    </>
                  ) : (
                    <>
                      <span>{copy.analyzeButton}</span>
                      <ArrowRight className="w-5 h-5 shrink-0" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick demo prompts */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-sm text-slate-500 mr-1">Try asking:</span>
              {quickExamples[language].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    void handleAnalyze(sample);
                  }}
                  className="text-sm text-blue-800 hover:text-blue-950 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg px-3 py-1.5 transition-colors cursor-pointer text-left"
                >
                  {sample}
                </button>
              ))}
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm"
              >
                <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Live AI Intent Routing Result */}
            {result && activeMeta && (
              <div
                className={`p-5 rounded-xl border ${activeMeta.bgClass} ${activeMeta.borderClass} animate-soft-in`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className={`text-xs font-semibold ${activeMeta.textClass} uppercase tracking-wide`}>
                      Recognized Intent · {result.detectedLanguage} · {result.confidence}% match
                    </p>
                    <h3 className={`text-xl font-bold mt-0.5 ${activeMeta.textClass}`}>
                      {activeMeta.label}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onRouteQuery({
                        target: activeMeta.targetFeature,
                        query: query.trim(),
                        autoSubmit: activeMeta.targetFeature !== 'schemes',
                      })
                    }
                    className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      result.intent === 'emergency'
                        ? 'bg-red-700 hover:bg-red-800 text-white'
                        : 'bg-blue-700 hover:bg-blue-800 text-white'
                    }`}
                  >
                    <span>Open {activeMeta.targetLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
                <p className="text-sm text-slate-800 mt-2.5 leading-relaxed">
                  {result.reasoning}
                </p>
                {result.intent === 'emergency' && (
                  <div className="mt-4">
                    <EmergencyBanner reason={result.recommendedAction} compact />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Hero Visual Panel */}
        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-emerald-50">
          {!imgError ? (
            <img
              src={HERO_IMAGE_URL}
              alt="Smiling senior Indian couple comfortably using a digital tablet together in a bright sunlit living room"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-emerald-50">
              <Mic className="w-12 h-12 text-emerald-700 mb-3" />
              <p className="font-display font-bold text-slate-900 text-lg">
                Speak or Type in Your Language
              </p>
              <p className="text-sm text-slate-600 mt-1">
                English, Kannada &amp; Hindi supported
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Language Selector Strip */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl">
        <div className="flex items-center gap-3">
          <Languages className="w-6 h-6 text-emerald-800 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Preferred Language</h2>
            <p className="text-sm text-slate-700">
              All AI answers, simplified documents, and read-aloud voices switch instantly.
            </p>
          </div>
        </div>
        <div
          role="group"
          aria-label="Choose language"
          className="inline-flex items-center gap-1 p-1 bg-white border border-emerald-200 rounded-xl self-start sm:self-center shrink-0"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => onLanguageChange(opt.code)}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === opt.code
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-700 hover:bg-emerald-50 hover:text-slate-900'
              }`}
            >
              {opt.nativeLabel}
            </button>
          ))}
        </div>
      </section>

      {/* Organized Core AI Features Grid */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              AI Helper Tools
            </h2>
            <p className="text-base text-slate-600 mt-1">
              Choose any tool below. Every feature uses live Gemini AI.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {featureCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={`${card.id}-${idx}`}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${card.tintClass}`}
                    >
                      <Icon className={`w-6 h-6 ${card.iconClass}`} aria-hidden="true" />
                    </div>
                    <p className="text-xs font-medium text-slate-600">{card.category}</p>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="text-base text-slate-600 mt-2 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(card.id)}
                  className="inline-flex items-center justify-between w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-blue-800 border border-slate-200 hover:border-blue-200 font-semibold text-base transition-colors cursor-pointer"
                >
                  <span className="whitespace-nowrap">{card.actionLabel}</span>
                  <ArrowRight className="w-5 h-5 shrink-0" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Emergency Helplines */}
      <EmergencyBanner />
    </div>
  );
}
