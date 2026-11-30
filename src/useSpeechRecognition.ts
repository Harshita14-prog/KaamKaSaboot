import { useCallback, useEffect, useRef, useState } from 'react';
import { getSpeechRecognitionCtor, recognitionLang } from './speechLang';
import type {
  LanguageCode,
  SpeechRecognitionErrorEventLike,
  SpeechRecognitionLike,
} from './types';

export type MicState = 'idle' | 'starting' | 'listening' | 'error' | 'denied' | 'unavailable';

interface UseSpeechRecognitionArgs {
  language: LanguageCode;
  onFinalTranscript: (transcript: string) => void;
}

interface UseSpeechRecognitionResult {
  micState: MicState;
  interim: string;
  start: () => void;
  stop: () => void;
  resetError: () => void;
  supported: boolean;
}

export function useSpeechRecognition({
  language,
  onFinalTranscript,
}: UseSpeechRecognitionArgs): UseSpeechRecognitionResult {
  const [micState, setMicState] = useState<MicState>('idle');
  const [interim, setInterim] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalCallbackRef = useRef(onFinalTranscript);
  finalCallbackRef.current = onFinalTranscript;
  const handledRef = useRef(false);
  const lastFinalRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });

  const supported = getSpeechRecognitionCtor() !== null;

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setInterim('');
    setMicState('idle');
  }, []);

  const start = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicState('unavailable');
      return;
    }
    recognitionRef.current?.abort();
    handledRef.current = false;
    lastFinalRef.current = { text: '', at: 0 };
    const recognition = new Ctor();
    recognition.lang = recognitionLang(language);
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setMicState('listening');
    recognition.onresult = (event) => {
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? '';
        if (result.isFinal) {
          const trimmed = transcript.trim();
          const now = Date.now();
          const duplicate =
            handledRef.current ||
            (trimmed === lastFinalRef.current.text && now - lastFinalRef.current.at < 2000);
          if (trimmed && !duplicate) {
            handledRef.current = true;
            lastFinalRef.current = { text: trimmed, at: now };
            finalCallbackRef.current(trimmed);
          }
        } else {
          interimText += transcript;
        }
      }
      setInterim(interimText);
    };
    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicState('denied');
      } else if (event.error === 'no-speech' || event.error === 'audio-capture') {
        setMicState('error');
      } else {
        setMicState('error');
      }
      setInterim('');
    };
    recognition.onend = () => {
      setInterim('');
      setMicState((state) => (state === 'listening' ? 'idle' : state));
    };

    recognitionRef.current = recognition;
    setInterim('');
    setMicState('starting');
    try {
      recognition.start();
    } catch {
      setMicState('error');
    }
  }, [language]);

  const resetError = useCallback(() => setMicState('idle'), []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  return { micState, interim, start, stop, resetError, supported };
}
