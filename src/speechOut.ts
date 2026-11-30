import { synthesisLang } from './speechLang';
import type { LanguageCode } from './types';

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickVoice(language: LanguageCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const wanted = synthesisLang(language);
  const match = voices.find((v) => v.lang === wanted);
  if (match) return match;
  const fallback = voices.find((v) => v.lang.startsWith(wanted.split('-')[0]));
  return fallback ?? null;
}

export function primeVoices(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null;
  };
}

export function speak(text: string, language: LanguageCode, rate = 0.95): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = synthesisLang(language);
  utterance.rate = rate;
  utterance.pitch = 1;
  if (!cachedVoice || cachedVoice.lang !== utterance.lang) {
    cachedVoice = pickVoice(language);
  }
  if (cachedVoice) utterance.voice = cachedVoice;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}
