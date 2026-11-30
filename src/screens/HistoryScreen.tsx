import { useState } from 'react';
import { ArrowLeft, Download, Trash2, FileText } from 'lucide-react';
import { SummaryCard } from '../components/SummaryCard';
import { generateAgreementPdf } from '../pdf';
import type { Agreement } from '../types';
import type { Strings } from '../strings';

interface HistoryScreenProps {
  agreements: Agreement[];
  strings: Strings;
  onBack: () => void;
  onDelete: (id: string) => void;
}

function statusBadge(agreement: Agreement, strings: Strings) {
  const done = agreement.status === 'mutually_confirmed';
  const pending = agreement.status === 'awaiting_worker' || agreement.status === 'awaiting_employer';
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
      done ? 'bg-green-100 text-green-800' : pending ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
    }`}>
      {done ? strings.mutuallyConfirmed : pending ? strings.awaiting : strings.statusDraft}
    </span>
  );
}

export function HistoryScreen({ agreements, strings, onBack, onDelete }: HistoryScreenProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          aria-label={strings.back}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-extrabold text-slate-900">{strings.historyTitle}</h2>
      </div>

      {agreements.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-blue-200 bg-white/60 p-8 text-center">
          <FileText className="h-10 w-10 text-blue-300" />
          <p className="text-sm text-slate-500">{strings.historyEmpty}</p>
          <button
            type="button"
            onClick={onBack}
            className="mt-2 rounded-xl bg-blue-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-900"
          >
            {strings.newAgreement}
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {agreements.map((agreement) => {
            const open = openId === agreement.id;
            return (
              <li key={agreement.id} className="rounded-2xl border border-blue-100 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : agreement.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 rounded-2xl"
                  aria-expanded={open}
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{agreement.workerName} · {agreement.workType}</p>
                    <p className="truncate text-sm text-slate-500">
                      {agreement.id} · {new Date(agreement.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  {statusBadge(agreement, strings)}
                </button>

                {open && (
                  <div className="border-t border-blue-50 p-4">
                    <SummaryCard agreement={agreement} strings={strings} onEditField={() => undefined} showEditButtons={false} />
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => generateAgreementPdf(agreement)}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-900"
                      >
                        <Download className="h-4 w-4" />
                        {strings.downloadPdf}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(strings.confirmDelete)) onDelete(agreement.id);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        {strings.delete}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
