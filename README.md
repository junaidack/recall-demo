# Recall CRM Demo

A demo CRM application that uses [Recall.ai](https://recall.ai) to automatically capture and analyze sales calls. Send a bot to any meeting, and when the call ends, the app generates AI-powered insights — summary, sentiment, action items, talk ratio, and deal stage signals — all populated directly into the deal record.

## Why This Use Case

Sales teams are one of Recall.ai's primary customer segments. Revenue teams use meeting bots to capture every sales conversation, then feed the transcript into AI to extract deal intelligence. This demo shows that full pipeline: **Recall handles the meeting infrastructure** (joining, recording, transcribing), and the **application layer adds business logic** on top (CRM data, GPT analysis, UI).

This is a pattern any Recall customer could extend — swap out the CRM for a coaching tool, an ATS, a customer success platform, or any product where meeting context creates value.

## How It Works

```
User clicks "Send Bot"
        │
        ▼
POST /api/bot ──► Recall.ai POST /api/v1/bot/
        │              (bot joins meeting, records, transcribes)
        │
        │         Recall fires webhook on status changes
        │              │
        ▼              ▼
Frontend polls    POST /api/webhook
/api/bot/status        │
        │              ├─ bot.in_call_recording → status: "in_progress"
        │              ├─ bot.done → fetch transcript → GPT analysis → update deal
        │              └─ bot.fatal → status: "failed"
        │
        ▼
Deal page shows meeting insights
```

1. From a deal page, the user pastes a meeting URL (Google Meet, Zoom, Teams)
2. The app creates a Recall bot via `POST /api/v1/bot/`, storing the `dealId` in the bot's metadata
3. The bot joins the call, records audio, and generates a transcript using Recall.ai's built-in transcription
4. When the call ends, Recall sends a `bot.done` webhook to the app
5. The webhook handler fetches the transcript from Recall, sends it to GPT-5-mini for analysis, and writes the structured insights back to the deal
6. The frontend polls for status updates and displays the results

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── bot/
│   │   │   ├── route.ts          # POST — create a Recall bot for a deal
│   │   │   └── status/
│   │   │       └── route.ts      # GET — poll bot status for frontend
│   │   └── webhook/
│   │       └── route.ts          # POST — receives Recall bot.status_change events
│   ├── deals/
│   │   ├── page.tsx              # Deals list with pipeline overview
│   │   └── [id]/
│   │       ├── page.tsx          # Deal detail (server component)
│   │       └── meeting-section.tsx  # Meeting UI with modal + polling (client component)
│   ├── dashboard/page.tsx
│   ├── contacts/page.tsx
│   ├── components/
│   │   └── sidebar.tsx           # App navigation (client component for active state)
│   └── layout.tsx
├── lib/
│   ├── store.ts                  # JSON file-backed deal store (reads/writes data/deals.json)
│   ├── recall.ts                 # Recall.ai API wrapper (create bot, fetch transcript)
│   └── analysis.ts              # GPT-5-mini transcript analysis
├── data/                         # Generated at runtime, gitignored
│   └── deals.json                # Persisted deal data
└── .env.example
```

## Getting Started

### Prerequisites

- Node.js 18+
- A [Recall.ai](https://recall.ai) account with an API key
- An [OpenAI](https://platform.openai.com) API key
- [ngrok](https://ngrok.com) (for receiving webhooks locally)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in your API keys in `.env.local`:

| Variable | Description |
|---|---|
| `RECALL_API_KEY` | Your Recall.ai API key (from the Recall dashboard) |
| `OPENAI_API_KEY` | Your OpenAI API key |
| `RECALL_WEBHOOK_URL` | Your public webhook URL (see step 4) |

> **Recall region:** The app defaults to `us-west-2`. If your account is in a different region, set `RECALL_REGION_URL` in `.env.local` (e.g. `https://us-east-1.recall.ai`).

### 3. Start the dev server

```bash
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

### 4. Set up ngrok for webhooks

In a separate terminal:

```bash
ngrok http 3000
```

Copy the `https://` URL ngrok gives you (e.g. `https://abc123.ngrok-free.app`).

### 5. Configure Recall webhooks

In the [Recall.ai dashboard](https://recall.ai), add a webhook endpoint pointing to:

```
https://<your-ngrok-url>/api/webhook
```

Leave event filtering as "Receiving all events" or subscribe to bot status change events.

### 6. Test the flow

1. Open [http://localhost:3000/deals](http://localhost:3000/deals)
2. Click into any deal
3. Click **"Send Bot to Meeting"** and paste a meeting URL
4. The bot joins the call — admit it if it goes to a waiting room
5. Talk for 30-60 seconds with your mic unmuted, then end the call
6. The deal page auto-updates: "Bot is joining..." → "Recording in progress..." → "Analyzing conversation..." → meeting insights appear

### Resetting data

Deal data persists to `data/deals.json`. To reset to defaults:

```bash
rm -rf data/
```

## Tech Stack

- **Next.js 16** (App Router) — React framework with server/client component split
- **Tailwind CSS v4** — Styling
- **TypeScript** — Type safety throughout
- **Recall.ai API** — Meeting bot infrastructure + transcription
- **OpenAI GPT-5-mini** — Transcript analysis with structured JSON output

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/bot` | Create a Recall bot and attach it to a deal |
| `GET` | `/api/bot/status?dealId=X` | Poll the current bot status and meeting data |
| `POST` | `/api/webhook` | Receive Recall.ai `bot.status_change` webhook events |

## Recall.ai API Integration

This demo uses three Recall API capabilities:

1. **Create Bot** (`POST /api/v1/bot/`) — Sends a bot to a meeting with `recallai_streaming` transcription enabled and deal metadata attached
2. **Retrieve Bot** (`GET /api/v1/bot/{id}/`) — Fetches bot details including the transcript download URL from `recordings[0].media_shortcuts.transcript.data.download_url`
3. **Webhooks** (`bot.status_change`) — Receives real-time status updates as the bot progresses through `joining_call` → `in_call_recording` → `done`

## Extending This Demo

This app is designed as a starting point. Some ways to build on it:

- **Add more Recall features** — speaker diarization, video recording playback, real-time transcription via websockets
- **Swap the AI layer** — replace GPT with any LLM, add custom prompts for different industries
- **Add a real database** — replace `data/deals.json` with Postgres/Prisma for production use
- **Build different verticals** — the same Recall integration pattern works for coaching tools, customer success platforms, hiring ATS, or any product that needs meeting context

## Design Decisions

- **JSON file store** — No database setup required. Deal data persists to `data/deals.json` and survives server restarts. Simple to understand and reset.
- **Fire-and-forget webhook processing** — The webhook handler returns `200 OK` immediately and processes the transcript + GPT analysis asynchronously, respecting Recall's 15-second webhook timeout.
- **Polling over websockets** — Simpler to implement and debug for a demo. The frontend polls `/api/bot/status` every 3 seconds during active bot sessions.
- **No auth** — Intentionally omitted to keep the demo focused on the Recall integration.
