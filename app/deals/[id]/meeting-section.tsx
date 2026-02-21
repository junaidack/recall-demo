"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { Deal } from "@/lib/store"

type MeetingSectionProps = {
  dealId: string
  initialBotStatus: Deal["botStatus"]
  initialMeeting: Deal["meeting"]
}

const sentimentConfig: Record<string, { bg: string; text: string; label: string }> = {
  positive: { bg: "bg-emerald-50", text: "text-emerald-700", label: "Positive" },
  neutral: { bg: "bg-gray-100", text: "text-gray-600", label: "Neutral" },
  negative: { bg: "bg-rose-50", text: "text-rose-700", label: "Negative" },
}

const statusMessages: Record<string, { label: string; sub: string }> = {
  pending: { label: "Bot is joining the call", sub: "Waiting for the meeting to start..." },
  in_progress: { label: "Recording in progress", sub: "Capturing audio and generating transcript..." },
  analyzing: { label: "Analyzing conversation", sub: "Running AI analysis on the transcript..." },
  failed: { label: "Something went wrong", sub: "The bot encountered an error" },
}

export function MeetingSection({
  dealId,
  initialBotStatus,
  initialMeeting,
}: MeetingSectionProps) {
  const [botStatus, setBotStatus] = useState(initialBotStatus)
  const [meeting, setMeeting] = useState(initialMeeting)
  const [showModal, setShowModal] = useState(false)
  const [meetingUrl, setMeetingUrl] = useState("")
  const [sending, setSending] = useState(false)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const dealIdRef = useRef(dealId)
  dealIdRef.current = dealId

  useEffect(() => {
    const isActive = botStatus === "pending" || botStatus === "in_progress" || botStatus === "analyzing"
    if (!isActive) {
      if (pollingRef.current) clearInterval(pollingRef.current)
      pollingRef.current = null
      return
    }

    async function poll() {
      try {
        const res = await fetch(`/api/bot/status?dealId=${dealIdRef.current}`)
        const data = await res.json()
        setBotStatus(data.botStatus)
        if (data.meeting) setMeeting(data.meeting)
      } catch {
        console.error("Polling error")
      }
    }

    poll()
    pollingRef.current = setInterval(poll, 3000)
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current)
      pollingRef.current = null
    }
  }, [botStatus])

  async function handleSendBot() {
    if (!meetingUrl.trim()) return
    setSending(true)
    try {
      const res = await fetch("/api/bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingUrl, dealId }),
      })
      if (res.ok) {
        setShowModal(false)
        setMeetingUrl("")
        setBotStatus("pending")
      } else {
        const err = await res.json()
        alert(err.error || "Failed to send bot")
      }
    } catch {
      alert("Network error")
    } finally {
      setSending(false)
    }
  }

  const isProcessing = botStatus === "pending" || botStatus === "in_progress" || botStatus === "analyzing"

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
        <div className="flex items-center gap-3 border-b border-border-subtle px-6 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50">
            <svg className="h-[18px] w-[18px] text-teal-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-text-primary">Meeting Intelligence</h2>
            <p className="text-xs text-text-tertiary">AI-powered call analysis via Recall</p>
          </div>
        </div>

        {isProcessing ? (
          <StatusIndicator status={botStatus} />
        ) : botStatus === "completed" && meeting ? (
          <MeetingData meeting={meeting} />
        ) : (
          <EmptyState onSendBot={() => setShowModal(true)} failed={botStatus === "failed"} />
        )}
      </div>

      {showModal && (
        <Modal
          meetingUrl={meetingUrl}
          setMeetingUrl={setMeetingUrl}
          onSubmit={handleSendBot}
          onClose={() => setShowModal(false)}
          sending={sending}
        />
      )}
    </>
  )
}

function StatusIndicator({ status }: { status: Deal["botStatus"] }) {
  const info = statusMessages[status]
  if (!info) return null

  return (
    <div className="flex flex-col items-center justify-center px-6 py-16">
      <svg className="mb-4 h-7 w-7 animate-spin text-accent" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      <p className="text-sm font-medium text-text-primary">{info.label}</p>
      <p className="mt-1 text-xs text-text-tertiary">{info.sub}</p>
    </div>
  )
}

function EmptyState({ onSendBot, failed }: { onSendBot: () => void; failed: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-background">
        <svg className="h-6 w-6 text-text-tertiary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
        </svg>
      </div>
      {failed && (
        <p className="mb-2 text-sm font-medium text-rose-600">
          Bot encountered an error — try again
        </p>
      )}
      <p className="mb-1 text-sm font-medium text-text-primary">
        No meeting recorded yet
      </p>
      <p className="mb-6 max-w-xs text-center text-sm leading-relaxed text-text-secondary">
        Send a Recall bot to your next call to automatically capture insights
      </p>
      <button
        onClick={onSendBot}
        className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Send Bot to Meeting
      </button>
    </div>
  )
}

function MeetingData({ meeting }: { meeting: NonNullable<Deal["meeting"]> }) {
  const sentiment = sentimentConfig[meeting.sentiment]

  return (
    <div className="space-y-6 p-6">
      <div>
        <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
          Summary
        </p>
        <p className="text-sm leading-relaxed text-text-secondary">{meeting.summary}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-border-subtle bg-background p-4">
          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
            Sentiment
          </p>
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${sentiment.bg} ${sentiment.text}`}>
            {sentiment.label}
          </span>
        </div>
        <div className="rounded-lg border border-border-subtle bg-background p-4">
          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
            Deal Signal
          </p>
          <p className="text-sm font-medium text-text-primary">{meeting.dealStageSignal}</p>
        </div>
        <div className="rounded-lg border border-border-subtle bg-background p-4">
          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
            Completed
          </p>
          <p className="text-sm text-text-primary">
            {new Date(meeting.completedAt).toLocaleString()}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
          Talk Ratio
        </p>
        <div className="flex items-center gap-3">
          <span className="w-20 text-right text-xs tabular-nums text-text-secondary">
            Rep {meeting.talkRatio.rep}%
          </span>
          <div className="flex h-2.5 flex-1 overflow-hidden rounded-full bg-border-subtle">
            <div className="rounded-l-full bg-teal-500" style={{ width: `${meeting.talkRatio.rep}%` }} />
            <div className="rounded-r-full bg-amber-400" style={{ width: `${meeting.talkRatio.prospect}%` }} />
          </div>
          <span className="w-28 text-xs tabular-nums text-text-secondary">
            Prospect {meeting.talkRatio.prospect}%
          </span>
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
          Action Items
        </p>
        <ul className="space-y-2">
          {meeting.actionItems.map((item, i) => (
            <li key={i} className="flex items-start gap-3 rounded-lg border border-border-subtle bg-background px-4 py-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-semibold text-text-tertiary">
                {i + 1}.
              </span>
              <span className="text-sm leading-relaxed text-text-secondary">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
          Key Topics
        </p>
        <div className="flex flex-wrap gap-1.5">
          {meeting.keyTopics.map((topic) => (
            <span
              key={topic}
              className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-text-secondary"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function Modal({
  meetingUrl,
  setMeetingUrl,
  onSubmit,
  onClose,
  sending,
}: {
  meetingUrl: string
  setMeetingUrl: (v: string) => void
  onSubmit: () => void
  onClose: () => void
  sending: boolean
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl">
        <h3 className="text-sm font-semibold text-text-primary">Send Bot to Meeting</h3>
        <p className="mt-1 text-xs text-text-tertiary">
          Paste a Google Meet, Zoom, or Teams URL
        </p>
        <input
          type="url"
          value={meetingUrl}
          onChange={(e) => setMeetingUrl(e.target.value)}
          placeholder="https://meet.google.com/abc-defg-hij"
          className="mt-4 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          autoFocus
          onKeyDown={(e) => {
            if (e.key === "Enter" && !sending) onSubmit()
          }}
        />
        <div className="mt-4 flex justify-end gap-2.5">
          <button
            onClick={onClose}
            className="rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-background"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            disabled={sending || !meetingUrl.trim()}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
          >
            {sending ? "Sending..." : "Send Bot"}
          </button>
        </div>
      </div>
    </div>
  )
}
