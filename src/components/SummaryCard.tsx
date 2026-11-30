import { Pencil } from 'lucide-react';
import type { Agreement, FieldKey } from '../types';
import { fmt, type Strings } from '../strings';

interface SummaryCardProps {
  agreement: Agreement;
  strings: Strings;
  onEditField: (field: FieldKey) => void;
  showEditButtons: boolean;
}

function displayDate(iso: string | null, fallback: string): string {
  if (!iso) return fallback;
  if (iso === 'AFTER_WORK_ENDS') return fallback;
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function buildSummaryRowValue(agreement: Agreement, field: FieldKey, strings: Strings): string {
  switch (field) {
    case 'workerName': return agreement.workerName || strings.notSet;
    case 'employerName': return agreement.employerName || strings.notSet;
    case 'workType': return agreement.workType || strings.notSet;
    case 'startDate': return displayDate(agreement.startDate, strings.notSet);
    case 'durationDays': return agreement.durationDays !== null ? fmt(strings.days, agreement.durationDays) : strings.notSet;
    case 'wage':
      if (agreement.wageAmount === null) return strings.notSet;
      return agreement.wageType === 'daily'
        ? fmt(strings.dailyWage, agreement.wageAmount)
        : fmt(strings.totalWage, agreement.wageAmount);
    case 'paymentDate':
      return agreement.paymentDate === 'AFTER_WORK_ENDS'
        ? 'AFTER_WORK_ENDS'
        : displayDate(agreement.paymentDate, strings.notSet);
    case 'workingHours': return agreement.workingHours || strings.notSet;
    default: return strings.notSet;
  }
}

export function fieldLabel(field: FieldKey, strings: Strings): string {
  switch (field) {
    case 'workerName': return strings.fieldWorkerName;
    case 'employerName': return strings.fieldEmployerName;
    case 'workType': return strings.fieldWorkType;
    case 'startDate': return strings.fieldStartDate;
    case 'durationDays': return strings.fieldDurationDays;
    case 'wage': return strings.fieldWage;
    case 'paymentDate': return strings.fieldPaymentDate;
    case 'workingHours': return strings.fieldWorkingHours;
    default: return '';
  }
}

const ALL_FIELDS: FieldKey[] = [
  'workerName', 'employerName', 'workType', 'startDate',
  'durationDays', 'wage', 'paymentDate', 'workingHours',
];

export function SummaryCard({ agreement, strings, onEditField, showEditButtons }: SummaryCardProps) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-white shadow-sm">
      <ul className="divide-y divide-blue-50">
        {ALL_FIELDS.map((field) => (
          <li key={field} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-800/70">{fieldLabel(field, strings)}</p>
              <p className="truncate text-base font-medium text-slate-900 sm:text-lg">
                {field === 'paymentDate' && agreement.paymentDate === 'AFTER_WORK_ENDS'
                  ? strings.notSet
                  : buildSummaryRowValue(agreement, field, strings)}
              </p>
            </div>
            {showEditButtons && (
              <button
                type="button"
                onClick={() => onEditField(field)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-sm font-semibold text-blue-800 transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                aria-label={`${strings.editField} ${fieldLabel(field, strings)}`}
              >
                <Pencil className="h-4 w-4" />
                <span className="hidden sm:inline">{strings.editField}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
