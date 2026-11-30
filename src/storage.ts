import type { Agreement, AgreementStatus } from './types';

const STORAGE_KEY = 'kaamkasaboot:agreements:v1';

function safeParse(raw: string | null): Agreement[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Agreement => {
      const a = item as Partial<Agreement>;
      return typeof a?.id === 'string' && typeof a?.workerName === 'string';
    });
  } catch {
    return [];
  }
}

export function listAgreements(): Agreement[] {
  if (typeof localStorage === 'undefined') return [];
  return safeParse(localStorage.getItem(STORAGE_KEY)).sort((a, b) => {
    const ta = a.createdAt || '';
    const tb = b.createdAt || '';
    return tb.localeCompare(ta);
  });
}

export function getAgreement(id: string): Agreement | null {
  return listAgreements().find((a) => a.id === id) ?? null;
}

export function saveAgreement(agreement: Agreement): Agreement[] {
  const all = listAgreements();
  const index = all.findIndex((a) => a.id === agreement.id);
  const next = [...all];
  if (index >= 0) next[index] = agreement;
  else next.unshift(agreement);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return [...next].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export function deleteAgreement(id: string): Agreement[] {
  const next = listAgreements().filter((a) => a.id !== id);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function makeAgreementId(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `KKS-${y}${m}${d}-${rand}`;
}

export function agreementStatusLabel(status: AgreementStatus): string {
  switch (status) {
    case 'mutually_confirmed': return 'mutuallyConfirmed';
    case 'rejected': return 'statusRejected';
    case 'draft': return 'statusDraft';
    case 'awaiting_worker':
    case 'awaiting_employer':
    default: return 'awaiting';
  }
}
