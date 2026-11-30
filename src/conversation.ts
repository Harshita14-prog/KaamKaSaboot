import type { Agreement, FieldKey, ParsedAnswer, ParsedAnswerClarification } from './types';
import { fmt, type Strings } from './strings';
import { resolveDate } from './parseAnswer';

export const FIELD_ORDER: FieldKey[] = [
  'workerName',
  'employerName',
  'workType',
  'startDate',
  'durationDays',
  'wage',
  'paymentDate',
  'workingHours',
];

const OPTIONAL_FIELDS: FieldKey[] = ['workingHours'];

export function isOptionalField(field: FieldKey): boolean {
  return OPTIONAL_FIELDS.includes(field);
}

export function questionText(field: FieldKey, strings: Strings): string {
  switch (field) {
    case 'workerName': return strings.q_workerName;
    case 'employerName': return strings.q_employerName;
    case 'workType': return strings.q_workType;
    case 'startDate': return strings.q_startDate;
    case 'durationDays': return strings.q_durationDays;
    case 'wage': return strings.q_wage;
    case 'paymentDate': return strings.q_paymentDate;
    case 'workingHours': return strings.q_workingHours;
    default: return '';
  }
}

export function clarificationText(
  clarification: ParsedAnswerClarification,
  strings: Strings,
): string | null {
  switch (clarification.kind) {
    case 'empty':
      return strings.micNoise;
    case 'ambiguousWage':
      return strings.wageHint;
    case 'unrecognizedDate':
    case 'unrecognizedDuration':
    case 'unclearWage':
    case 'unclearHours':
    default:
      return strings.micNoise;
  }
}

export function echoText(field: FieldKey, agreement: Agreement, strings: Strings): string {
  switch (field) {
    case 'workerName':
      return `${agreement.workerName}. ${strings.confirmQuestion}`;
    case 'employerName':
      return `${agreement.employerName}. ${strings.confirmQuestion}`;
    case 'workType':
      return `${agreement.workType}. ${strings.confirmQuestion}`;
    case 'startDate': {
      const d = resolveDate(agreement.startDate ?? '');
      return `${d.display}. ${strings.confirmQuestion}`;
    }
    case 'durationDays':
      return `${agreement.durationDays !== null ? fmt(strings.days, agreement.durationDays) : ''}. ${strings.confirmQuestion}`;
    case 'wage':
      return `${agreement.wageAmount !== null ? (agreement.wageType === 'daily' ? fmt(strings.dailyWage, agreement.wageAmount) : fmt(strings.totalWage, agreement.wageAmount)) : ''}. ${strings.confirmQuestion}`;
    case 'paymentDate':
      return `${agreement.paymentDate === 'AFTER_WORK_ENDS' ? strings.notSet : agreement.paymentDate}. ${strings.confirmQuestion}`;
    case 'workingHours':
      return `${agreement.workingHours || strings.notSet}. ${strings.confirmQuestion}`;
    default:
      return strings.confirmQuestion;
  }
}

export function nextField(after: FieldKey): FieldKey | null {
  const index = FIELD_ORDER.indexOf(after);
  if (index < 0 || index + 1 >= FIELD_ORDER.length) return null;
  return FIELD_ORDER[index + 1];
}

export function progressLabel(field: FieldKey): string {
  const index = FIELD_ORDER.indexOf(field);
  return `${index + 1} / ${FIELD_ORDER.length}`;
}

export function applyAnswerToAgreement(
  field: FieldKey,
  values: ParsedAnswer['values'],
  agreement: Agreement,
): Agreement {
  const next: Agreement = { ...agreement, wageAmount: null, wageType: null };
  const assign = <K extends keyof Agreement>(key: K, value: Agreement[K]) => {
    next[key] = value;
  };
  switch (field) {
    case 'workerName':
      if (typeof values.workerName === 'string') assign('workerName', values.workerName);
      break;
    case 'employerName':
      if (typeof values.employerName === 'string') assign('employerName', values.employerName);
      break;
    case 'workType':
      if (typeof values.workType === 'string') assign('workType', values.workType);
      break;
    case 'startDate':
      if (typeof values.startDate === 'string') assign('startDate', values.startDate);
      break;
    case 'durationDays':
      if (typeof values.durationDays === 'number') assign('durationDays', values.durationDays);
      break;
    case 'wage':
      if (typeof values.wage === 'number') {
        assign('wageAmount', values.wage);
        assign('wageType', values.wageType === 'total' ? 'total' : values.wageType === 'daily' ? 'daily' : null);
      }
      break;
    case 'paymentDate':
      if (typeof values.paymentDate === 'string') assign('paymentDate', values.paymentDate);
      break;
    case 'workingHours':
      if (typeof values.workingHours === 'string') assign('workingHours', values.workingHours);
      break;
  }
  return next;
}
