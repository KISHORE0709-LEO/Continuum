"use client"

import { useState } from "react"
import {
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  Search,
  Ship,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PageHeading, Panel, StatCard, Tag, CreditValue } from "@/components/dashboard/ui"
import { useAppState } from "@/components/app-state"
import {
  backupDeals,
  capacityListings,
  groupBookings,
  myRequests,
  notifications,
  routeOptions,
  scenarios,
} from "@/lib/data"

const CREDIT_BALANCE = 24_850

const requestTone: Record<string, "signal" | "caution" | "neutral" | "crisis"> = {
  matched: "signal",
  searching: "caution",
  "pending-approval": "neutral",
  urgent: "crisis",
}

/* -------------------------------- Overview -------------------------------- */
export function OverviewTab({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { status } = useAppState()
  return (
    <div className="space-y-6">
      <PageHeading
        title="Good morning, Mariam"
        description="Here's where Delta Refining Co. stands in the network today."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Credit balance" value={CREDIT_BALANCE.toLocaleString()} suffix="cr" tone="signal" hint="Earned by banking spare capacity" />
        <StatCard label="Active listings" value={2} hint="Live in the pool" />
        <StatCard label="Pending requests" value={3} hint="1 matched, 2 in progress" />
        <StatCard
          label="Network status"
          value={status === "calm" ? "Calm" : status === "monitoring" ? "Monitoring" : "Crisis"}
          tone={status === "crisis" ? "crisis" : status === "monitoring" ? "default" : "signal"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Your requests" action={<Button variant="ghost" size="sm" onClick={() => onNavigate("request")}>View all</Button>}>
          <ul className="divide-y divide-border">
            {myRequests.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div>
                  <div className="text-sm font-medium">{r.amount} — {r.kind}</div>
                  <div className="text-xs text-muted-foreground">{r.timeframe} · {r.id}</div>
                </div>
                <Tag tone={requestTone[r.status]}>{r.status.replace("-", " ")}</Tag>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Recommended next step" description="One clear action to strengthen your position.">
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-signal/30 bg-accent p-4">
              <Flame className="mt-0.5 h-5 w-5 text-signal" />
              <div>
                <p className="text-sm font-medium text-foreground">Run a 30-day closure rehearsal</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your stock covers ~21 days. See exactly where a longer closure would bite, and what to pre-commit now.
                </p>
                <Button size="sm" className="mt-3" onClick={() => onNavigate("rehearsal")}>
                  Open crisis rehearsal <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}

/* ------------------------------ Capacity pool ----------------------------- */
export function PoolTab() {
  const [proposed, setProposed] = useState(false)
  return (
    <div className="space-y-6">
      <PageHeading
        title="Capacity pool"
        description="Browse spare capacity other members have banked, and propose adding your own."
      />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Available in the pool" description={`${capacityListings.length} live listings`}>
          <ul className="space-y-3">
            {capacityListings.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-md bg-accent text-signal">
                    <Ship className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">{l.amount}</div>
                    <div className="text-xs text-muted-foreground">
                      {l.kind} · {l.company} · {l.region}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">Window: {l.window}</div>
                  </div>
                </div>
                <div className="text-right">
                  <CreditValue amount={l.credits} className="text-sm font-medium" />
                  <div className="mt-1"><Tag tone="signal">live</Tag></div>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Propose your spare capacity" description="Sent to your company admin for approval before going live.">
          {proposed ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-signal">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium">Proposal sent for approval</p>
              <p className="text-sm text-muted-foreground">
                Lucas Fernandes (admin) will review it before it&apos;s pooled.
              </p>
              <Button variant="outline" size="sm" onClick={() => setProposed(false)}>
                Propose another
              </Button>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                setProposed(true)
              }}
            >
              <div className="space-y-2">
                <Label>Capacity type</Label>
                <Select defaultValue="Storage">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tanker slot">Tanker slot</SelectItem>
                    <SelectItem value="Storage">Storage</SelectItem>
                    <SelectItem value="Pipeline allocation">Pipeline allocation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amt">Amount</Label>
                <Input id="amt" placeholder="e.g. 120,000 bbl" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="win">Availability window</Label>
                <Input id="win" placeholder="e.g. Q3–Q4, 72h notice" required />
              </div>
              <Button type="submit" className="w-full">
                <Plus className="mr-1 h-4 w-4" /> Propose to pool
              </Button>
            </form>
          )}
        </Panel>
      </div>
    </div>
  )
}

/* ---------------------------- Request capacity ---------------------------- */
export function RequestTab() {
  const [submitted, setSubmitted] = useState(false)
  return (
    <div className="space-y-6">
      <PageHeading title="Request capacity" description="Tell the matching system what you need. It searches the pool continuously." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="New request">
          {submitted ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-signal">
                <Search className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium">Request submitted to the matcher</p>
              <p className="text-sm text-muted-foreground">We&apos;ll notify you the moment a match is found.</p>
              <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>Submit another</Button>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }}>
              <div className="space-y-2">
                <Label>Type needed</Label>
                <Select defaultValue="Tanker slot">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tanker slot">Tanker slot</SelectItem>
                    <SelectItem value="Storage">Storage</SelectItem>
                    <SelectItem value="Pipeline allocation">Pipeline allocation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ramt">Amount</Label>
                <Input id="ramt" placeholder="e.g. 1 × Suezmax" required />
              </div>
              <div className="space-y-2">
                <Label>Timeframe</Label>
                <Select defaultValue="2 weeks">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2 weeks">Within 2 weeks</SelectItem>
                    <SelectItem value="30 days">Next 30 days</SelectItem>
                    <SelectItem value="closure">Only if the Strait closes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">Submit to matcher</Button>
            </form>
          )}
        </Panel>

        <Panel title="Your requests">
          <ul className="space-y-3">
            {myRequests.map((r) => (
              <li key={r.id} className="rounded-lg border border-border p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">{r.amount} — {r.kind}</div>
                  <Tag tone={requestTone[r.status]}>{r.status.replace("-", " ")}</Tag>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{r.timeframe} · {r.id}</div>
                {r.matchedWith && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-signal">
                    <Check className="h-3.5 w-3.5" /> Matched with {r.matchedWith}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}

/* ------------------------------ Route finder ------------------------------ */
export function RoutesTab() {
  const [searched, setSearched] = useState(true)
  return (
    <div className="space-y-6">
      <PageHeading title="Route finder" description="If the Strait is unavailable, see alternate routings with rough cost and time tradeoffs." />
      <Panel>
        <form className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={(e) => { e.preventDefault(); setSearched(true) }}>
          <div className="space-y-2">
            <Label htmlFor="origin">Origin</Label>
            <Input id="origin" defaultValue="Ras Tanura" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dest">Destination</Label>
            <Input id="dest" defaultValue="Rotterdam" />
          </div>
          <Button type="submit"><Search className="mr-1 h-4 w-4" /> Find routes</Button>
        </form>
      </Panel>

      {searched && (
        <div className="grid gap-4 md:grid-cols-2">
          {routeOptions.map((r) => (
            <div
              key={r.name}
              className={`rounded-xl border p-5 ${r.recommended ? "border-signal/40 bg-accent" : "border-border bg-card"}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{r.name}</h3>
                {r.recommended && <Tag tone="signal">recommended</Tag>}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{r.via}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-muted-foreground">Added time</div>
                  <div className="font-mono text-sm font-medium">{r.addedTime}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Cost delta</div>
                  <div className="font-mono text-sm font-medium">{r.costDelta}</div>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{r.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------ Group booking ----------------------------- */
export function GroupTab() {
  const [joined, setJoined] = useState<string[]>([])
  return (
    <div className="space-y-6">
      <PageHeading title="Group booking" description="Split one large shipment across several smaller members. Request to join an open deal." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {groupBookings.map((g) => {
          const isJoined = joined.includes(g.id)
          const pct = Math.round((g.filled / g.slots) * 100)
          return (
            <Panel key={g.id} className="flex flex-col">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold">{g.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">{g.vessel}</p>
                </div>
                <Users className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{g.route}</p>
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{g.filled}/{g.slots} slots</span>
                  <span className="text-muted-foreground">Closes {g.closes}</span>
                </div>
                <Progress value={pct} />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <CreditValue amount={g.perSlotCredits} className="text-sm" />
                <Button size="sm" variant={isJoined ? "outline" : "default"} onClick={() => setJoined((p) => isJoined ? p.filter((x) => x !== g.id) : [...p, g.id])}>
                  {isJoined ? <><Check className="mr-1 h-4 w-4" /> Requested</> : "Request to join"}
                </Button>
              </div>
            </Panel>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------ Backup deals ------------------------------ */
export function BackupTab() {
  return (
    <div className="space-y-6">
      <PageHeading title="Backup deals" description={`Pre-arranged "activate only if the Strait closes" agreements available to Delta Refining Co.`} />
      <div className="space-y-4">
        {backupDeals.map((d) => (
          <Panel key={d.id}>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold">{d.supplies}</h3>
                  {d.signed ? <Tag tone="signal">signed</Tag> : <Tag tone="caution">awaiting signature</Tag>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">with {d.counterparty} · {d.id}</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-md bg-secondary/60 p-3">
                    <div className="text-xs font-medium text-muted-foreground">Trigger</div>
                    <div className="mt-0.5 text-sm">{d.trigger}</div>
                  </div>
                  <div className="rounded-md bg-secondary/60 p-3">
                    <div className="text-xs font-medium text-muted-foreground">Terms</div>
                    <div className="mt-0.5 text-sm">{d.terms}</div>
                  </div>
                </div>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  )
}

/* ---------------------------- Crisis rehearsal ---------------------------- */
export function RehearsalTab() {
  const { enterCrisis } = useAppState()
  const [scenarioId, setScenarioId] = useState("s30")
  const scenario = scenarios.find((s) => s.id === scenarioId)!

  return (
    <div className="space-y-6">
      <PageHeading
        title="Crisis rehearsal"
        description="A fire-drill, not a scare tactic. Pick a scenario and see how your supply would hold up."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="Scenario">
          <div className="space-y-2">
            {scenarios.map((s) => (
              <button
                key={s.id}
                onClick={() => setScenarioId(s.id)}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                  s.id === scenarioId ? "border-signal bg-accent" : "border-border hover:border-signal/50"
                }`}
              >
                <span className="font-medium">{s.label}</span>
                <span className="font-mono text-xs text-muted-foreground">{s.coverage}% covered</span>
              </button>
            ))}
          </div>
          <div className="mt-5 rounded-lg border border-border bg-secondary/50 p-4">
            <p className="text-sm font-medium">Preview the transformation</p>
            <p className="mt-1 text-xs text-muted-foreground">
              See exactly how every screen shifts the instant a closure is declared.
            </p>
            <Button size="sm" className="mt-3" onClick={enterCrisis}>
              <Flame className="mr-1 h-4 w-4" /> Preview crisis mode
            </Button>
          </div>
        </Panel>

        <Panel title={`Impact — ${scenario.label}`}>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Days of stock" value={scenario.stockDays} suffix="days" />
            <StatCard label="Closure length" value={scenario.days} suffix="days" tone="crisis" />
            <StatCard label="Supply coverage" value={scenario.coverage} suffix="%" tone="signal" />
          </div>
          <div className="mt-5 space-y-3">
            <div className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-2 text-sm font-medium"><Clock className="h-4 w-4 text-muted-foreground" /> Cost exposure</div>
              <p className="mt-1 text-sm text-muted-foreground">{scenario.costExposure}</p>
            </div>
            <div className="rounded-lg border border-signal/30 bg-accent p-4">
              <div className="text-sm font-medium text-foreground">What to consider now</div>
              <p className="mt-1 text-sm text-muted-foreground">{scenario.stockpile}</p>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}

/* ------------------------------ Notifications ----------------------------- */
const notifIcon = { approval: Check, match: CheckCircle2, status: Bell, info: Bell }

export function NotificationsTab() {
  return (
    <div className="space-y-6">
      <PageHeading title="Notifications" description="Approvals, matches, and Strait status changes relevant to you." />
      <Panel>
        <ul className="divide-y divide-border">
          {notifications.map((n) => {
            const Icon = notifIcon[n.kind]
            return (
              <li key={n.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${n.unread ? "bg-accent text-signal" : "bg-muted text-muted-foreground"}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{n.title}</span>
                    {n.unread && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
                  </div>
                  <p className="text-sm text-muted-foreground">{n.detail}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{n.time}</span>
              </li>
            )
          })}
        </ul>
      </Panel>
    </div>
  )
}
