import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  Copy,
  FileText,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { LanguageCode, SimplifierResponse, SimplifyLevel } from '../types';
import { LANGUAGE_OPTIONS, SIMPLIFIER_SAMPLES } from '../data/demoData';
import { simplifyDocumentText } from '../services/api';
import { ReadAloudButton, VoiceInputButton } from './VoiceControls';

interface SimplifierViewProps {
  language: LanguageCode;
}

export function SimplifierView({ language }: SimplifierViewProps) {
  const [sourceText, setSourceText] = useState('');
  const [level, setLevel] = useState<SimplifyLevel>('very_simple');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SimplifierResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSimplify = async (overrideText?: string) => {
    const text = (overrideText ?? sourceText).trim();
    if (!text) {
      setError('Please paste complicated text or choose one of the sample documents above.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await simplifyDocumentText(text, level, language);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to simplify this text right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    const textToCopy = [
      result.simplifiedSummary,
      '',
      result.plainExplanation,
      '',
      result.keyActionSteps.length ? 'Next steps:\n' + result.keyActionSteps.map((s) => `- ${s}`).join('\n') : '',
    ]
      .join('\n')
      .trim();

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy simplified text.');
    }
  };

  const activeLangLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.nativeLabel || 'English';

  const levelOptions: Array<{ id: SimplifyLevel; label: string }> = [
    { id: 'very_simple', label: 'Very Simple' },
    { id: 'simple', label: 'Everyday Simple' },
    { id: 'bullet_summary', label: 'Short Summary' },
  ];

  const readAloudPayload = result
    ? `${result.simplifiedSummary}. ${result.plainExplanation}. ${
        result.keyActionSteps.length
          ? 'Key steps: ' + result.keyActionSteps.join('. ')
          : ''
      }`
    : '';

  return (
    <div className="space-y-6 animate-soft-in">
      <div>
        <p className="text-sm font-medium text-blue-800">
          Plain-Language Rewriting · Output in {activeLangLabel}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
          AI Text Simplifier
        </h1>
        <p className="text-base text-slate-600 mt-1 max-w-3xl">
          Paste any confusing letter, hospital note, insurance policy, or bank notice. Gemini
          rewrites it into calm, easy-to-read language and explains hard words.
        </p>
      </div>

      {/* Sample Document Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-sm font-medium text-slate-600 mr-1">Load sample document:</span>
        {SIMPLIFIER_SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => {
              setSourceText(sample.text);
              setError('');
            }}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-300 hover:border-blue-300 text-slate-800 hover:text-blue-900 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-blue-700 shrink-0" />
            <span>{sample.label}</span>
          </button>
        ))}
      </div>

      {/* Side-by-Side Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* Input Column */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Original Complicated Text
            </h2>
            <div className="flex items-center gap-2">
              <VoiceInputButton
                language={language}
                label="Dictate"
                compact
                onTranscript={(text) =>
                  setSourceText((prev) => (prev ? `${prev} ${text}` : text))
                }
                onError={(msg) => setError(msg)}
              />
              {sourceText && (
                <button
                  type="button"
                  onClick={() => {
                    setSourceText('');
                    setResult(null);
                    setError('');
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            rows={10}
            placeholder="Paste a bank message, insurance clause, hospital discharge note, or government letter here…"
            className="w-full p-4 text-base leading-relaxed rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-slate-900 placeholder:text-slate-500 resize-y"
          />

          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-slate-800">Reading Style</p>
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
              {levelOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLevel(opt.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    level === opt.id
                      ? 'bg-white text-blue-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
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

          <button
            type="button"
            onClick={() => void handleSimplify()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2.5 w-full min-h-[54px] px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-base transition-colors cursor-pointer disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span>Rewriting in Simple {activeLangLabel}…</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 shrink-0" />
                <span>Simplify Text</span>
              </>
            )}
          </button>
        </section>

        {/* Output Column */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 min-h-[420px]">
          {!result && !loading && (
            <div className="h-full min-h-[360px] flex flex-col items-center justify-center text-center px-6 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-emerald-700" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Simple Explanation Appears Here
              </h2>
              <p className="text-base text-slate-600 max-w-md leading-relaxed">
                Pick one of the sample documents above—such as the Hospital Discharge Note—and press{' '}
                <strong>Simplify Text</strong> to see the before-and-after difference.
              </p>
            </div>
          )}

          {loading && (
            <div className="min-h-[360px] flex flex-col items-center justify-center text-center space-y-3 text-blue-900">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p className="text-base font-semibold">
                Making this easy to read and explaining difficult terms…
              </p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-6 animate-soft-in">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Simplified Version
                </h2>
                <div className="flex flex-wrap gap-2">
                  <ReadAloudButton
                    text={readAloudPayload}
                    language={result.language}
                    onError={(m) => setError(m)}
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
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
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-1">
                  Main Takeaway
                </p>
                <p className="text-lg font-semibold text-slate-900 leading-snug">
                  {result.simplifiedSummary}
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 mb-2">Plain Explanation</h3>
                <p className="text-base text-slate-800 leading-relaxed whitespace-pre-line">
                  {result.plainExplanation}
                </p>
              </div>

              {result.keyActionSteps.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">Key Action Steps</h3>
                  <ul className="space-y-2">
                    {result.keyActionSteps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-slate-800 text-base"
                      >
                        <span className="font-mono-tabular font-bold text-blue-800 shrink-0">
                          {i + 1}.
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.importantDatesOrNumbers.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 mb-2">
                    <Calendar className="w-5 h-5 text-blue-700" />
                    <span>Important Dates, Amounts &amp; Numbers</span>
                  </h3>
                  <ul className="list-disc pl-6 space-y-1 text-base text-slate-800 tabular-nums">
                    {result.importantDatesOrNumbers.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.difficultWordsExplained.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    Difficult Words Explained
                  </h3>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                    {result.difficultWordsExplained.map((entry, i) => (
                      <div key={i} className="p-3.5 bg-slate-50/60 flex flex-col sm:flex-row sm:gap-4">
                        <span className="font-semibold text-blue-900 sm:w-44 shrink-0">
                          {entry.term}
                        </span>
                        <span className="text-slate-700 text-base leading-relaxed">
                          {entry.simpleMeaning}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
