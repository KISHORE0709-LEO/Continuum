"use client"

import { useEffect, useState } from "react"
import {
  BarChart3,
  CheckSquare,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Ship,
  Siren,
  Users,
} from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell"
import { Panel, StatCard } from "@/components/dashboard/ui"
import { Button } from "@/components/ui/button"
import { useAppState } from "@/components/app-state"
import {
  subscribeCompanyPendingApprovals,
  DEFAULT_COMPANY_ID,
} from "@/lib/services"
import {
  CA_ApprovalsTab,
  CA_BackupTab,
  CA_CapacityTab,
  CA_OverviewTab,
  CA_ReportsTab,
  CA_SettingsTab,
  CA_TeamTab,
} from "./tabs"

export function CompanyAdminDashboard() {
  const { status, session } = useAppState()
  const [active, setActive] = useState("overview")
  const [pendingCount, setPendingCount] = useState(0)

  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  useEffect(() => {
    if (status === "crisis") setActive("approvals")
  }, [status])

  useEffect(() => {
    const unsub = subscribeCompanyPendingApprovals(companyId, (items) => {
      setPendingCount(items.length)
    })
    return () => unsub()
  }, [companyId])

  const nav: NavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "approvals", label: "Approvals", icon: CheckSquare, essential: true, badge: pendingCount },
    { id: "team", label: "Team", icon: Users },
    { id: "capacity", label: "Company capacity", icon: Ship },
    { id: "backup", label: "Backup deals", icon: ShieldCheck },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ]

  const showCrisis = status === "crisis" && active === "approvals"

  return (
    <DashboardShell nav={nav} active={active} onSelect={setActive}>
      {showCrisis ? (
        <CompanyAdminCrisisView />
      ) : (
        <>
          {active === "overview" && <CA_OverviewTab onNavigate={setActive} />}
          {active === "approvals" && <CA_ApprovalsTab />}
          {active === "team" && <CA_TeamTab />}
          {active === "capacity" && <CA_CapacityTab />}
          {active === "backup" && <CA_BackupTab />}
          {active === "reports" && <CA_ReportsTab />}
          {active === "settings" && <CA_SettingsTab />}
        </>
      )}
    </DashboardShell>
  )
}

function CompanyAdminCrisisView() {
  const { session } = useAppState()
  const [confirmed, setConfirmed] = useState<string[]>([])
  const activations = [
    { id: "act-1", detail: "1 × Suezmax slot — Northwind Shipping", member: "Requested by M. Haddad (R-768)" },
    { id: "act-2", detail: "40,000 bpd pipeline allocation — Habshan–Fujairah", member: "Standing backup deal B-49" },
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-rise">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-crisis/15 px-3 py-1 text-xs font-medium text-crisis">
          <Siren className="h-3.5 w-3.5" /> Action required — confirm activations
        </span>
        <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight">
          Two matched activations need your confirmation for {session?.companyName || "Delta Refining"}.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-pretty text-muted-foreground">
          The network already secured these before the market moved. Confirm each one to lock it in for
          your team. Everything else can wait.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Activations to confirm" value={activations.length - confirmed.length} tone="crisis" />
        <StatCard label="Members affected" value={2} />
        <StatCard label="Deals auto-triggered" value={2} tone="signal" />
      </div>

      <Panel title="Confirm activations">
        <ul className="space-y-3">
          {activations.map((a) => {
            const done = confirmed.includes(a.id)
            return (
              <li
                key={a.id}
                className={`flex items-center justify-between gap-3 rounded-lg border p-4 ${
                  done ? "border-signal/30 bg-accent" : "border-crisis/30 bg-crisis/5"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium">{a.detail}</div>
                  <div className="text-xs text-muted-foreground">{a.member}</div>
                </div>
                {done ? (
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-signal">
                    <ShieldCheck className="h-4 w-4" /> Confirmed
                  </span>
                ) : (
                  <Button size="sm" className="shrink-0" onClick={() => setConfirmed((p) => [...p, a.id])}>
                    Confirm activation
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </Panel>
    </div>
  )
}
