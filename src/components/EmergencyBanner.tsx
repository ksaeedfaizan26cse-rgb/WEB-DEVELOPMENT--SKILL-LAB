import React from 'react';
import { PhoneCall, AlertTriangle } from 'lucide-react';
import { EMERGENCY_HELPLINES } from '../data/demoData';

interface EmergencyBannerProps {
  reason?: string;
  compact?: boolean;
}

export function EmergencyBanner({ reason, compact = false }: EmergencyBannerProps) {
  return (
    <div
      role="alert"
      className={`bg-red-50 border border-red-200 rounded-2xl ${compact ? 'p-4' : 'p-6'} text-red-950`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-100 border border-red-200 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-red-700" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`font-bold text-red-900 ${compact ? 'text-base' : 'text-lg'}`}>
            Urgent Help &amp; Emergency Services (India)
          </h3>
          <p className="text-sm text-red-900/90 mt-1 leading-relaxed">
            {reason ||
              'If you or someone nearby is experiencing severe symptoms, sudden danger, or a medical emergency, please contact emergency services right away.'}
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {EMERGENCY_HELPLINES.map((line) => (
              <a
                key={line.number}
                href={`tel:${line.number}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-white border border-red-200 hover:bg-red-100/60 transition-colors min-h-[56px]"
              >
                <div className="w-9 h-9 rounded-lg bg-red-700 text-white flex items-center justify-center shrink-0">
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono-tabular text-lg font-bold text-red-900 leading-tight">
                    {line.number}
                  </div>
                  <div className="text-xs font-semibold text-slate-800 truncate">{line.name}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
