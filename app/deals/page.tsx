import { getDeals } from "@/lib/store"
import { DealRow } from "./deal-row"

export const dynamic = "force-dynamic"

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

export default function DealsPage() {
  const deals = getDeals()
  const totalPipeline = deals.reduce((sum, deal) => sum + deal.value, 0)
  const activeDeals = deals.filter(d => d.stage !== "closed_won" && d.stage !== "closed_lost").length

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Deals</h1>
          <p className="mt-0.5 text-sm text-text-secondary">
            {activeDeals} active deals in your pipeline
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
            Pipeline
          </p>
          <p className="mt-0.5 text-xl font-semibold tabular-nums text-text-primary">
            {formatCurrency(totalPipeline)}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Company
              </th>
              <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Contact
              </th>
              <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Stage
              </th>
              <th className="px-5 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Value
              </th>
              <th className="px-5 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Last Activity
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {deals.map((deal) => {
              const stage = stageConfig[deal.stage]
              return (
                <DealRow key={deal.id} href={`/deals/${deal.id}`}>
                  <td className="px-5 py-3.5">
                    <span className="text-sm font-medium text-text-primary">
                      {deal.company}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-text-secondary">
                    {deal.contact}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${stage.bg} ${stage.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${stage.dot}`} />
                      {stage.label}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right text-sm tabular-nums font-medium text-text-primary">
                    {formatCurrency(deal.value)}
                  </td>
                  <td className="px-5 py-3.5 text-right text-sm text-text-tertiary">
                    {deal.lastActivity}
                  </td>
                </DealRow>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
