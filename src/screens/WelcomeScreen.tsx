import { Handshake, Globe } from 'lucide-react';
import type { LanguageCode } from '../types';
import type { Strings } from '../strings';

interface WelcomeScreenProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onStart: () => void;
  strings: Strings;
  micSupported: boolean;
  historyCount: number;
  onViewHistory: () => void;
}

const LANGS: Array<{ code: LanguageCode; labelKey: 'langHi' | 'langEn' | 'langHinglish' }> = [
  { code: 'hi', labelKey: 'langHi' },
  { code: 'hinglish', labelKey: 'langHinglish' },
  { code: 'en', labelKey: 'langEn' },
];

export function WelcomeScreen({
  language, onLanguageChange, onStart, strings, micSupported, historyCount, onViewHistory,
}: WelcomeScreenProps) {
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-800 shadow-lg shadow-blue-200">
          <Handshake className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Kaam<span className="text-blue-800">Ka</span>Saboot
        </h1>
        <p className="mt-2 text-lg text-slate-600">{strings.appTagline}</p>

        <div className="mt-8 rounded-2xl border border-blue-100 bg-white p-5 text-left shadow-sm">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-900">
            <Globe className="h-4 w-4" />
            {strings.langLabel}
          </p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={strings.langLabel}>
            {LANGS.map(({ code, labelKey }) => (
              <button
                key={code}
                type="button"
                role="radio"
                aria-checked={language === code}
                onClick={() => onLanguageChange(code)}
                className={`rounded-xl border px-2 py-3 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  language === code
                    ? 'border-blue-800 bg-blue-800 text-white shadow'
                    : 'border-blue-200 bg-white text-blue-900 hover:bg-blue-50'
                }`}
              >
                {strings[labelKey]}
              </button>
            ))}
          </div>
        </div>

        {!micSupported && (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {strings.micNotSupported}
          </p>
        )}

        <button
          type="button"
          onClick={onStart}
          className="mt-6 w-full rounded-2xl bg-blue-800 px-6 py-5 text-xl font-extrabold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-900 hover:shadow-xl active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
        >
          {strings.startAgreement}
        </button>

        {historyCount > 0 && (
          <button
            type="button"
            onClick={onViewHistory}
            className="mt-4 w-full rounded-2xl border border-blue-200 bg-white px-6 py-4 text-base font-bold text-blue-800 transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            {strings.history} ({historyCount})
          </button>
        )}

        <p className="mt-6 text-sm leading-relaxed text-slate-500">{strings.welcomeHint}</p>
        <p className="mt-4 text-xs text-slate-400">
          KaamKaSaboot ek digital record banata hai. Yeh legal contract nahi hai.
        </p>
      </div>
    </div>
  );
}
