import { useEffect, useRef } from 'react';
import { MicButton } from '../components/MicButton';
import { AssistantBubble } from '../components/AssistantBubble';
import { TextAnswerInput } from '../components/TextAnswerInput';
import { RotateCcw, SkipForward } from 'lucide-react';
import type { MicState } from '../useSpeechRecognition';
import type { Strings } from '../strings';
import type { FieldKey } from '../types';

interface ConversationScreenProps {
  question: string;
  liveTranscript: string;
  interim: string;
  micState: MicState;
  micError: string | null;
  strings: Strings;
  currentField: FieldKey;
  optional: boolean;
  onMicStart: () => void;
  onMicStop: () => void;
  onTextSubmit: (value: string) => void;
  onRetry: () => void;
  onSkip: (() => void) | null;
  progressLabel: string;
}

export function ConversationScreen({
  question, liveTranscript, interim, micState, micError, strings, optional,
  onMicStart, onMicStop, onTextSubmit, onRetry, onSkip, progressLabel,
}: ConversationScreenProps) {
  const transcriptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    transcriptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [liveTranscript, interim]);

  const micNotUsable = micState === 'denied' || micState === 'unavailable';
  const listening = micState === 'listening' || micState === 'starting';
  const micStatusText = listening
    ? strings.listening
    : micNotUsable
      ? strings.micPermission
      : micState === 'error'
        ? strings.micNoise
        : strings.micIdle;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-6">
      <p className="text-center text-xs font-bold uppercase tracking-widest text-blue-800/60">{progressLabel}</p>

      <AssistantBubble text={question} onReplay={onRetry} replayLabel={strings.replay} error={micError} />

      {(liveTranscript || interim) && (
        <div
          ref={transcriptRef}
          className="self-end rounded-2xl rounded-tr-md border border-blue-200 bg-blue-800 px-4 py-3 text-white"
        >
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-blue-200">{strings.typing}</p>
          <p className="text-base leading-relaxed">{liveTranscript}{interim && <span className="text-blue-200"> {interim}</span>}</p>
        </div>
      )}

      <div className="my-2 flex justify-center">
        <MicButton micState={micState} onStart={onMicStart} onStop={onMicStop} />
      </div>

      <p className="text-center text-xs font-medium text-slate-400" aria-live="polite">{micStatusText}</p>

      <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
        <p className="mb-2 text-xs font-semibold text-blue-900/70">{strings.orType}</p>
        <TextAnswerInput
          placeholder={question}
          label={question}
          sendLabel={strings.send}
          onSubmit={onTextSubmit}
        />
        {optional && onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            <SkipForward className="h-4 w-4" />
            {strings.skip}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="mx-auto inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
      >
        <RotateCcw className="h-4 w-4" />
        {strings.retry}
      </button>
    </div>
  );
}
