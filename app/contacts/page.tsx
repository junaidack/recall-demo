import { getDeals } from "@/lib/store"

export default function ContactsPage() {
  const deals = getDeals()
  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-text-primary">Contacts</h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          {deals.length} contacts associated with your deals
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Name
              </th>
              <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Email
              </th>
              <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Company
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {deals.map((deal) => (
              <tr key={deal.id} className="transition-colors hover:bg-accent-subtle/50">
                <td className="px-5 py-3.5 text-sm font-medium text-text-primary">
                  {deal.contact}
                </td>
                <td className="px-5 py-3.5 text-sm text-text-secondary">
                  {deal.email}
                </td>
                <td className="px-5 py-3.5 text-sm text-text-secondary">
                  {deal.company}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
