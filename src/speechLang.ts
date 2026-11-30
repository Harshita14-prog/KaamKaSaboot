import type { LanguageCode, SpeechRecognitionLike } from './types';

export function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  const ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
    | (new () => SpeechRecognitionLike)
    | undefined;
  return ctor ?? null;
}

export function recognitionLang(language: LanguageCode): string {
  if (language === 'hi') return 'hi-IN';
  return 'en-IN';
}

export function synthesisLang(language: LanguageCode): string {
  if (language === 'hi') return 'hi-IN';
  return 'en-IN';
}
