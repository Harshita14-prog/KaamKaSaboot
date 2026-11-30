import { useState } from 'react';
import { CheckCircle2, CircleDashed, Volume2, User, Briefcase, AlertTriangle } from 'lucide-react';
import { SummaryCard } from '../components/SummaryCard';
import { FieldEditor } from '../components/FieldEditor';
import { speak } from '../speechOut';
import type { Agreement, FieldKey, LanguageCode, PartyRole } from '../types';
import type { Strings } from '../strings';

interface ConfirmationScreenProps {
  agreement: Agreement;
  strings: Strings;
  language: LanguageCode;
  onConfirm: (role: PartyRole) => void;
  onReject: (role: PartyRole, reason: string) => void;
  onEdit: (patch: Partial<Agreement>) => void;
}

export function ConfirmationScreen({
  agreement, strings, language, onConfirm, onReject, onEdit,
}: ConfirmationScreenProps) {
  const [editingField, setEditingField] = useState<FieldKey | null>(null);
  const [rejectRole, setRejectRole] = useState<PartyRole | null>(null);
  const [reason, setReason] = useState('');

  const summary = (role: PartyRole) => {
    const text = language === 'hi'
      ? `${agreement.workerName} ke liye ${agreement.workType} ka kaam, ${agreement.durationDays ?? '?'} din, ${agreement.wageType === 'daily' ? `roz ₹${agreement.wageAmount}` : `kul ₹${agreement.wageAmount}`}. Kya yeh sahi hai?`
      : language === 'hinglish'
        ? `${agreement.workerName} ke liye ${agreement.workType} ka kaam, ${agreement.durationDays ?? '?'} din, ${agreement.wageType === 'daily' ? `roz ₹${agreement.wageAmount}` : `kul ₹${agreement.wageAmount}`}. Kya yeh sahi hai?`
        : `Work for ${agreement.workerName}: ${agreement.workType}, ${agreement.durationDays ?? '?'} days, ${agreement.wageType === 'daily' ? `₹${agreement.wageAmount} per day` : `₹${agreement.wageAmount} total`}. Is this correct?`;
    speak(text, role === 'employer' && language === 'hi' ? 'hi' : language);
  };

  const PartyCard = ({ role }: { role: PartyRole }) => {
    const conf = role === 'worker' ? agreement.workerConfirmation : agreement.employerConfirmation;
    const done = conf.confirmed;
    return (
      <div className={`rounded-2xl border p-4 shadow-sm transition ${done ? 'border-green-300 bg-green-50/60' : 'border-blue-100 bg-white'}`}>
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${done ? 'bg-green-600 text-white' : 'bg-blue-100 text-blue-800'}`}>
            {role === 'worker' ? <User className="h-5 w-5" /> : <Briefcase className="h-5 w-5" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-slate-900">{role === 'worker' ? strings.workerConfirmTitle : strings.employerConfirmTitle}</p>
            <p className={`flex items-center gap-1 text-sm font-semibold ${done ? 'text-green-700' : 'text-slate-400'}`}>
              {done ? <CheckCircle2 className="h-4 w-4" /> : <CircleDashed className="h-4 w-4" />}
              {done ? strings.confirmed : strings.notConfirmed}
            </p>
          </div>
          {!done && (
            <button
              type="button"
              onClick={() => summary(role)}
              className="rounded-full p-2 text-blue-800 transition hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
              aria-label={strings.readAloud}
            >
              <Volume2 className="h-5 w-5" />
            </button>
          )}
        </div>

        {!done && (
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() => onConfirm(role)}
              className="w-full rounded-xl bg-blue-800 py-3 text-base font-bold text-white transition hover:bg-blue-900 active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300"
            >
              {role === 'worker' ? strings.confirmWorkerBtn : strings.confirmEmployerBtn}
            </button>
            <button
              type="button"
              onClick={() => { setRejectRole(role); setReason(''); }}
              className="w-full rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            >
              {strings.rejectBtn}
            </button>
          </div>
        )}

        {done && conf.confirmedAt && (
          <p className="mt-2 text-xs text-slate-500">
            {strings.confirmedOn} {new Date(conf.confirmedAt).toLocaleString('en-IN')}
          </p>
        )}
      </div>
    );
  };

  const bothDone = agreement.workerConfirmation.confirmed && agreement.employerConfirmation.confirmed;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-6">
      <div className="text-center">
        <h2 className="text-2xl font-extrabold text-slate-900">{strings.summaryTitle}</h2>
        <p className="mt-1 text-sm text-slate-500">{strings.summaryHint}</p>
      </div>

      <SummaryCard agreement={agreement} strings={strings} onEditField={setEditingField} showEditButtons={!bothDone} />

      {bothDone ? (
        <div className="flex items-center gap-2 rounded-2xl border border-green-300 bg-green-50 p-4 text-green-800" role="status">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span className="font-semibold">{strings.bothPartiesDone}</span>
        </div>
      ) : (
        <>
          <PartyCard role="worker" />
          <PartyCard role="employer" />
          <p className="text-center text-xs text-slate-400">
            {language === 'hi' ? 'दोनों पक्ष इसी डिवाइस से पुष्टि कर सकते हैं।' : language === 'hinglish' ? 'Dono parties isi device se confirm kar sakte hain.' : 'Both parties can confirm on this device.'}
          </p>
        </>
      )}

      {editingField && (
        <FieldEditor
          field={editingField}
          agreement={agreement}
          strings={strings}
          onSave={onEdit}
          onClose={() => setEditingField(null)}
        />
      )}

      {rejectRole && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
            <div className="mb-2 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <h3 className="text-lg font-bold text-slate-900">{strings.rejectTitle}</h3>
            </div>
            <p className="mb-3 text-sm text-slate-500">{strings.rejectHint}</p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              placeholder={strings.rejectHint}
            />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRejectRole(null)}
                className="rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                {strings.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onReject(rejectRole, reason);
                  setRejectRole(null);
                  setReason('');
                }}
                className="rounded-xl bg-blue-800 py-3 text-sm font-bold text-white transition hover:bg-blue-900"
              >
                {strings.submit}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
