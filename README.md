# KaamKaSaboot

**Aapki mehnat ka, ab digital saboot.**

KaamKaSaboot is a voice-first work agreement assistant for informal workers and small employers in India. Speak about a work arrangement in Hindi, English, or Hinglish, and the app turns it into a clear agreement record that both parties review and confirm on one device. When both confirm, you get a unique agreement ID, a saved record, and a downloadable PDF.

The app runs entirely in the browser. It needs no API keys, no accounts, and no backend.

## Features

- **Voice-first guided conversation** — one question at a time (worker, employer, work, start date, days, wage, payment date, hours) using the browser Web Speech API, with spoken questions via speech synthesis.
- **Text fallback for every question** — type an answer if the mic is noisy, denied, or unsupported.
- **Smart answer parsing** — understands natural mixed-language answers like "Main Monday se five days painting ka kaam karunga" or "Daily seven hundred rupees milenge", and resolves dates like "kal", "somvar", or "5 December".
- **Clarifies instead of guessing** — important values (wages, dates, duration) are echoed back with an explicit confirm; unclear input re-asks the same question.
- **Editable agreement summary** — tap any field to correct it, then continue.
- **Two-party confirmation** — worker and employer each confirm explicitly; only then does the status become "Mutually Confirmed". Either side can request a correction, which reopens the flow.
- **Saved history** — every confirmed agreement is stored on the device (localStorage) and can be reopened, re-downloaded, or deleted.
- **PDF download** — a clean one-page agreement record generated with jsPDF.
- **Three language modes** — Hindi, English, and Hinglish across the whole interface.
- **Payment reminder date** — set a few days after the agreed payment date.

## Tech stack

- React + Vite + TypeScript
- Web Speech API (speech recognition + synthesis) — no cloud speech service
- localStorage for persistence
- jsPDF for PDF generation
- Tailwind CSS styling, lucide-react icons

## Run locally

```bash
npm install
npm run dev
```

Open the printed URL (the dev server defaults to port 5173). No `.env` file is needed.

### Production build

```bash
npm run build
npm run preview
```

## Run with Docker

```bash
docker compose up --build
```

Then open <http://localhost:3000>. The container builds the app and serves it with nginx on port 3000. To run on a different port, set `PORT` in a `.env` file (see `.env.example`) and adjust the compose port mapping.

## Browser support

Voice input uses the Web Speech API, which works best in Chrome, Edge, or another Chromium browser, and requires microphone permission. In browsers without support (for example Firefox), the app detects it, shows a clear message, and every question remains fully answerable by typing. Speech output uses the standard SpeechSynthesis API.

## Important note

KaamKaSaboot keeps records on this device only and is a demonstration prototype. Agreements it produces are simple digital records of a spoken arrangement — **they are not legally enforceable contracts**. The app states this in the interface and on every generated PDF.

## Project structure

```
src/
  App.tsx                 # stage machine: welcome -> conversation -> summary -> confirmation -> success/history
  conversation.ts         # question order and flow helpers
  parseAnswer.ts          # spoken-answer parser (numbers, Hindi/English dates, wages, hours)
  speechLang.ts           # language-code mapping for speech engines
  speechOut.ts            # speech synthesis helpers
  useSpeechRecognition.ts # mic hook with duplicate-result and error handling
  strings.ts              # all UI text in Hindi, English, Hinglish
  storage.ts              # localStorage persistence
  pdf.ts                  # jsPDF agreement export
  types.ts                # shared TypeScript types
  components/             # MicButton, AssistantBubble, SummaryCard, FieldEditor, TextAnswerInput
  screens/                # Welcome, Conversation, Summary, Confirmation, Success, History
```
