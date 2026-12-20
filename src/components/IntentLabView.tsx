import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Brain,
  Loader2,
  Trash2,
} from 'lucide-react';
import {
  FeatureId,
  HandledRoutePayload,
  IntentHistoryItem,
  IntentResult,
  IntentType,
  LanguageCode,
} from '../types';
import { INTENT_DEMO_SAMPLES, INTENT_META, LANGUAGE_OPTIONS } from '../data/demoData';
import { classifyIntent } from '../services/api';
import { ReadAloudButton, VoiceInputButton } from './VoiceControls';
import { EmergencyBanner } from './EmergencyBanner';

interface IntentLabViewProps {
  language: LanguageCode;
  history: IntentHistoryItem[];
  onIntentLogged: (query: string, result: IntentResult) => void;
  onClearHistory: () => void;
  onRouteQuery: (payload: HandledRoutePayload) => void;
}

const ALL_INTENTS: IntentType[] = [
  'government_schemes',
  'general_assistance',
  'health_information',
  'emergency',
];

export function IntentLabView({
  language,
  history,
  onIntentLogged,
  onClearHistory,
  onRouteQuery,
}: IntentLabViewProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [latest, setLatest] = useState<{ query: string; result: IntentResult } | null>(
    history[0] ? { query: history[0].query, result: history[0].result } : null
  );

  const runClassification = async (inputOverride?: string, langOverride?: LanguageCode) => {
    const query = (inputOverride ?? text).trim();
    if (!query) {
      setError('Please enter or speak a sentence to classify.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await classifyIntent(query, langOverride ?? language);
      setLatest({ query, result: data });
      onIntentLogged(query, data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to classify intent right now.');
    } finally {
      setLoading(false);
    }
  };

  const activeLangLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.nativeLabel || 'English';

  const latestMeta = latest ? INTENT_META[latest.result.intent] : null;

  return (
    <div className="space-y-8 animate-soft-in">
      <div>
        <p className="text-sm font-medium text-blue-800">
          Natural Language Classification · Live Gemini Model
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
          AI Intent Recognition Lab
        </h1>
        <p className="text-base text-slate-600 mt-1 max-w-3xl">
          Test how the AI understands questions in English, Kannada, or Hindi and routes them into{' '}
          <strong>Government Schemes</strong>, <strong>General Assistance</strong>,{' '}
          <strong>Health Information</strong>, or <strong>Emergency</strong>.
        </p>
      </div>

      {/* Input Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runClassification();
          }}
          className="space-y-3"
        >
          <label htmlFor="intent-lab-input" className="block text-base font-semibold text-slate-900">
            Enter or speak any user query (explanation shown in {activeLangLabel})
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="intent-lab-input"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g., My knee aches when climbing stairs, or I need pension help…"
              className="flex-1 min-h-[54px] px-4 py-3 text-base rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-slate-900"
            />
            <VoiceInputButton
              language={language}
              label="Speak"
              onTranscript={(spoken) => {
                setText(spoken);
                void runClassification(spoken);
              }}
              onError={(m) => setError(m)}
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
                  <span>Classifying…</span>
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5 shrink-0" />
                  <span>Classify Intent</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Presentation Demo Utterances */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-600">
            One-click test queries (English, Kannada &amp; Hindi)
          </p>
          <div className="flex flex-wrap gap-2">
            {INTENT_DEMO_SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setText(sample.text);
                  void runClassification(sample.text, language);
                }}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-800 hover:text-blue-900 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {sample.label}
              </button>
            ))}
          </div>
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
      </section>

      {/* Classification Breakdown */}
      {latest && latestMeta && (
        <section className="space-y-5 animate-soft-in">
          {latest.result.intent === 'emergency' && (
            <EmergencyBanner reason={latest.result.recommendedAction} />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Summary Column */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-600">
                    Language: <strong className="text-slate-900">{latest.result.detectedLanguage}</strong>
                    {' · '}Risk Level:{' '}
                    <strong className="text-slate-900 capitalize">{latest.result.urgentRiskLevel}</strong>
                  </p>
                  <ReadAloudButton
                    text={`${latestMeta.label}. ${latest.result.reasoning}. ${latest.result.recommendedAction}`}
                    language={language}
                    label="Listen"
                    onError={(m) => setError(m)}
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Predicted Intent
                  </p>
                  <h2 className={`font-display text-3xl font-bold mt-1 ${latestMeta.textClass}`}>
                    {latestMeta.label}
                  </h2>
                </div>

                <p className="text-base text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-4">
                  “{latest.query}”
                </p>

                <div className="space-y-2">
                  <h3 className="text-base font-bold text-slate-900">Why Gemini chose this route</h3>
                  <p className="text-base text-slate-700 leading-relaxed">{latest.result.reasoning}</p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-bold text-slate-900">Recommended Next Step</h3>
                  <p className="text-base text-slate-700 leading-relaxed">
                    {latest.result.recommendedAction}
                  </p>
                </div>

                {latest.result.extractedEntities.length > 0 && (
                  <div className="pt-1">
                    <h3 className="text-sm font-semibold text-slate-600 mb-1.5">
                      Key Entities Detected
                    </h3>
                    <p className="text-base text-slate-900 font-medium">
                      {latest.result.extractedEntities.join(' · ')}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onRouteQuery({
                      target: latestMeta.targetFeature as FeatureId,
                      query: latest.query,
                      autoSubmit: latestMeta.targetFeature !== 'schemes',
                    })
                  }
                  className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl font-semibold text-base transition-colors cursor-pointer ${
                    latest.result.intent === 'emergency'
                      ? 'bg-red-700 hover:bg-red-800 text-white'
                      : 'bg-blue-700 hover:bg-blue-800 text-white'
                  }`}
                >
                  <span>Route to {latestMeta.targetLabel}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Model Score Distribution Column */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Intent Confidence Distribution
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Estimated probability across all four supported categories returned by Gemini.
                </p>
              </div>

              <div className="space-y-4">
                {ALL_INTENTS.map((key) => {
                  const meta = INTENT_META[key];
                  const score = Math.max(0, Math.min(100, Number(latest.result.scores?.[key] ?? 0)));
                  const isWinner = latest.result.intent === key;
                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className={isWinner ? 'font-bold text-slate-900' : 'font-medium text-slate-600'}>
                          {meta.label}
                        </span>
                        <span className={`font-mono-tabular font-semibold ${isWinner ? 'text-slate-900' : 'text-slate-600'}`}>
                          {score}%
                        </span>
                      </div>
                      <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isWinner ? meta.barClass : 'bg-slate-300'
                          }`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-200 text-sm text-slate-600 leading-relaxed">
                Suggested module: <strong className="text-slate-900">{latest.result.suggestedFeature}</strong>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Session Classification History Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Recent Classification Log ({history.length})
            </h2>
            <p className="text-sm text-slate-600">
              Saved locally in your browser during this session for easy comparison.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Log</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="p-8 text-center text-slate-600 text-base">
            No queries classified yet. Tap any one-click test query above to see live results recorded here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wide">
                <tr>
                  <th className="px-6 py-3.5">Time</th>
                  <th className="px-6 py-3.5">Query</th>
                  <th className="px-6 py-3.5">Intent</th>
                  <th className="px-6 py-3.5">Language</th>
                  <th className="px-6 py-3.5 text-right">Match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {history.map((item) => {
                  const meta = INTENT_META[item.result.intent];
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setLatest({ query: item.query, result: item.result })}
                      className="hover:bg-blue-50/50 cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-3.5 font-mono-tabular text-slate-500 whitespace-nowrap">
                        {item.timestamp}
                      </td>
                      <td className="px-6 py-3.5 text-slate-900 font-medium max-w-md truncate">
                        {item.query}
                      </td>
                      <td className={`px-6 py-3.5 font-semibold whitespace-nowrap ${meta.textClass}`}>
                        {meta.label}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 whitespace-nowrap">
                        {item.result.detectedLanguage}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                        {item.result.confidence}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
