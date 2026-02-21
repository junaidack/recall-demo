import { NextRequest, NextResponse } from "next/server"
import { getDeals, updateDeal } from "@/lib/store"
import { getBotTranscript } from "@/lib/recall"
import { analyzeTranscript } from "@/lib/analysis"

// Recall webhook payload shape — see https://docs.recall.ai/docs/bot-status-change-events
// Events: bot.joining_call, bot.in_waiting_room, bot.in_call_not_recording,
// bot.in_call_recording, bot.call_ended, bot.done, bot.fatal
type WebhookPayload = {
  event: string
  data: {
    data: {
      code: string
      sub_code: string | null
      updated_at: string
    }
    bot: {
      id: string
      metadata: Record<string, string>
    }
  }
}

async function processCompletedBot(botId: string, dealId: string) {
  try {
    updateDeal(dealId, { botStatus: "analyzing" })

    const transcript = await getBotTranscript(botId)
    const analysis = await analyzeTranscript(transcript)

    updateDeal(dealId, {
      botStatus: "completed",
      lastActivity: "Just now",
      meeting: {
        summary: analysis.summary,
        actionItems: analysis.actionItems,
        sentiment: analysis.sentiment,
        dealStageSignal: analysis.dealStageSignal,
        talkRatio: analysis.talkRatio,
        keyTopics: analysis.keyTopics,
        completedAt: new Date().toISOString(),
      },
    })

    console.log(`Deal ${dealId} updated with meeting analysis`)
  } catch (err) {
    console.error(`Error processing bot ${botId} for deal ${dealId}:`, err)
    updateDeal(dealId, { botStatus: "failed" })
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = (await req.json()) as WebhookPayload
    const { event, data } = payload

    console.log(`Webhook received: ${event}`, JSON.stringify(data, null, 2))

    const botId = data.bot.id
    const dealId = data.bot.metadata?.dealId

    if (!dealId) {
      console.log("No dealId in bot metadata, skipping")
      return NextResponse.json({ ok: true })
    }

    const deal = getDeals().find((d) => d.id === dealId)
    if (!deal) {
      console.log(`Deal ${dealId} not found, skipping`)
      return NextResponse.json({ ok: true })
    }

    switch (event) {
      case "bot.in_call_recording":
        updateDeal(dealId, { botStatus: "in_progress" })
        break

      case "bot.done":
        // Fire and forget — return 200 before processing to avoid webhook timeout
        processCompletedBot(botId, dealId).catch(console.error)
        break

      case "bot.fatal":
        updateDeal(dealId, { botStatus: "failed" })
        break
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("Webhook error:", err)
    // Always return 200 — Recall retries on non-2xx for up to 24 hours
    return NextResponse.json({ ok: true })
  }
}
