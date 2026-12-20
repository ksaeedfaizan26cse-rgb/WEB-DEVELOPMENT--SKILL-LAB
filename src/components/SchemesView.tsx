import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Info,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react';
import { LanguageCode, SavedScheme, SchemeItem, SchemesResponse } from '../types';
import {
  DEMO_SCHEME_PROFILES,
  INCOME_CATEGORIES,
  INDIAN_STATES,
  LANGUAGE_OPTIONS,
  OFFICIAL_PORTALS_DIRECTORY,
  SCHEMES_IMAGE_URL,
  SPECIAL_CATEGORIES,
} from '../data/demoData';
import { fetchSchemeRecommendations } from '../services/api';
import { ReadAloudButton, VoiceInputButton } from './VoiceControls';
import { SimpleTextRenderer } from './SimpleTextRenderer';

interface SchemesViewProps {
  language: LanguageCode;
  initialNeed?: string;
  onConsumeInitialQuery?: () => void;
}

const SAVED_KEY = 'schg_saved_schemes_v1';

export function SchemesView({
  language,
  initialNeed,
  onConsumeInitialQuery,
}: SchemesViewProps) {
  const [age, setAge] = useState<string>('68');
  const [state, setState] = useState<string>('Karnataka');
  const [incomeCategory, setIncomeCategory] = useState<string>(INCOME_CATEGORIES[0]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Rural / Village Resident']);
  const [customNeed, setCustomNeed] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SchemesResponse | null>(null);
  const [imgError, setImgError] = useState(false);

  const [savedSchemes, setSavedSchemes] = useState<SavedScheme[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedSchemes));
    } catch {
      // ignore
    }
  }, [savedSchemes]);

  useEffect(() => {
    if (initialNeed) {
      setCustomNeed(initialNeed);
      onConsumeInitialQuery?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNeed]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const applyDemoProfile = (profile: (typeof DEMO_SCHEME_PROFILES)[number]) => {
    setAge(String(profile.age));
    setState(profile.state);
    setIncomeCategory(profile.incomeCategory);
    setSelectedCategories(profile.categories);
    setCustomNeed(profile.customNeed);
    setError('');
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const numericAge = Number(age);
    if (!Number.isFinite(numericAge) || numericAge < 50 || numericAge > 120) {
      setError('Please enter a valid age between 50 and 120.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await fetchSchemeRecommendations({
        age: numericAge,
        state,
        incomeCategory,
        categories: selectedCategories,
        customNeed,
        language,
      });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not search government schemes right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const isSaved = (name: string) => savedSchemes.some((s) => s.name === name);

  const toggleSaveScheme = (scheme: SchemeItem) => {
    setSavedSchemes((prev) => {
      if (prev.some((s) => s.name === scheme.name)) {
        return prev.filter((s) => s.name !== scheme.name);
      }
      return [
        {
          ...scheme,
          savedAt: new Date().toLocaleDateString(),
          state: result?.profileSummary.state || state,
        },
        ...prev,
      ];
    });
  };

  const activeLangLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.nativeLabel || 'English';

  const summaryReadAloudText = result
    ? `${result.overview}\n\n${result.schemes
        .map((s) => `${s.name}. Benefit: ${s.keyBenefit}. Who may qualify: ${s.whoMayQualify}.`)
        .join('\n\n')}\n\n${result.verificationNotice}`
    : '';

  return (
    <div className="space-y-8 animate-soft-in">
      {/* Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-sm font-medium text-emerald-800">
            Live Search Grounded · {activeLangLabel}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            AI Government Scheme Recommendation
          </h1>
          <p className="text-base text-slate-600 mt-2 leading-relaxed max-w-2xl">
            Enter a few basic details below. Our AI searches for potentially relevant Indian Central
            and State senior citizen schemes and provides official government links for verification.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="text-sm text-slate-500 self-center mr-1">Demo profiles:</span>
            {DEMO_SCHEME_PROFILES.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => applyDemoProfile(profile)}
                className="text-sm font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg px-3.5 py-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                {profile.title}
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 relative min-h-[180px] bg-blue-50">
          {!imgError ? (
            <img
              src={SCHEMES_IMAGE_URL}
              alt="Reading glasses and neat blue folder on a bright wooden desk beside a green plant and teacup"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-center text-blue-800 font-semibold">
              Indian Senior Welfare Schemes
            </div>
          )}
        </div>
      </div>

      {/* Form + Sidebar Official Links */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="xl:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="scheme-age" className="block text-base font-semibold text-slate-900 mb-2">
                Age (in years)
              </label>
              <input
                id="scheme-age"
                type="number"
                min={50}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
                className="w-full min-h-[50px] px-4 py-2.5 text-base tabular-nums rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="scheme-state" className="block text-base font-semibold text-slate-900 mb-2">
                State / Union Territory
              </label>
              <select
                id="scheme-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full min-h-[50px] px-4 py-2.5 text-base rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-slate-900"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="scheme-income" className="block text-base font-semibold text-slate-900 mb-2">
              Income Category
            </label>
            <select
              id="scheme-income"
              value={incomeCategory}
              onChange={(e) => setIncomeCategory(e.target.value)}
              className="w-full min-h-[50px] px-4 py-2.5 text-base rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-slate-900"
            >
              {INCOME_CATEGORIES.map((inc) => (
                <option key={inc} value={inc}>
                  {inc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-base font-semibold text-slate-900 mb-2.5">
              Optional Situation Details (tap all that apply)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SPECIAL_CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="scheme-need" className="block text-base font-semibold text-slate-900 mb-2">
              What help are you looking for? (optional)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="scheme-need"
                type="text"
                value={customNeed}
                onChange={(e) => setCustomNeed(e.target.value)}
                placeholder="e.g., Monthly pension, free surgery cover, bus pass, savings interest…"
                className="flex-1 min-h-[50px] px-4 py-2.5 text-base rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-slate-900"
              />
              <VoiceInputButton
                language={language}
                label="Speak"
                onTranscript={(text) => setCustomNeed(text)}
                onError={(msg) => setError(msg)}
                className="min-h-[50px]"
              />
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
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2.5 w-full sm:w-auto min-h-[54px] px-8 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-base transition-colors cursor-pointer disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span>Searching Official Schemes…</span>
              </>
            ) : (
              <>
                <Search className="w-5 h-5 shrink-0" />
                <span>Find Relevant Schemes</span>
              </>
            )}
          </button>
        </form>

        {/* Official Portals Directory & Saved */}
        <aside className="xl:col-span-4 space-y-6">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Official Government Portals
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Always double-check scheme rules and submit applications only on official{' '}
              <span className="font-mono-tabular font-semibold">.gov.in</span> or{' '}
              <span className="font-mono-tabular font-semibold">.nic.in</span> websites.
            </p>
            <ul className="divide-y divide-emerald-200/70 pt-1">
              {OFFICIAL_PORTALS_DIRECTORY.map((portal) => (
                <li key={portal.url} className="py-2.5 first:pt-1 last:pb-0">
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between w-full gap-2 text-sm font-semibold text-blue-800 hover:text-blue-950 transition-colors"
                  >
                    <span>{portal.name}</span>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {savedSchemes.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Saved Schemes ({savedSchemes.length})
                </h2>
              </div>
              <ul className="divide-y divide-slate-200">
                {savedSchemes.map((s) => (
                  <li key={s.name} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {s.state} · Saved {s.savedAt}
                      </p>
                      {s.officialUrl && (
                        <a
                          href={s.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline mt-1"
                        >
                          <span>Official link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSaveScheme(s)}
                      aria-label={`Remove ${s.name}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Results Section */}
      {result && (
        <section className="space-y-6 animate-soft-in">
          {/* Mandatory Eligibility Verification Notice */}
          <div className="flex items-start gap-3 p-5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950">
            <Info className="w-6 h-6 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-blue-950">
                  Important Verification Notice
                </h2>
                <ReadAloudButton
                  text={summaryReadAloudText}
                  language={result.language}
                  label="Read Results Aloud"
                  onError={(m) => setError(m)}
                />
              </div>
              <p className="text-base leading-relaxed">{result.verificationNotice}</p>
            </div>
          </div>

          {result.overview && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <p className="text-sm font-medium text-slate-500 mb-2">
                Profile matched: {result.profileSummary.age} yrs · {result.profileSummary.state} ·{' '}
                {result.profileSummary.incomeCategory}
              </p>
              <SimpleTextRenderer content={result.overview} className="text-base" />
            </div>
          )}

          {result.schemes.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {result.schemes.map((scheme, idx) => {
                const saved = isSaved(scheme.name);
                return (
                  <article
                    key={`${scheme.name}-${idx}`}
                    className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium text-emerald-800">
                            {scheme.authority} · {scheme.category}
                          </p>
                          <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                            {scheme.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSaveScheme(scheme)}
                          className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            saved
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {saved ? (
                            <>
                              <BookmarkCheck className="w-4 h-4" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-4 h-4" />
                              <span>Save</span>
                            </>
                          )}
                        </button>
                      </div>

                      <dl className="space-y-2.5 text-sm sm:text-base pt-2 border-t border-slate-100">
                        <div>
                          <dt className="font-semibold text-slate-900">Key Benefit</dt>
                          <dd className="text-slate-700 leading-relaxed">{scheme.keyBenefit}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-900">Who May Qualify</dt>
                          <dd className="text-slate-700 leading-relaxed">{scheme.whoMayQualify}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-900">Typical Documents</dt>
                          <dd className="text-slate-700 leading-relaxed">{scheme.documentsNeeded}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-slate-900">How to Verify / Apply</dt>
                          <dd className="text-slate-700 leading-relaxed">{scheme.howToApply}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3">
                      {scheme.officialUrl ? (
                        <a
                          href={scheme.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          <span>Verify on Official Source</span>
                          <ExternalLink className="w-4 h-4 shrink-0" />
                        </a>
                      ) : (
                        <a
                          href="https://www.myscheme.gov.in/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          <span>Check on myScheme.gov.in</span>
                          <ExternalLink className="w-4 h-4 shrink-0" />
                        </a>
                      )}
                      <ReadAloudButton
                        text={`${scheme.name}. ${scheme.keyBenefit}. Eligibility note: ${scheme.whoMayQualify}.`}
                        language={result.language}
                        label="Listen"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <SimpleTextRenderer content={result.rawMarkdown} className="text-base" />
            </div>
          )}

          {result.sources.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-display text-lg font-bold text-slate-900 mb-3">
                Sources Checked by Search
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {result.sources.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 text-sm font-medium text-blue-800 transition-colors"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
