import { NextRequest, NextResponse } from "next/server"
import { getDeals } from "@/lib/store"

export async function GET(req: NextRequest) {
  const dealId = req.nextUrl.searchParams.get("dealId")

  if (!dealId) {
    return NextResponse.json(
      { error: "dealId is required" },
      { status: 400 }
    )
  }

  const deal = getDeals().find((d) => d.id === dealId)
  if (!deal) {
    return NextResponse.json({ error: "Deal not found" }, { status: 404 })
  }

  return NextResponse.json({
    botStatus: deal.botStatus,
    meeting: deal.meeting,
  })
}
