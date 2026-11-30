import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { History, Handshake } from 'lucide-react';
import type { Agreement, FieldKey, LanguageCode, PartyRole } from './types';
import { getStrings } from './strings';
import { useSpeechRecognition } from './useSpeechRecognition';
import { speak, stopSpeaking, primeVoices, speechSupported } from './speechOut';
import { parseAnswer } from './parseAnswer';
import {
  questionText, nextField, isOptionalField, progressLabel,
  applyAnswerToAgreement, FIELD_ORDER,
} from './conversation';
import { listAgreements, saveAgreement, deleteAgreement, makeAgreementId } from './storage';
import { generateAgreementPdf } from './pdf';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { ConversationScreen } from './screens/ConversationScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { ConfirmationScreen } from './screens/ConfirmationScreen';
import { SuccessScreen } from './screens/SuccessScreen';
import { HistoryScreen } from './screens/HistoryScreen';

type Stage = 'welcome' | 'conversation' | 'summary' | 'confirmation' | 'success' | 'history';

function makeDraft(language: LanguageCode): Agreement {
  return {
    id: '',
    language,
    workerName: '',
    employerName: '',
    workType: '',
    startDate: '',
    durationDays: null,
    wageAmount: null,
    wageType: null,
    paymentDate: '',
    workingHours: null,
    status: 'draft',
    workerConfirmation: { confirmed: false, confirmedAt: null },
    employerConfirmation: { confirmed: false, confirmedAt: null },
    paymentReminderDate: null,
    createdAt: new Date().toISOString(),
    confirmedAt: null,
  };
}

function completionReminderDate(paymentDate: string): string | null {
  if (!paymentDate || paymentDate === 'AFTER_WORK_ENDS') return null;
  const d = new Date(`${paymentDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  d.setDate(d.getDate() + 3);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function App() {
  const [stage, setStage] = useState<Stage>('welcome');
  const [language, setLanguage] = useState<LanguageCode>('hinglish');
  const [agreement, setAgreement] = useState<Agreement>(() => makeDraft('hinglish'));
  const [savedAgreements, setSavedAgreements] = useState<Agreement[]>([]);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [spokenText, setSpokenText] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [clarifyNote, setClarifyNote] = useState<string | null>(null);
  const askedOnceRef = useRef(false);

  const strings = getStrings(language);

  useEffect(() => {
    setSavedAgreements(listAgreements());
    primeVoices();
  }, []);

  const currentField = useRef<FieldKey>('workerName');
  const [fieldForRender, setFieldForRender] = useState<FieldKey>('workerName');

  const askQuestion = useCallback((field: FieldKey, stringsLocal = strings) => {
    const q = questionText(field, stringsLocal);
    setSpokenText(q);
    setClarifyNote(null);
    setLiveTranscript('');
    if (!askedOnceRef.current || speechSupported()) {
      speak(q, language);
    }
    askedOnceRef.current = true;
    setFieldForRender(field);
  }, [language, strings]);

  const finishConversation = useCallback((finalAgreement: Agreement) => {
    setAgreement(finalAgreement);
    setStage('summary');
    setSpokenText(strings.allDone);
    speak(strings.allDone, language);
  }, [language, strings]);

  const handleAnswer = useCallback((rawText: string) => {
    stopSpeaking();
    setLiveTranscript(rawText);
    const field = currentField.current;
    const { values, clarification } = parseAnswer(field, rawText);

    if (clarification && clarification.kind !== 'empty') {
      if (clarification.kind === 'ambiguousWage') {
        const note = strings.clarifyWage
          ?.replace('{daily}', String(clarification.daily))
          ?? `Daily ${clarification.daily} ya total?`;
        setClarifyNote(note);
        setSpokenText(note);
        speak(note, language);
      } else {
        setClarifyNote(strings.micNoise);
        setSpokenText(questionText(field, strings));
        speak(strings.micNoise, language);
      }
      return;
    }

    const updated = applyAnswerToAgreement(field, values, agreement);

    const next = nextField(field);
    if (next) {
      currentField.current = next;
      setAgreement(updated);
      askQuestion(next);
    } else {
      finishConversation(updated);
    }
  }, [agreement, askQuestion, finishConversation, language, strings]);

  const handleSkip = useCallback(() => {
    stopSpeaking();
    const field = currentField.current;
    const next = nextField(field);
    if (next) {
      currentField.current = next;
      askQuestion(next);
    } else {
      finishConversation(agreement);
    }
  }, [agreement, askQuestion, finishConversation]);

  const { micState, interim, start, stop } = useSpeechRecognition({
    language,
    onFinalTranscript: handleAnswer,
  });

  useEffect(() => {
    if (micState === 'denied' || micState === 'unavailable') {
      setMicError(strings.micPermission);
    } else if (micState === 'error') {
      setMicError(strings.micNoise);
    } else {
      setMicError(null);
    }
  }, [micState, strings]);

  const startAgreement = () => {
    const draft = makeDraft(language);
    setAgreement(draft);
    currentField.current = FIELD_ORDER[0];
    setStage('conversation');
    askedOnceRef.current = false;
    askQuestion(FIELD_ORDER[0]);
  };

  const handleConfirmFromSummary = () => {
    stopSpeaking();
    setAgreement((prev) => ({
      ...prev,
      status: 'awaiting_worker',
    }));
    setStage('confirmation');
  };

  const handlePartyConfirm = (role: PartyRole) => {
    stopSpeaking();
    setAgreement((prev) => {
      const now = new Date().toISOString();
      const next: Agreement = {
        ...prev,
        [role === 'worker' ? 'workerConfirmation' : 'employerConfirmation']: {
          confirmed: true,
          confirmedAt: now,
        },
      };
      const workerDone = next.workerConfirmation.confirmed;
      const employerDone = next.employerConfirmation.confirmed;
      if (workerDone && employerDone) {
        next.status = 'mutually_confirmed';
        next.confirmedAt = now;
        next.id = prev.id || makeAgreementId();
        next.paymentReminderDate = completionReminderDate(next.paymentDate);
      } else {
        next.status = workerDone ? 'awaiting_employer' : 'awaiting_worker';
      }
      const withCreated = { ...next, createdAt: prev.createdAt || now };
      const saved = saveAgreement(withCreated);
      setSavedAgreements([...saved]);
      setAgreement(withCreated);
      if (withCreated.status === 'mutually_confirmed') {
        setStage('success');
        speak(strings.bothConfirmed, language);
      }
      return withCreated;
    });
  };

  const handlePartyReject = (role: PartyRole, reason: string) => {
    stopSpeaking();
    setAgreement((prev) => ({
      ...prev,
      status: 'rejected',
      [role === 'worker' ? 'workerConfirmation' : 'employerConfirmation']: {
        confirmed: false, confirmedAt: null,
      },
    }));
    if (reason.trim()) {
      currentField.current = 'workType';
      setStage('conversation');
      askQuestion('workType');
    }
  };

  const handleNewAgreement = () => {
    stopSpeaking();
    setStage('welcome');
  };

  const handleDownloadPdf = () => generateAgreementPdf(agreement);

  const handleDelete = (id: string) => {
    const next = deleteAgreement(id);
    setSavedAgreements([...next]);
  };

  const micSupported = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const w = window as unknown as Record<string, unknown>;
    return Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition);
  }, []);

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-blue-50 via-white to-white text-slate-900 antialiased">
      <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-4">
          <button
            type="button"
            onClick={() => { stopSpeaking(); setStage('welcome'); }}
            className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-800 text-white">
              <Handshake className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Kaam<span className="text-blue-800">Ka</span>Saboot
            </span>
          </button>
          {stage !== 'welcome' && stage !== 'history' && (
            <button
              type="button"
              onClick={() => { stopSpeaking(); setStage('history'); }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              <History className="h-4 w-4" />
              {strings.history}
            </button>
          )}
        </div>
      </header>

      <main className="pb-12">
        {stage === 'welcome' && (
          <WelcomeScreen
            language={language}
            onLanguageChange={(lang) => { setLanguage(lang); setAgreement(makeDraft(lang)); }}
            onStart={startAgreement}
            strings={strings}
            micSupported={micSupported}
            historyCount={savedAgreements.length}
            onViewHistory={() => setStage('history')}
          />
        )}

        {stage === 'conversation' && (
          <ConversationScreen
            question={spokenText || questionText(fieldForRender, strings)}
            liveTranscript={liveTranscript}
            interim={interim}
            micState={micState}
            micError={micError || clarifyNote}
            strings={strings}
            currentField={fieldForRender}
            optional={isOptionalField(fieldForRender)}
            onMicStart={() => { stopSpeaking(); start(); }}
            onMicStop={stop}
            onTextSubmit={handleAnswer}
            onRetry={() => { stopSpeaking(); askQuestion(currentField.current); }}
            onSkip={isOptionalField(fieldForRender)
              ? handleSkip
              : null}
            progressLabel={progressLabel(fieldForRender)}
          />
        )}

        {stage === 'summary' && (
          <SummaryScreen
            agreement={agreement}
            strings={strings}
            language={language}
            onConfirm={handleConfirmFromSummary}
            onReadAloud={() => speak(spokenText || strings.allDone, language)}
          />
        )}

        {stage === 'confirmation' && (
          <ConfirmationScreen
            agreement={agreement}
            strings={strings}
            language={language}
            onConfirm={handlePartyConfirm}
            onReject={handlePartyReject}
            onEdit={(patch) => setAgreement((prev) => ({ ...prev, ...patch }))}
          />
        )}

        {stage === 'success' && (
          <SuccessScreen
            agreement={agreement}
            strings={strings}
            onDownloadPdf={handleDownloadPdf}
            onNewAgreement={handleNewAgreement}
            onViewHistory={() => setStage('history')}
          />
        )}

        {stage === 'history' && (
          <HistoryScreen
            agreements={savedAgreements}
            strings={strings}
            onBack={() => setStage('welcome')}
            onDelete={handleDelete}
          />
        )}
      </main>
    </div>
  );
}
