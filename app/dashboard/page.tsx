import { getDeals } from "@/lib/store"

export const dynamic = "force-dynamic"

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export default function DashboardPage() {
  const deals = getDeals()
  const totalPipeline = deals.reduce((sum, d) => sum + d.value, 0)
  const activeDeals = deals.filter(d => d.stage !== "closed_won" && d.stage !== "closed_lost").length
  const meetingsCompleted = deals.filter(d => d.meeting !== null).length

  const stats = [
    { label: "Active Deals", value: String(activeDeals) },
    { label: "Pipeline Value", value: formatCurrency(totalPipeline) },
    { label: "Meetings Analyzed", value: String(meetingsCompleted) },
  ]

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-text-primary">Dashboard</h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          Overview of your sales performance
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <p className="text-xs font-medium text-text-tertiary">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-text-primary">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-border bg-surface p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-text-primary">Recent Activity</h2>
        <div className="space-y-2">
          {deals.map((deal) => (
            <div key={deal.id} className="flex items-center justify-between rounded-lg bg-background px-4 py-3">
              <span className="text-sm text-text-secondary">
                <span className="font-medium text-text-primary">{deal.company}</span>
                {" — "}
                {deal.meeting ? "Meeting analyzed" : "Awaiting meeting"}
              </span>
              <span className="text-xs text-text-tertiary">{deal.lastActivity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
