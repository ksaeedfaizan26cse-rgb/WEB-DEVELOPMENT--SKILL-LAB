import React, { useEffect, useState } from 'react';
import {
  Brain,
  FileText,
  HeartPulse,
  Home,
  Landmark,
  Menu,
  MessageCircleHeart,
  PhoneCall,
  X,
} from 'lucide-react';
import {
  FeatureId,
  HandledRoutePayload,
  IntentHistoryItem,
  IntentResult,
  LanguageCode,
  TextScale,
} from './types';
import { LANGUAGE_OPTIONS, UI_COPY } from './data/demoData';
import { OverviewDashboard } from './components/OverviewDashboard';
import { AssistantView } from './components/AssistantView';
import { SchemesView } from './components/SchemesView';
import { SimplifierView } from './components/SimplifierView';
import { HealthView } from './components/HealthView';
import { IntentLabView } from './components/IntentLabView';

const LANG_KEY = 'schg_language_v1';
const SCALE_KEY = 'schg_text_scale_v1';
const INTENT_HISTORY_KEY = 'schg_intent_history_v1';

export default function App() {
  const [activeFeature, setActiveFeature] = useState<FeatureId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'kn' || saved === 'hi') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const [textScale, setTextScale] = useState<TextScale>(() => {
    try {
      const saved = localStorage.getItem(SCALE_KEY);
      if (saved === 'normal' || saved === 'large' || saved === 'xlarge') return saved;
    } catch {
      // ignore
    }
    return 'normal';
  });

  const [routedPayload, setRoutedPayload] = useState<HandledRoutePayload | null>(null);

  const [intentHistory, setIntentHistory] = useState<IntentHistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(INTENT_HISTORY_KEY);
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
      localStorage.setItem(LANG_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('text-scale-normal', 'text-scale-large', 'text-scale-xlarge');
    html.classList.add(`text-scale-${textScale}`);
    try {
      localStorage.setItem(SCALE_KEY, textScale);
    } catch {
      // ignore
    }
  }, [textScale]);

  useEffect(() => {
    try {
      localStorage.setItem(INTENT_HISTORY_KEY, JSON.stringify(intentHistory.slice(0, 20)));
    } catch {
      // ignore
    }
  }, [intentHistory]);

  const copy = UI_COPY[language];

  const navItems: Array<{
    id: FeatureId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: copy.navOverview, icon: Home },
    { id: 'assistant', label: copy.navAssistant, icon: MessageCircleHeart },
    { id: 'schemes', label: copy.navSchemes, icon: Landmark },
    { id: 'simplifier', label: copy.navSimplifier, icon: FileText },
    { id: 'health', label: copy.navHealth, icon: HeartPulse },
    { id: 'intent', label: copy.navIntent, icon: Brain },
  ];

  const handleNavigate = (feature: FeatureId, query?: string) => {
    if (query) {
      setRoutedPayload({ target: feature, query, autoSubmit: false });
    }
    setActiveFeature(feature);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRouteQuery = (payload: HandledRoutePayload) => {
    setRoutedPayload(payload);
    setActiveFeature(payload.target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleIntentLogged = (query: string, result: IntentResult) => {
    const item: IntentHistoryItem = {
      id: `int-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      query,
      result,
    };
    setIntentHistory((prev) => [item, ...prev].slice(0, 20));
  };

  const activeNavTitle =
    navItems.find((item) => item.id === activeFeature)?.label || copy.navOverview;

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-5">
      <div className="space-y-6">
        <div className="px-2 pt-1">
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="text-left cursor-pointer"
          >
            <span className="font-display text-xl font-extrabold tracking-tight text-blue-900 leading-tight block">
              Senior Citizen
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-emerald-700 leading-tight block">
              Helper Guide
            </span>
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeFeature === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 min-h-[50px] px-4 py-2.5 rounded-xl text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-700 hover:bg-blue-50 hover:text-blue-900'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Accessibility & Helpline Footer inside Sidebar */}
      <div className="space-y-4 pt-6 border-t border-slate-200">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">
            Text Size
          </p>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            {(
              [
                { id: 'normal', label: 'A' },
                { id: 'large', label: 'A+' },
                { id: 'xlarge', label: 'A++' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-label={`Set text size to ${opt.id}`}
                onClick={() => setTextScale(opt.id)}
                className={`min-h-[40px] rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                  textScale === opt.id
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <a
          href="tel:14567"
          className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors"
        >
          <PhoneCall className="w-5 h-5 text-emerald-800 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-mono-tabular text-base font-bold text-emerald-950 leading-tight">
              14567
            </div>
            <div className="text-xs text-emerald-900 font-medium truncate">
              Elderline India
            </div>
          </div>
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F8FB] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-Out Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[280px] bg-white border-r border-slate-200 transform transition-transform duration-200 lg:hidden overflow-y-auto ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex justify-end p-3 pb-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        {sidebarContent}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-800 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm sm:text-base font-medium text-slate-500 truncate whitespace-nowrap">
              <span className="hidden sm:inline">{copy.appName} / </span>
              <span className="font-semibold text-slate-900">{activeNavTitle}</span>
            </div>
          </div>

          {/* Language Switcher Control */}
          <div
            role="group"
            aria-label="Switch language"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`min-h-[38px] px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === opt.code
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.code === 'en' ? 'EN' : opt.nativeLabel}
              </button>
            ))}
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeFeature === 'overview' && (
            <OverviewDashboard
              language={language}
              onLanguageChange={setLanguage}
              onNavigate={handleNavigate}
              onRouteQuery={handleRouteQuery}
              onIntentLogged={handleIntentLogged}
            />
          )}

          {activeFeature === 'assistant' && (
            <AssistantView
              language={language}
              initialQuery={routedPayload?.target === 'assistant' ? routedPayload.query : undefined}
              autoSubmit={routedPayload?.target === 'assistant' ? routedPayload.autoSubmit : false}
              onConsumeInitialQuery={() => setRoutedPayload(null)}
              onNavigate={handleNavigate}
            />
          )}

          {activeFeature === 'schemes' && (
            <SchemesView
              language={language}
              initialNeed={routedPayload?.target === 'schemes' ? routedPayload.query : undefined}
              onConsumeInitialQuery={() => setRoutedPayload(null)}
            />
          )}

          {activeFeature === 'simplifier' && <SimplifierView language={language} />}

          {activeFeature === 'health' && (
            <HealthView
              language={language}
              initialQuery={routedPayload?.target === 'health' ? routedPayload.query : undefined}
              autoSubmit={routedPayload?.target === 'health' ? routedPayload.autoSubmit : false}
              onConsumeInitialQuery={() => setRoutedPayload(null)}
            />
          )}

          {activeFeature === 'intent' && (
            <IntentLabView
              language={language}
              history={intentHistory}
              onIntentLogged={handleIntentLogged}
              onClearHistory={() => setIntentHistory([])}
              onRouteQuery={handleRouteQuery}
            />
          )}
        </main>

        {/* Calm Accessible Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-5 mt-8">
          <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-slate-600">
            <span>Senior Citizen Helper Guide · AI &amp; ML Mini Project</span>
            <span>Verify government schemes on official portals · Emergency: 112 / 108</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
