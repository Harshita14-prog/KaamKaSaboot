import { useState } from 'react';
import { Volume2, AlertTriangle, ArrowRight } from 'lucide-react';
import { SummaryCard } from '../components/SummaryCard';
import { FieldEditor } from '../components/FieldEditor';
import { speak } from '../speechOut';
import type { Agreement, FieldKey, LanguageCode } from '../types';
import type { Strings } from '../strings';

interface SummaryScreenProps {
  agreement: Agreement;
  strings: Strings;
  language: LanguageCode;
  onConfirm: () => void;
  onReadAloud: () => void;
}

export function SummaryScreen({ agreement, strings, language, onConfirm, onReadAloud }: SummaryScreenProps) {
  const [editingField, setEditingField] = useState<FieldKey | null>(null);
  const [patch, setPatch] = useState<Partial<Agreement>>({});

  const handleSave = (newPatch: Partial<Agreement>) => {
    setPatch((prev) => ({ ...prev, ...newPatch }));
    speak(strings.afterEdit, language);
  };

  const current: Agreement = { ...agreement, ...patch };
  const ready = Boolean(
    current.workerName && current.employerName && current.workType && current.startDate
      && current.durationDays && current.wageAmount !== null && current.paymentDate,
  );

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-6">
      <div className="text-center">
        <h2 className="text-2xl font-extrabold text-slate-900">{strings.summaryTitle}</h2>
        <p className="mt-1 text-sm text-slate-500">{strings.summaryHint}</p>
      </div>

      <button
        type="button"
        onClick={onReadAloud}
        className="mx-auto inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-800 transition hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
      >
        <Volume2 className="h-4 w-4" />
        {strings.readAloud}
      </button>

      <SummaryCard agreement={current} strings={strings} onEditField={setEditingField} showEditButtons />

      {!ready && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{strings.summaryHint}</span>
        </div>
      )}

      <button
        type="button"
        disabled={!ready}
        onClick={() => onConfirm()}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 px-6 py-4 text-lg font-extrabold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
      >
        {strings.workerConfirmTitle}
        <ArrowRight className="h-5 w-5" />
      </button>

      {editingField && (
        <FieldEditor
          field={editingField}
          agreement={current}
          strings={strings}
          onSave={handleSave}
          onClose={() => setEditingField(null)}
        />
      )}
    </div>
  );
}
