import Link from "next/link"
import { notFound } from "next/navigation"
import { getDeals } from "@/lib/store"
import { MeetingSection } from "./meeting-section"

const stageConfig: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  prospecting: { label: "Prospecting", bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" },
  qualified: { label: "Qualified", bg: "bg-sky-50", text: "text-sky-700", dot: "bg-sky-500" },
  proposal: { label: "Proposal", bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
  negotiation: { label: "Negotiation", bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500" },
  closed_won: { label: "Closed Won", bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  closed_lost: { label: "Closed Lost", bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500" },
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export const dynamic = "force-dynamic"

export default async function DealDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const deal = getDeals().find((d) => d.id === id)

  if (!deal) notFound()

  const stage = stageConfig[deal.stage]

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <Link
        href="/deals"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-text-tertiary transition-colors hover:text-text-primary"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
        </svg>
        Deals
      </Link>

      <div className="mb-6 rounded-xl border border-border bg-surface p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold text-text-primary">
              {deal.company}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-text-secondary">
              <span className="flex items-center gap-1.5">
                <svg className="h-3.5 w-3.5 text-text-tertiary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                </svg>
                {deal.contact}
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="h-3.5 w-3.5 text-text-tertiary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                </svg>
                {deal.email}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${stage.bg} ${stage.text}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${stage.dot}`} />
              {stage.label}
            </span>
            <span className="text-xl font-semibold tabular-nums text-text-primary">
              {formatCurrency(deal.value)}
            </span>
          </div>
        </div>
      </div>

      <MeetingSection
        dealId={deal.id}
        initialBotStatus={deal.botStatus}
        initialMeeting={deal.meeting}
      />
    </div>
  )
}
