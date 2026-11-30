export type LanguageCode = 'hi' | 'en' | 'hinglish';

export type AgreementStatus =
  | 'draft'
  | 'awaiting_worker'
  | 'awaiting_employer'
  | 'mutually_confirmed'
  | 'rejected';

export type PartyRole = 'worker' | 'employer';

export interface PartyConfirmation {
  confirmed: boolean;
  confirmedAt: string | null;
}

export interface Agreement {
  id: string;
  language: LanguageCode;
  workerName: string;
  employerName: string;
  workType: string;
  startDate: string;
  durationDays: number | null;
  wageAmount: number | null;
  wageType: 'daily' | 'total' | null;
  paymentDate: string;
  workingHours: string | null;
  status: AgreementStatus;
  workerConfirmation: PartyConfirmation;
  employerConfirmation: PartyConfirmation;
  paymentReminderDate: string | null;
  createdAt: string;
  confirmedAt: string | null;
}

export type FieldKey =
  | 'workerName'
  | 'employerName'
  | 'workType'
  | 'startDate'
  | 'durationDays'
  | 'wage'
  | 'paymentDate'
  | 'workingHours';

export interface ParsedAnswer {
  values: Partial<Record<FieldKey, string | number>> & {
    wageType?: 'daily' | 'total' | null;
  };
  clarification: ParsedAnswerClarification | null;
}

export type ParsedAnswerClarification =
  | { kind: 'ambiguousWage'; daily: number; total: number }
  | { kind: 'unrecognizedDate'; raw: string }
  | { kind: 'unrecognizedDuration'; raw: string }
  | { kind: 'unclearWage'; raw: string }
  | { kind: 'unclearHours'; raw: string }
  | { kind: 'empty' };

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      length: number;
      [index: number]: { transcript: string };
    };
  };
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}
