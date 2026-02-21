import { NextRequest, NextResponse } from "next/server"
import { getDeals, updateDeal } from "@/lib/store"
import { createBot } from "@/lib/recall"

export async function POST(req: NextRequest) {
  try {
    const { meetingUrl, dealId } = await req.json()

    if (!meetingUrl || !dealId) {
      return NextResponse.json(
        { error: "meetingUrl and dealId are required" },
        { status: 400 }
      )
    }

    const deal = getDeals().find((d) => d.id === dealId)
    if (!deal) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 })
    }

    const bot = await createBot(meetingUrl, dealId)

    updateDeal(dealId, { botId: bot.id, botStatus: "pending" })

    return NextResponse.json({ success: true, botId: bot.id })
  } catch (err) {
    console.error("Error creating bot:", err)
    return NextResponse.json(
      { error: "Failed to create bot" },
      { status: 500 }
    )
  }
}
