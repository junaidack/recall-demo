// Recall.ai API wrapper — handles bot creation and transcript retrieval.
// Docs: https://docs.recall.ai/reference/bot_create

const RECALL_API_KEY = process.env.RECALL_API_KEY!
const RECALL_BASE_URL = process.env.RECALL_REGION_URL || "https://us-west-2.recall.ai"

async function recallFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${RECALL_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Token ${RECALL_API_KEY}`,
      "Content-Type": "application/json",
      ...options?.headers,
    },
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Recall API error ${res.status}: ${body}`)
  }

  return res.json()
}

export async function createBot(meetingUrl: string, dealId: string) {
  // dealId is stored in bot metadata so the webhook handler can map
  // the bot back to the correct deal without an extra DB lookup.
  const body = {
    meeting_url: meetingUrl,
    bot_name: "Recall Notetaker",
    metadata: { dealId },
    recording_config: {
      transcript: {
        provider: {
          recallai_streaming: {
            mode: "prioritize_accuracy",
          },
        },
      },
    },
  }

  const response = await recallFetch("/api/v1/bot/", {
    method: "POST",
    body: JSON.stringify(body),
  })

  return response as { id: string }
}

// Transcript retrieval is a two-step process:
// 1. GET the bot to find the transcript download URL in recordings[0].media_shortcuts.transcript
// 2. GET the download URL to fetch the actual transcript JSON
export async function getBotTranscript(
  botId: string
): Promise<{ participant: { name: string }; words: { text: string }[] }[]> {
  const bot = await recallFetch(`/api/v1/bot/${botId}/`)

  const transcriptShortcut =
    bot.recordings?.[0]?.media_shortcuts?.transcript

  if (!transcriptShortcut?.data?.download_url) {
    throw new Error("No transcript available for this bot")
  }

  const downloadUrl = transcriptShortcut.data.download_url

  // Download URL is pre-signed — no auth header needed
  const res = await fetch(downloadUrl)

  if (!res.ok) {
    throw new Error(`Failed to download transcript: ${res.status}`)
  }

  return res.json()
}
