// JSON file-backed store — always reads from disk so data is consistent
// across API routes and page renders in Next.js dev mode.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs"
import { join } from "path"

export type Deal = {
  id: string
  company: string
  contact: string
  email: string
  stage:
    | "prospecting"
    | "qualified"
    | "proposal"
    | "negotiation"
    | "closed_won"
    | "closed_lost"
  value: number
  lastActivity: string
  botId: string | null
  botStatus: "idle" | "pending" | "in_progress" | "analyzing" | "completed" | "failed"
  meeting: null | {
    summary: string
    actionItems: string[]
    sentiment: "positive" | "neutral" | "negative"
    dealStageSignal: string
    talkRatio: { rep: number; prospect: number }
    keyTopics: string[]
    completedAt: string
  }
}

const DATA_DIR = join(process.cwd(), "data")
const STORE_PATH = join(DATA_DIR, "deals.json")

const DEFAULT_DEALS: Deal[] = [
  {
    id: "1",
    company: "Acme Corp",
    contact: "John Smith",
    email: "john@acme.com",
    stage: "prospecting",
    value: 24000,
    lastActivity: "2 days ago",
    botId: null,
    botStatus: "idle",
    meeting: null,
  },
  {
    id: "2",
    company: "Globex Industries",
    contact: "Jane Doe",
    email: "jane@globex.com",
    stage: "qualified",
    value: 58000,
    lastActivity: "1 day ago",
    botId: null,
    botStatus: "idle",
    meeting: null,
  },
  {
    id: "3",
    company: "Initech Solutions",
    contact: "Bob Lee",
    email: "bob@initech.com",
    stage: "proposal",
    value: 91000,
    lastActivity: "3 hours ago",
    botId: null,
    botStatus: "idle",
    meeting: null,
  },
  {
    id: "4",
    company: "Umbrella Corp",
    contact: "Alice Chen",
    email: "alice@umbrella.com",
    stage: "negotiation",
    value: 140000,
    lastActivity: "5 hours ago",
    botId: null,
    botStatus: "idle",
    meeting: null,
  },
]

export function getDeals(): Deal[] {
  try {
    if (existsSync(STORE_PATH)) {
      return JSON.parse(readFileSync(STORE_PATH, "utf-8"))
    }
  } catch (err) {
    console.error("Failed to read deals from disk:", err)
  }
  return structuredClone(DEFAULT_DEALS)
}

export function updateDeal(id: string, updates: Partial<Deal>): void {
  const current = getDeals()
  const index = current.findIndex((d) => d.id === id)
  if (index !== -1) {
    current[index] = { ...current[index], ...updates }
    try {
      if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true })
      writeFileSync(STORE_PATH, JSON.stringify(current, null, 2))
    } catch (err) {
      console.error("Failed to write deals to disk:", err)
    }
  }
}
