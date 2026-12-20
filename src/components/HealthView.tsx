import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  HeartPulse,
  Loader2,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import { HealthResponse, LanguageCode } from '../types';
import { HEALTH_IMAGE_URL, HEALTH_STARTERS, LANGUAGE_OPTIONS } from '../data/demoData';
import { askHealthAssistant } from '../services/api';
import { ReadAloudButton, VoiceInputButton } from './VoiceControls';
import { EmergencyBanner } from './EmergencyBanner';

interface HealthViewProps {
  language: LanguageCode;
  initialQuery?: string;
  autoSubmit?: boolean;
  onConsumeInitialQuery?: () => void;
}

export function HealthView({
  language,
  initialQuery,
  autoSubmit,
  onConsumeInitialQuery,
}: HealthViewProps) {
  const [mode, setMode] = useState<'question' | 'term'>('question');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<HealthResponse | null>(null);
  const [imgError, setImgError] = useState(false);
  const consumedRef = useRef(false);

  const handleSubmit = async (overrideQuery?: string, overrideMode?: 'question' | 'term') => {
    const q = (overrideQuery ?? query).trim();
    const activeMode = overrideMode ?? mode;
    if (!q) {
      setError('Please enter or speak a health question or medical term.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await askHealthAssistant(q, activeMode, language);
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not retrieve health information right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery && !consumedRef.current) {
      consumedRef.current = true;
      setQuery(initialQuery);
      if (autoSubmit) {
        void handleSubmit(initialQuery, 'question');
      }
      onConsumeInitialQuery?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const activeLangLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.nativeLabel || 'English';

  const starters = HEALTH_STARTERS[language][mode];

  const readAloudText = result
    ? `${result.isEmergency ? result.emergencyReason + '. ' : ''}${result.simpleExplanation}. ${
        result.keyPoints.length ? 'Key points: ' + result.keyPoints.join('. ') : ''
      }. ${result.safetyReminder}`
    : '';

  return (
    <div className="space-y-8 animate-soft-in">
      {/* Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-center gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-800">
              Safe Health Education · {activeLangLabel}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              AI Health Information Assistant
            </h1>
            <p className="text-base text-slate-600 mt-2 leading-relaxed max-w-2xl">
              Learn general senior wellness habits and understand complicated medical words in
              everyday language. Urgent warning signs are directed immediately to emergency care.
            </p>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm leading-relaxed">
            <ShieldAlert className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Educational information only.</strong> This tool does not diagnose illnesses,
              prescribe treatment, or advise changing medicines. Always consult a qualified doctor.
              For chest pain, breathing trouble, fainting, or stroke signs, call{' '}
              <strong className="font-mono-tabular">108</strong> or{' '}
              <strong className="font-mono-tabular">112</strong> immediately.
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 relative min-h-[190px] bg-emerald-50">
          {!imgError ? (
            <img
              src={HEALTH_IMAGE_URL}
              alt="Smiling senior Indian man and woman taking a calm morning walk along a sunlit tree-lined park path"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-emerald-800 font-semibold">
              Senior Health &amp; Wellbeing
            </div>
          )}
        </div>
      </div>

      {/* Mode Switch + Input Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div
          role="group"
          aria-label="Choose health guide mode"
          className="inline-flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl"
        >
          <button
            type="button"
            onClick={() => {
              setMode('question');
              setError('');
            }}
            className={`inline-flex items-center gap-2 min-h-[46px] px-5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'question'
                ? 'bg-white text-blue-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HeartPulse className="w-4 h-4 shrink-0" />
            <span>General Health Question</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('term');
              setError('');
            }}
            className={`inline-flex items-center gap-2 min-h-[46px] px-5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'term'
                ? 'bg-white text-blue-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Explain Medical Term</span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
          className="space-y-4"
        >
          <label htmlFor="health-input" className="block text-base font-semibold text-slate-900">
            {mode === 'term'
              ? 'Enter a medical word, test name, or short report phrase'
              : 'Ask a general health or wellbeing question'}
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="health-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'term'
                  ? 'e.g., HbA1c, Hypertension, Osteoarthritis, Creatinine…'
                  : 'e.g., Safe daily walking habits for seniors…'
              }
              className="flex-1 min-h-[54px] px-4 py-3 text-base rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-slate-900"
            />
            <VoiceInputButton
              language={language}
              label="Speak"
              onTranscript={(text) => {
                setQuery(text);
                void handleSubmit(text);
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
                  <span>Explaining…</span>
                </>
              ) : (
                <>
                  <Stethoscope className="w-5 h-5 shrink-0" />
                  <span>Get Explanation</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-sm text-slate-500 mr-1">Examples:</span>
          {starters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setQuery(s);
                void handleSubmit(s);
              }}
              className="text-sm text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg px-3 py-1.5 transition-colors cursor-pointer text-left"
            >
              {s}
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
      </section>

      {/* Output */}
      {result && (
        <section className="space-y-5 animate-soft-in">
          {result.isEmergency && (
            <EmergencyBanner reason={result.emergencyReason} />
          )}

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-emerald-800">
                  {result.mode === 'term' ? 'Medical Term Explained' : 'General Health Education'}
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                  Simple Explanation
                </h2>
              </div>
              <ReadAloudButton
                text={readAloudText}
                language={result.language}
                onError={(m) => setError(m)}
              />
            </div>

            <p className="text-base sm:text-lg text-slate-800 leading-relaxed whitespace-pre-line">
              {result.simpleExplanation}
            </p>

            {result.keyPoints.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">Helpful Things to Know</h3>
                <ul className="space-y-2.5">
                  {result.keyPoints.map((pt, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-slate-800 text-base"
                    >
                      <span className="font-mono-tabular font-bold text-emerald-800 shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.medicalTermsExplained.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">Medical Words Decoded</h3>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                  {result.medicalTermsExplained.map((item, idx) => (
                    <div key={idx} className="p-4 bg-slate-50/60 flex flex-col sm:flex-row sm:gap-5">
                      <span className="font-semibold text-blue-900 sm:w-48 shrink-0">
                        {item.term}
                      </span>
                      <span className="text-slate-700 text-base leading-relaxed">
                        {item.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.questionsForDoctor.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Helpful Questions to Ask Your Doctor
                </h3>
                <ul className="list-disc pl-6 space-y-2 text-base text-slate-800">
                  {result.questionsForDoctor.map((q, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-blue-950 leading-relaxed">
              <strong>Reminder:</strong> {result.safetyReminder}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
