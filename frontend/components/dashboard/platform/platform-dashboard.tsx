"use client"

import { useEffect, useState } from "react"
import {
  Activity,
  BarChart3,
  Building2,
  LayoutDashboard,
  ScrollText,
  Siren,
  Zap,
} from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell"
import { Panel, StatCard } from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import { useAppState } from "@/components/app-state"
import { matchPairs } from "@/lib/data"
import {
  PA_AuditTab,
  PA_MatchingTab,
  PA_MembershipTab,
  PA_OverviewTab,
  PA_ReportsTab,
  PA_StatusTab,
} from "./tabs"

const nav: NavItem[] = [
  { id: "overview", label: "Network control", icon: LayoutDashboard },
  { id: "membership", label: "Membership", icon: Building2, badge: 3 },
  { id: "matching", label: "Matching engine", icon: Zap, essential: true },
  { id: "status", label: "Network status", icon: Activity, essential: true },
  { id: "audit", label: "Audit log", icon: ScrollText },
  { id: "reports", label: "Reports", icon: BarChart3 },
]

export function PlatformAdminDashboard() {
  const { status } = useAppState()
  const [active, setActive] = useState("overview")

  useEffect(() => {
    if (status === "crisis") setActive("matching")
  }, [status])

  const showCrisis = status === "crisis" && active === "matching"

  return (
    <DashboardShell nav={nav} active={active} onSelect={setActive}>
      {showCrisis ? (
        <PlatformCrisisView onStandDown={() => setActive("status")} />
      ) : (
        <>
          {active === "overview" && <PA_OverviewTab onNavigate={setActive} />}
          {active === "membership" && <PA_MembershipTab />}
          {active === "matching" && <PA_MatchingTab />}
          {active === "status" && <PA_StatusTab />}
          {active === "audit" && <PA_AuditTab />}
          {active === "reports" && <PA_ReportsTab />}
        </>
      )}
    </DashboardShell>
  )
}

function PlatformCrisisView({ onStandDown }: { onStandDown: () => void }) {
  const [resolved, setResolved] = useState<string[]>([])
  const queue = matchPairs.filter((m) => m.state !== "matched")

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-rise">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-crisis/15 px-3 py-1 text-xs font-medium text-crisis">
          <Siren className="h-3.5 w-3.5" /> Crisis declared — clear the match queue
        </span>
        <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight">
          Resolve every unmatched request. The network is depending on you.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-pretty text-muted-foreground">
          Membership, reports and audit can wait. Right now the only thing that matters is pairing every
          open request to available capacity before stock runs down.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Requests in queue" value={queue.length - resolved.length} tone="crisis" />
        <StatCard label="Auto-matched" value={matchPairs.filter((m) => m.state === "matched").length} tone="signal" />
        <StatCard label="Members activated" value={412} />
      </div>

      <Panel title="Unresolved match queue">
        {queue.length - resolved.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-signal">
              <Zap className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium">Queue cleared. Every request is matched.</p>
            <Button size="sm" variant="outline" onClick={onStandDown}>Go to network status</Button>
          </div>
        ) : (
          <ul className="space-y-3">
            {queue
              .filter((m) => !resolved.includes(m.id))
              .map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 rounded-lg border border-crisis/30 bg-crisis/5 p-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{m.capacity}</div>
                    <div className="text-xs text-muted-foreground">{m.requester} · {m.request}</div>
                  </div>
                  <Button size="sm" className="shrink-0" onClick={() => setResolved((p) => [...p, m.id])}>
                    Resolve
                  </Button>
                </li>
              ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}
