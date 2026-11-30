import { Mic, MicOff, Square } from 'lucide-react';
import type { MicState } from '../useSpeechRecognition';

interface MicButtonProps {
  micState: MicState;
  onStart: () => void;
  onStop: () => void;
}

const stateText: Record<MicState, string> = {
  idle: '',
  starting: '',
  listening: 'listening',
  error: '',
  denied: '',
  unavailable: '',
};

export function MicButton({ micState, onStart, onStop }: MicButtonProps) {
  const listening = micState === 'listening' || micState === 'starting';
  const label = micState === 'listening' || micState === 'starting'
    ? 'stop'
    : 'speak';

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={listening ? onStop : onStart}
        aria-label={label}
        className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 ${
          listening
            ? 'bg-red-600 scale-105 shadow-red-200'
            : 'bg-blue-800 hover:bg-blue-900 hover:scale-105 active:scale-95 shadow-blue-200'
        }`}
      >
        {listening && (
          <span className="absolute inset-0 animate-ping rounded-full bg-red-500/30" aria-hidden="true" />
        )}
        {listening ? <Square className="h-9 w-9" /> : <Mic className="h-11 w-11" />}
      </button>
      <p className="text-sm font-medium text-blue-900/80 flex items-center gap-1.5" aria-live="polite">
        {micState === 'denied' || micState === 'unavailable' ? (
          <><MicOff className="h-4 w-4 text-red-600" /> mic denied</>
        ) : listening ? (
          stateText[micState]
        ) : (
          stateText[micState] || 'micIdle'
        )}
      </p>
    </div>
  );
}
