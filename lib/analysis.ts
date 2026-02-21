import OpenAI from "openai"

// Lazy-init to avoid crashing at build time when env vars aren't available
let _openai: OpenAI | null = null
function getOpenAI() {
  if (!_openai) _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return _openai
}

type TranscriptSegment = {
  participant: { name: string }
  words: { text: string }[]
}

export type MeetingAnalysis = {
  summary: string
  actionItems: string[]
  sentiment: "positive" | "neutral" | "negative"
  dealStageSignal: string
  talkRatio: { rep: number; prospect: number }
  keyTopics: string[]
}

// Converts Recall's transcript format (array of {participant, words[]}) into
// a readable "Speaker: words" string that GPT can reason about.
function formatTranscript(segments: TranscriptSegment[]): string {
  return segments
    .map((seg) => {
      const text = seg.words.map((w) => w.text).join(" ")
      return `${seg.participant.name}: ${text}`
    })
    .join("\n")
}

export async function analyzeTranscript(
  rawSegments: TranscriptSegment[]
): Promise<MeetingAnalysis> {
  const transcript = formatTranscript(rawSegments)

  const response = await getOpenAI().chat.completions.create({
    model: "gpt-5-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a sales call analyst. Analyze the following sales call transcript and return a JSON object with these exact fields:

- "summary": A 2-3 sentence summary of the call highlighting key discussion points and outcomes.
- "actionItems": An array of concrete next steps mentioned during the call (e.g. "Send pricing proposal by Friday").
- "sentiment": The overall sentiment of the prospect during the call. Must be exactly one of: "positive", "neutral", or "negative".
- "dealStageSignal": A short description of what deal stage the conversation suggests (e.g. "Ready for proposal", "Needs more qualification", "Verbal agreement reached").
- "talkRatio": An object with "rep" and "prospect" keys, each a number representing the approximate percentage of time each spoke. They should sum to 100.
- "keyTopics": An array of the main topics discussed (e.g. "Pricing", "Implementation timeline", "Security requirements").

Return ONLY the JSON object, no other text.`,
      },
      {
        role: "user",
        content: transcript,
      },
    ],
  })

  const content = response.choices[0].message.content
  if (!content) throw new Error("Empty response from GPT-5-mini")

  return JSON.parse(content) as MeetingAnalysis
}
