import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Agreement, FieldKey } from '../types';
import type { Strings } from '../strings';
import { resolveDate, extractNumber } from '../parseAnswer';

interface FieldEditorProps {
  field: FieldKey;
  agreement: Agreement;
  strings: Strings;
  onSave: (patch: Partial<Agreement>) => void;
  onClose: () => void;
}

const TEXT_FIELDS: FieldKey[] = ['workerName', 'employerName', 'workType', 'workingHours'];

export function FieldEditor({ field, agreement, strings, onSave, onClose }: FieldEditorProps) {
  const currentValue =
    field === 'workerName' ? agreement.workerName
    : field === 'employerName' ? agreement.employerName
    : field === 'workType' ? agreement.workType
    : field === 'workingHours' ? (agreement.workingHours ?? '')
    : field === 'startDate' ? (agreement.startDate ?? '')
    : field === 'durationDays' ? (agreement.durationDays?.toString() ?? '')
    : field === 'paymentDate' ? (agreement.paymentDate ?? '')
    : (agreement.wageAmount?.toString() ?? '');

  const [value, setValue] = useState(currentValue);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const save = () => {
    const trimmed = value.trim();
    if (TEXT_FIELDS.includes(field)) {
      onSave({ [field]: trimmed } as Partial<Agreement>);
      onClose();
      return;
    }
    if (field === 'startDate' || field === 'paymentDate') {
      if (field === 'paymentDate' && /after|kaam khatam/i.test(trimmed)) {
        onSave({ paymentDate: 'AFTER_WORK_ENDS' });
        onClose();
        return;
      }
      const resolved = resolveDate(trimmed);
      if (resolved.iso) onSave({ [field]: resolved.iso } as Partial<Agreement>);
      onClose();
      return;
    }
    const num = extractNumber(trimmed);
    if (num !== null && num > 0) {
      if (field === 'durationDays') onSave({ durationDays: num });
      else if (field === 'wage') {
        const isDaily = /per day|roz|daily/i.test(trimmed) || agreement.wageType === 'daily';
        onSave({ wageAmount: num, wageType: isDaily ? 'daily' : agreement.wageType });
      }
    }
    onClose();
  };

  const title: string = {
    workerName: strings.fieldWorkerName,
    employerName: strings.fieldEmployerName,
    workType: strings.fieldWorkType,
    startDate: strings.fieldStartDate,
    durationDays: strings.fieldDurationDays,
    wage: strings.fieldWage,
    paymentDate: strings.fieldPaymentDate,
    workingHours: strings.fieldWorkingHours,
  }[field];

  const hint: string = {
    workerName: strings.nameHint,
    employerName: strings.nameHint,
    workType: strings.workHint,
    startDate: strings.dateHint,
    durationDays: strings.durationHint,
    wage: strings.wageHint,
    paymentDate: strings.dateHint,
    workingHours: strings.hoursHint,
  }[field];

  const inputType = field === 'startDate' || field === 'paymentDate' ? 'text' : 'text';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            aria-label={strings.cancel}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-3 text-sm text-slate-500">{hint}</p>
        <input
          type={inputType}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') save(); }}
          autoFocus
          className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-lg text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        <button
          type="button"
          onClick={save}
          className="mt-4 w-full rounded-xl bg-blue-800 py-3 text-base font-bold text-white transition hover:bg-blue-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
        >
          {strings.saveField}
        </button>
      </div>
    </div>
  );
}
