import { useState } from 'react';
import { Send } from 'lucide-react';

interface TextAnswerInputProps {
  placeholder: string;
  label: string;
  sendLabel: string;
  onSubmit: (value: string) => void;
}

export function TextAnswerInput({ placeholder, label, sendLabel, onSubmit }: TextAnswerInputProps) {
  const [value, setValue] = useState('');

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
  };

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label className="sr-only" htmlFor="text-answer">{label}</label>
      <input
        id="text-answer"
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        className="min-w-0 flex-1 rounded-xl border border-blue-200 bg-white px-4 py-3 text-base text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Send className="h-4 w-4" />
        {sendLabel}
      </button>
    </form>
  );
}
