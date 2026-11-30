import { CheckCircle2, Download, Plus, History, Bell } from 'lucide-react';
import type { Agreement } from '../types';
import type { Strings } from '../strings';

interface SuccessScreenProps {
  agreement: Agreement;
  strings: Strings;
  onDownloadPdf: () => void;
  onNewAgreement: () => void;
  onViewHistory: () => void;
}

export function SuccessScreen({ agreement, strings, onDownloadPdf, onNewAgreement, onViewHistory }: SuccessScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-5 px-4 py-10 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
        <CheckCircle2 className="h-11 w-11 text-green-600" />
      </div>
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">{strings.successTitle}</h2>
        <p className="mt-1 text-sm text-slate-500">{strings.bothConfirmed}</p>
      </div>

      <div className="w-full rounded-2xl border border-green-200 bg-white p-5 text-left shadow-sm">
        <div className="mb-3 flex items-center justify-between border-b border-blue-50 pb-3">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-400">{strings.agreementId}</span>
          <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-sm font-bold text-blue-900">{agreement.id}</span>
        </div>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">{strings.worker}: {agreement.workerName}</dt>
            <dt className="text-slate-500">{strings.employer}: {agreement.employerName}</dt>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">{strings.workTypeLabel}</dt>
            <dd className="text-right font-semibold text-slate-900">{agreement.workType}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">{strings.confirmedOn}</dt>
            <dd className="text-right font-semibold text-slate-900">
              {agreement.confirmedAt ? new Date(agreement.confirmedAt).toLocaleString('en-IN') : '-'}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="flex items-center gap-1.5 text-slate-500"><Bell className="h-4 w-4" />{strings.reminderDate}</dt>
            <dd className="text-right font-semibold text-slate-900">
              {agreement.paymentReminderDate
                ? new Date(`${agreement.paymentReminderDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                : '-'}
            </dd>
          </div>
        </dl>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-blue-50 pt-4">
          <div className="rounded-xl bg-blue-50 p-3 text-left">
            <p className="text-xs font-bold uppercase text-blue-800/70">{strings.worker}</p>
            <p className="mt-1 flex items-center gap-1 text-sm font-bold text-green-700">
              <CheckCircle2 className="h-4 w-4" /> {strings.confirmed}
            </p>
          </div>
          <div className="rounded-xl bg-blue-50 p-3 text-left">
            <p className="text-xs font-bold uppercase text-blue-800/70">{strings.employer}</p>
            <p className="mt-1 flex items-center gap-1 text-sm font-bold text-green-700">
              <CheckCircle2 className="h-4 w-4" /> {strings.confirmed}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-400">{strings.savedMsg}</p>
      </div>

      <button
        type="button"
        onClick={onDownloadPdf}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-800 px-6 py-4 text-lg font-extrabold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-900 active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
      >
        <Download className="h-5 w-5" />
        {strings.downloadPdf}
      </button>

      <div className="grid w-full grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onNewAgreement}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-800 px-4 py-3.5 text-base font-bold text-white transition hover:bg-blue-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
        >
          <Plus className="h-5 w-5" />
          {strings.newAgreement}
        </button>
        <button
          type="button"
          onClick={onViewHistory}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-white px-4 py-3.5 text-base font-bold text-blue-800 transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
        >
          <History className="h-5 w-5" />
          {strings.history}
        </button>
      </div>
    </div>
  );
}
