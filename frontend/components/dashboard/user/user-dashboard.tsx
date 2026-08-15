"use client"

import { useEffect, useState } from "react"
import {
  Bell,
  LayoutDashboard,
  LifeBuoy,
  Map,
  Ship,
  ShieldCheck,
  Siren,
  Search,
  Users,
} from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell"
import { Panel, StatCard } from "@/components/dashboard/ui"
import { useAppState } from "@/components/app-state"
import {
  BackupTab,
  GroupTab,
  NotificationsTab,
  OverviewTab,
  PoolTab,
  RehearsalTab,
  RequestTab,
  RoutesTab,
} from "./tabs"

const nav: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, essential: true },
  { id: "pool", label: "Capacity pool", icon: Ship },
  { id: "request", label: "Request capacity", icon: Search },
  { id: "routes", label: "Route finder", icon: Map },
  { id: "group", label: "Group booking", icon: Users },
  { id: "backup", label: "Backup deals", icon: ShieldCheck },
  { id: "rehearsal", label: "Crisis rehearsal", icon: LifeBuoy },
  { id: "notifications", label: "Notifications", icon: Bell, badge: 2 },
]

export function UserDashboard() {
  const { status } = useAppState()
  const [active, setActive] = useState("overview")

  useEffect(() => {
    if (status === "crisis") setActive("overview")
  }, [status])

  const showCrisis = status === "crisis" && active === "overview"

  return (
    <DashboardShell nav={nav} active={active} onSelect={setActive}>
      {showCrisis ? (
        <UserCrisisView />
      ) : (
        <>
          {active === "overview" && <OverviewTab onNavigate={setActive} />}
          {active === "pool" && <PoolTab />}
          {active === "request" && <RequestTab />}
          {active === "routes" && <RoutesTab />}
          {active === "group" && <GroupTab />}
          {active === "backup" && <BackupTab />}
          {active === "rehearsal" && <RehearsalTab />}
          {active === "notifications" && <NotificationsTab />}
        </>
      )}
    </DashboardShell>
  )
}

function UserCrisisView() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-rise">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-crisis/15 px-3 py-1 text-xs font-medium text-crisis">
          <Siren className="h-3.5 w-3.5" /> Strait closure in effect
        </span>
        <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight">
          Your capacity is being activated. There&apos;s nothing you need to do right now.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-pretty text-muted-foreground">
          The network matched your requests before the market could react. Your company admin is
          confirming activation on Delta Refining&apos;s behalf. Watch this screen — it will tell you
          the moment anything needs your attention.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Days of stock remaining" value={21} suffix="days" />
        <StatCard label="Matched capacity" value={2} suffix="of 3" tone="signal" />
        <StatCard label="Awaiting admin confirm" value={1} tone="crisis" />
      </div>

      <Panel title="Your matched capacity">
        <ul className="space-y-3">
          <li className="flex items-center justify-between rounded-lg border border-signal/30 bg-accent p-4">
            <div>
              <div className="text-sm font-medium">60,000 bbl storage — Asterix Utilities</div>
              <div className="text-xs text-muted-foreground">Request R-771 · confirmed and reserved</div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-signal">
              <ShieldCheck className="h-4 w-4" /> Secured
            </span>
          </li>
          <li className="flex items-center justify-between rounded-lg border border-crisis/30 bg-crisis/5 p-4">
            <div>
              <div className="text-sm font-medium">1 × Suezmax slot — Northwind Shipping</div>
              <div className="text-xs text-muted-foreground">Request R-768 · awaiting admin confirmation</div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-crisis">
              <Siren className="h-4 w-4 animate-status-pulse" /> Pending
            </span>
          </li>
        </ul>
      </Panel>
    </div>
  )
}
