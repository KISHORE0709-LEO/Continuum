"use client"

import { useState } from "react"
import { ArrowRight, Check, Radio, RefreshCw, ShieldCheck, X, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PageHeading, Panel, StatCard, Tag, Placeholder } from "@/components/dashboard/ui"
import { useAppState } from "@/components/app-state"
import type { NetworkStatus } from "@/lib/data"
import {
  auditLog,
  matchPairs,
  networkStats,
  pendingCompanies,
  platformReports,
} from "@/lib/data"

/* -------------------------------- Overview -------------------------------- */
export function PA_OverviewTab({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { status, closureIndex } = useAppState()
  const unmatched = matchPairs.filter((m) => m.state !== "matched").length
  return (
    <div className="space-y-6">
      <PageHeading
        title="Network control"
        description="You operate the whole network — who's in it, how capacity is matched, and when a crisis is declared."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Member companies" value={networkStats.memberCompanies} tone="signal" hint="+46 this quarter" />
        <StatCard label="Pending memberships" value={pendingCompanies.length} tone={status === "crisis" ? "crisis" : "default"} />
        <StatCard label="Unresolved matches" value={unmatched} tone={unmatched > 0 ? "crisis" : "signal"} />
        <StatCard label="Closure index" value={closureIndex} tone={status === "crisis" ? "crisis" : status === "monitoring" ? "default" : "signal"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Membership approvals"
          action={<Button variant="ghost" size="sm" onClick={() => onNavigate("membership")}>Review</Button>}
        >
          <ul className="divide-y divide-border">
            {pendingCompanies.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.industry} · {c.submitted}</div>
                </div>
                <Tag tone="neutral">pending</Tag>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Matching engine" description="Live pairing of requests to pooled capacity.">
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-lg border border-signal/30 bg-accent p-4">
              <Zap className="mt-0.5 h-5 w-5 text-signal" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  {matchPairs.filter((m) => m.state === "matched").length} of {matchPairs.length} requests matched
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {unmatched} need a manual pairing decision. Review confidence scores and assign a supplier.
                </p>
                <Button size="sm" className="mt-3" onClick={() => onNavigate("matching")}>
                  Open matching engine <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}

/* ---------------------------- Membership review --------------------------- */
export function PA_MembershipTab() {
  const [decided, setDecided] = useState<Record<string, "approved" | "declined">>({})
  const pending = pendingCompanies.filter((c) => !decided[c.id])
  return (
    <div className="space-y-6">
      <PageHeading
        title="Membership approvals"
        description="Companies applying to join the network. Approve only those with a genuine shipping dependency."
      />
      {pending.length === 0 ? (
        <Placeholder>No applications waiting for review.</Placeholder>
      ) : (
        <div className="space-y-4">
          {pending.map((c) => (
            <Panel key={c.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{c.name}</h3>
                    <Tag tone="neutral">{c.industry}</Tag>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">Contact {c.contact} · applied {c.submitted}</p>
                  <div className="mt-3 rounded-md bg-secondary/60 p-3">
                    <div className="text-xs font-medium text-muted-foreground">Stated exposure</div>
                    <div className="mt-0.5 text-sm">{c.exposure}</div>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="sm" variant="outline" onClick={() => setDecided((p) => ({ ...p, [c.id]: "declined" }))}>
                    <X className="mr-1 h-4 w-4" /> Decline
                  </Button>
                  <Button size="sm" onClick={() => setDecided((p) => ({ ...p, [c.id]: "approved" }))}>
                    <Check className="mr-1 h-4 w-4" /> Approve
                  </Button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  )
}

/* ----------------------------- Matching engine ---------------------------- */
export function PA_MatchingTab() {
  const [assigned, setAssigned] = useState<string[]>([])
  return (
    <div className="space-y-6">
      <PageHeading
        title="Matching engine"
        description="Every open request paired against pooled capacity, with a confidence score. Confirm or override."
      />
      <div className="space-y-3">
        {matchPairs.map((m) => {
          const done = assigned.includes(m.id)
          const isUnmatched = m.state === "unmatched" && !done
          return (
            <Panel key={m.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{m.capacity}</span>
                    <Tag tone={m.state === "matched" || done ? "signal" : m.state === "urgent" ? "crisis" : "caution"}>
                      {done ? "assigned" : m.state}
                    </Tag>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {m.requester} needs it{m.supplier !== "—" ? ` · supplier ${m.supplier}` : " · no supplier yet"} · {m.request}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <div className="text-right">
                    <div className="font-mono text-sm font-semibold">{m.confidence || "—"}{m.confidence ? "%" : ""}</div>
                    <div className="text-xs text-muted-foreground">confidence</div>
                  </div>
                  {isUnmatched ? (
                    <Button size="sm" onClick={() => setAssigned((p) => [...p, m.id])}>Assign supplier</Button>
                  ) : m.state !== "matched" && !done ? (
                    <Button size="sm" onClick={() => setAssigned((p) => [...p, m.id])}>Confirm match</Button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-signal">
                      <ShieldCheck className="h-4 w-4" /> Locked in
                    </span>
                  )}
                </div>
              </div>
            </Panel>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------ Network status ---------------------------- */
const statusMeta: Record<NetworkStatus, { label: string; tone: "default" | "signal" | "crisis"; desc: string }> = {
  calm: { label: "Calm", tone: "signal", desc: "Normal trading. The Strait is open and premiums are stable." },
  monitoring: { label: "Monitoring", tone: "default", desc: "Tensions rising. Insurance premiums climbing — members advised to prepare." },
  crisis: { label: "Crisis", tone: "crisis", desc: "Strait closure in effect. The whole network is in activation mode." },
}

export function PA_StatusTab() {
  const { status, setStatus, closureIndex } = useAppState()
  const order: NetworkStatus[] = ["calm", "monitoring", "crisis"]
  return (
    <div className="space-y-6">
      <PageHeading
        title="Network status"
        description="The single switch that reshapes every member's experience. Declaring a crisis is the platform admin's most consequential action."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Current posture" value={statusMeta[status].label} tone={statusMeta[status].tone} />
        <StatCard label="Strait Closure Index" value={closureIndex} suffix="/ 100" tone={status === "crisis" ? "crisis" : "default"} />
      </div>
      <Panel title="Set network posture" description="This propagates instantly to all member dashboards.">
        <div className="grid gap-3 sm:grid-cols-3">
          {order.map((s) => {
            const active = s === status
            return (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  active
                    ? s === "crisis"
                      ? "border-crisis bg-crisis/10"
                      : "border-signal bg-accent"
                    : "border-border hover:border-signal/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{statusMeta[s].label}</span>
                  {active && <Radio className={`h-4 w-4 ${s === "crisis" ? "text-crisis" : "text-signal"}`} />}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{statusMeta[s].desc}</p>
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">
          <RefreshCw className="h-3.5 w-3.5" />
          The closure index is monitored automatically; declaring crisis manually overrides it network-wide.
        </div>
      </Panel>
    </div>
  )
}

/* -------------------------------- Audit log ------------------------------- */
export function PA_AuditTab() {
  return (
    <div className="space-y-6">
      <PageHeading title="Audit log" description="An immutable record of every consequential action across the network." />
      <Panel>
        <ol className="relative space-y-5 border-l border-border pl-6">
          {auditLog.map((e) => (
            <li key={e.id} className="relative">
              <span className="absolute -left-[27px] top-1 h-2.5 w-2.5 rounded-full bg-signal" />
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm">{e.action}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{e.time}</span>
              </div>
              <div className="mt-0.5 text-xs font-medium text-muted-foreground">{e.actor}</div>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  )
}

/* --------------------------------- Reports -------------------------------- */
export function PA_ReportsTab() {
  const peak = Math.max(...platformReports.membershipGrowth.map((m) => m.members))
  return (
    <div className="space-y-6">
      <PageHeading title="Reports" description="Network health at a glance — growth, liquidity, and resilience." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Credits issued" value={platformReports.creditsIssued.toLocaleString()} suffix="cr" tone="signal" />
        <StatCard label="Credits redeemed" value={platformReports.creditsRedeemed.toLocaleString()} suffix="cr" />
        <StatCard label="Aggregate resilience" value={networkStats.resilienceLevel} suffix="%" hint="Demand coverable in a 30-day closure" />
      </div>
      <Panel title="Membership growth" description="Member companies over the last 6 months">
        <div className="flex items-end gap-3 pt-2" style={{ height: 180 }}>
          {platformReports.membershipGrowth.map((m) => (
            <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t bg-signal/80"
                  style={{ height: `${(m.members / peak) * 100}%` }}
                  aria-label={`${m.month}: ${m.members} members`}
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-foreground">{m.members}</span>
              <span className="text-xs text-muted-foreground">{m.month}</span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  )
}
