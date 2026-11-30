import { AlertTriangle, Volume2 } from 'lucide-react';

interface AssistantBubbleProps {
  text: string;
  onReplay: () => void;
  replayLabel: string;
  error?: string | null;
}

export function AssistantBubble({ text, onReplay, replayLabel, error }: AssistantBubbleProps) {
  return (
    <div className="w-full">
      <div className="flex items-start gap-3 rounded-2xl rounded-tl-md border border-blue-100 bg-blue-50/70 p-4">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-800 text-white">
          <Volume2 className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base leading-relaxed text-slate-800 sm:text-lg">{text}</p>
          <button
            type="button"
            onClick={onReplay}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-blue-800 transition hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            <Volume2 className="h-4 w-4" />
            {replayLabel}
          </button>
        </div>
      </div>
      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
