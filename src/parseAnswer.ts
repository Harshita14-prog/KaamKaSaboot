import type { FieldKey, ParsedAnswer } from './types';

const THOUSAND_WORDS = new Set(['hazaar', 'hazar', 'thousand']);

const DIRECT_NUMBERS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40,
  fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhah: 6, che: 6,
  saat: 7, aath: 8, nau: 9, das: 10, dus: 10, bees: 20, tees: 30, chalis: 40,
  pachas: 50,
};

const WEEKDAYS: Record<string, number> = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
  somvar: 1, mangalvar: 2, budh: 3, budhwar: 3, guruwar: 4, guru: 4,
  shukrawar: 5, shukravar: 5, shaniwar: 6, shanivar: 6, ravivar: 0,
  som: 1, mangal: 2, shukra: 5, shani: 6, ravi: 0,
};

const MONTHS: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6,
  august: 7, september: 8, october: 9, november: 10, december: 11,
  jan: 0, feb: 1, mar: 2, apr: 3, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8,
  oct: 9, nov: 10, dec: 11,
  janvari: 0, fervari: 1, aprail: 3, julai: 6,
  agast: 7, sitambar: 8, aktubar: 9, navambar: 10, disambar: 11,
};

const HINDI_MONTHS: Record<string, number> = {
  janvari: 0, phagun: 1, magh: 1, march: 2, chaitra: 2, aprail: 3, mais: 4,
  june: 5, julai: 6, agast: 7, ashwin: 8, sitambar: 8, aktubar: 9, kartik: 9,
  navambar: 10, disambar: 11, paus: 11,
};

const MONTH_NAMES = new Set([...Object.keys(MONTHS), ...Object.keys(HINDI_MONTHS)]);

function normalize(text: string): string {
  return text.toLowerCase().replace(/[।,.!?;:"']/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokens(text: string): string[] {
  return normalize(text).split(' ').filter(Boolean);
}

export function extractNumber(text: string): number | null {
  const t = normalize(text);
  const digit = t.match(/\d+(?:\.\d+)?/);
  if (digit) return Math.round(parseFloat(digit[0]));
  const tk = tokens(text);
  let total = 0;
  let current = 0;
  let found = false;
  for (const word of tk) {
    if (THOUSAND_WORDS.has(word)) {
      current = (current || 1) * 1000;
      total += current;
      current = 0;
      found = true;
    } else if (word === 'hundred' || word === 'sau') {
      current = (current || 1) * 100;
      found = true;
    } else if (DIRECT_NUMBERS[word] !== undefined) {
      current += DIRECT_NUMBERS[word];
      found = true;
    }
  }
  return found ? total + current : null;
}

export interface ResolvedDate {
  iso: string | null;
  display: string;
}

export function resolveDate(text: string, today = new Date()): ResolvedDate {
  const t = normalize(text);
  if (/\d{4}-\d{2}-\d{2}/.test(text)) return { iso: text.match(/\d{4}-\d{2}-\d{2}/)![0], display: text };
  if (/kal|tomorrow/.test(t)) {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    return { iso: isoOf(d), display: d.toLocaleDateString('en-IN') };
  }
  if (/aaj|today/.test(t)) {
    return { iso: isoOf(today), display: today.toLocaleDateString('en-IN') };
  }
  if (/parso/.test(t)) {
    const d = new Date(today);
    d.setDate(d.getDate() + 2);
    return { iso: isoOf(d), display: d.toLocaleDateString('en-IN') };
  }
  const weekdayMatch = tokens(text).find((w) => WEEKDAYS[w] !== undefined);
  if (weekdayMatch) {
    const target = WEEKDAYS[weekdayMatch];
    const d = new Date(today);
    let diff = (target - d.getDay() + 7) % 7;
    if (diff === 0) diff = 7;
    d.setDate(d.getDate() + diff);
    return { iso: isoOf(d), display: d.toLocaleDateString('en-IN') };
  }
  const tk = tokens(text);
  let day: number | null = null;
  let month: number | null = null;
  for (let i = 0; i < tk.length; i += 1) {
    const w = tk[i];
    if (MONTH_NAMES.has(w) && month === null) {
      month = MONTHS[w] ?? HINDI_MONTHS[w] ?? null;
      if (i > 0 && /^\d+$/.test(tk[i - 1])) day = parseInt(tk[i - 1], 10);
      else if (i > 0 && DIRECT_NUMBERS[tk[i - 1]] !== undefined) day = DIRECT_NUMBERS[tk[i - 1]];
      else if (i + 1 < tk.length && /^\d+$/.test(tk[i + 1])) day = parseInt(tk[i + 1], 10);
    }
  }
  if (day === null && month === null) {
    const dateNum = t.match(/\b(\d{1,2})\b/);
    if (dateNum) {
      const n = parseInt(dateNum[1], 10);
      if (n >= 1 && n <= 31) day = n;
    }
  }
  if (month === null && day !== null) {
    const d = new Date(today.getFullYear(), today.getMonth(), day);
    if (d < today) d.setFullYear(d.getFullYear() + 1);
    return { iso: isoOf(d), display: d.toLocaleDateString('en-IN') };
  }
  if (month !== null && day !== null && day >= 1 && day <= 31) {
    const d = new Date(today.getFullYear(), month, day);
    if (d < today) d.setFullYear(d.getFullYear() + 1);
    return { iso: isoOf(d), display: d.toLocaleDateString('en-IN') };
  }
  return { iso: null, display: text.trim() };
}

export function isoOf(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseWage(text: string): { daily: number | null; total: number | null; clear: boolean } {
  const t = normalize(text);
  const amount = extractNumber(t);
  const dailyCue = /per day|rozana|roz|daily|har roz|prati din|each day|day ka/.test(t);
  const totalCue = /total|kul|sab milakar|all together|one time|ek baar|ekमुश्त|ekmusht|lump ?sum|full payment|poora/.test(t);
  if (amount !== null && dailyCue && !totalCue) return { daily: amount, total: null, clear: true };
  if (amount !== null && totalCue) return { daily: null, total: amount, clear: true };
  if (amount !== null) {
    const dayWords = /(din|day|roz)/.test(t);
    if (dayWords) return { daily: amount, total: null, clear: true };
    return { daily: amount, total: null, clear: false };
  }
  return { daily: null, total: null, clear: false };
}

export function parseDuration(text: string): number | null {
  const t = normalize(text);
  if (/hafta|week|hafta/.test(t)) {
    const weeks = extractNumber(t);
    if (weeks !== null) return weeks * 6;
    return 6;
  }
  if (/mahina|month|mahine/.test(t)) {
    const months = extractNumber(t);
    if (months !== null) return months * 26;
    return 26;
  }
  return extractNumber(t);
}

export function parseHours(text: string): string | null {
  const t = normalize(text);
  if (!t) return null;
  return text.trim().slice(0, 120);
}

const FIELD_HINTS: Array<{ key: FieldKey; patterns: RegExp }> = [
  { key: 'workerName', patterns: /naam|name/i },
  { key: 'employerName', patterns: /malik|employer|theekedar|seth/i },
  { key: 'workType', patterns: /kaam|work|job/i },
  { key: 'startDate', patterns: /shuru|start|begin|kab se/i },
  { key: 'durationDays', patterns: /kitne din|how many days|duration|kitne dino/i },
  { key: 'wage', patterns: /wage|mazdoori|paise|rupees|rs\.?|kitna/i },
  { key: 'paymentDate', patterns: /payment|vetan|tankhah|kab milega|kab denge/i },
  { key: 'workingHours', patterns: /ghante|hours|time|kaam ka time/i },
];

export function guessField(text: string, currentField: FieldKey): FieldKey {
  const t = normalize(text);
  for (const hint of FIELD_HINTS) {
    if (hint.patterns.test(t) && hint.key !== currentField) {
      return hint.key;
    }
  }
  return currentField;
}

const WAGE_WORDS = /(wage|mazdoori|rupee|rupaye|paisa|paise|rs|salary|tankha|payment)/i;
const TIME_WORDS = /(baje|am|pm|subah|shaam|morning|evening|night|dopahar|hafte|week)/i;
const DATE_WORDS = /(tarike|tareekh|tarikh|date|kal|aaj|somvar|mangalvar|budh|guruwar|shukrawar|shaniwar|ravivar|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december|janvari|aprail|julai|agast|sitambar|aktubar|navambar|disambar)/i;

function looksLikeWage(text: string): boolean {
  return WAGE_WORDS.test(text) || /per day|rozana|roz|daily|total|kul/i.test(text);
}

function looksLikeTimeRange(text: string): boolean {
  return /\d\s*(?:am|pm|baje)/.test(normalize(text)) || /(se)\s*(?:\d|shaam|sham|evening)/i.test(text);
}

export function parseAnswer(
  field: FieldKey,
  rawText: string,
): ParsedAnswer {
  const text = rawText.trim();
  if (!text) return { values: {}, clarification: { kind: 'empty' } };

  switch (field) {
    case 'workerName':
    case 'employerName': {
      let name = text.replace(/^(mera naam|my name is|naam hai|naam|name is|name hai|main hoon|i am|mujhe|bolo)\s*/i, '');
      name = name.replace(/\b(hai|he|hi)\b\.*$/i, '').trim();
      name = name.replace(/\b(mera naam|my name|naam|name)\b/gi, '').trim();
      if (!name) return { values: {}, clarification: { kind: 'empty' } };
      const clean = name.split(/\s+/).slice(0, 4).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      return { values: { [field]: clean }, clarification: null };
    }
    case 'workType': {
      let work = text.replace(/^(kaam|work|job)\s*(hai|hoga|karna|karunga|karungi|karenge|will be|is)?\s*/i, '');
      work = work.replace(/\b(kaam|ka|ki|ke|karenge|karunga|karungi|hoga|hai|will do|doing)\b/gi, ' ');
      work = work.replace(/\s+/g, ' ').trim();
      if (!work) return { values: {}, clarification: { kind: 'empty' } };
      const nice = work.charAt(0).toUpperCase() + work.slice(1);
      return { values: { workType: nice.slice(0, 100) }, clarification: null };
    }
    case 'startDate': {
      if (looksLikeTimeRange(text)) {
        return { values: {}, clarification: { kind: 'unrecognizedDate', raw: text } };
      }
      const resolved = resolveDate(text);
      if (!resolved.iso) {
        return { values: {}, clarification: { kind: 'unrecognizedDate', raw: text } };
      }
      return { values: { startDate: resolved.iso }, clarification: null };
    }
    case 'durationDays': {
      const n = parseDuration(text);
      if (n === null || n <= 0) {
        return { values: {}, clarification: { kind: 'unrecognizedDuration', raw: text } };
      }
      return { values: { durationDays: n }, clarification: null };
    }
    case 'wage': {
      if (TIME_WORDS.test(text) && !looksLikeWage(text) && !/\d/.test(text)) {
        return { values: {}, clarification: { kind: 'unclearWage', raw: text } };
      }
      const result = parseWage(text);
      if (result.clear && result.daily !== null) {
        return { values: { wage: result.daily, wageType: 'daily' as const }, clarification: null };
      }
      if (result.clear && result.total !== null) {
        return { values: { wage: result.total, wageType: 'total' as const }, clarification: null };
      }
      if (!result.clear && result.daily !== null) {
        const daily = result.daily;
        const total = daily * 30;
        return {
          values: {},
          clarification: { kind: 'ambiguousWage', daily, total },
        };
      }
      return { values: {}, clarification: { kind: 'unclearWage', raw: text } };
    }
    case 'paymentDate': {
      if (/\d+\s*(?:din|days?)\s*(?:baad|after|later)/i.test(text)) {
        const n = extractNumber(text) ?? 0;
        const d = new Date();
        d.setDate(d.getDate() + n);
        return { values: { paymentDate: isoOf(d) }, clarification: null };
      }
      if (/(?:hafta|hafte|week|weeks)\s*(?:baad|after|later)/i.test(normalize(text)) || /baad\s*(?:hafta|hafte|week)/i.test(normalize(text))) {
        const weeks = extractNumber(text) ?? 1;
        const d = new Date();
        d.setDate(d.getDate() + weeks * 7);
        return { values: { paymentDate: isoOf(d) }, clarification: null };
      }
      if (/(?:mahina|mahine|month|months)\s*(?:baad|after|later)/i.test(normalize(text))) {
        const months = extractNumber(text) ?? 1;
        const d = new Date();
        d.setMonth(d.getMonth() + months);
        return { values: { paymentDate: isoOf(d) }, clarification: null };
      }
      if (/kaam (khatam|poora|complete|end)|work (ends|completes)|last day|aakhri din/i.test(text)) {
        return { values: { paymentDate: 'AFTER_WORK_ENDS' }, clarification: null };
      }
      if (looksLikeWage(text) && !DATE_WORDS.test(text)) {
        return { values: {}, clarification: { kind: 'unrecognizedDate', raw: text } };
      }
      const resolved = resolveDate(text);
      if (!resolved.iso) {
        return { values: {}, clarification: { kind: 'unrecognizedDate', raw: text } };
      }
      return { values: { paymentDate: resolved.iso }, clarification: null };
    }
    case 'workingHours': {
      if (/skip|nahi|nhi|no|pata nahi|dont know|nahi pata/i.test(normalize(text)) && text.length < 20) {
        return { values: { workingHours: '' }, clarification: null };
      }
      const h = parseHours(text);
      if (!h) return { values: { workingHours: '' }, clarification: null };
      if (looksLikeWage(text)) {
        return { values: {}, clarification: { kind: 'unclearHours', raw: text } };
      }
      return { values: { workingHours: h }, clarification: null };
    }
    default:
      return { values: {}, clarification: { kind: 'empty' } };
  }
}

