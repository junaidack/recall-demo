"use client"

import { useRouter } from "next/navigation"

export function DealRow({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  const router = useRouter()

  return (
    <tr
      onClick={() => router.push(href)}
      className="cursor-pointer transition-colors hover:bg-accent-subtle/50"
    >
      {children}
    </tr>
  )
}
