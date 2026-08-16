"use client"

import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  LifeBuoy,
  Map,
  Ship,
  ShieldCheck,
  Siren,
  Search,
  Users,
  User,
  AlertCircle,
  CheckCircle,
} from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell"
import { Panel, StatCard } from "@/components/dashboard/ui"
import { useAppState } from "@/components/app-state"
import { Button } from "@/components/ui/button"
import {
  subscribeCompanyRequests,
  DEFAULT_COMPANY_ID,
  verifyCompany,
} from "@/lib/services"
import type { CapacityRequestDoc } from "@/lib/data"
import {
  BackupTab,
  GroupTab,
  NotificationsTab,
  OverviewTab,
  PoolTab,
  ProfileTab,
  RehearsalTab,
  RequestTab,
  RoutesTab,
} from "./tabs"

export function UserDashboard() {
  const { status, company, session } = useAppState()
  const [active, setActive] = useState("overview")

  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  useEffect(() => {
    if (status === "crisis") setActive("overview")
  }, [status])

  const nav: NavItem[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, essential: true },
    { id: "pool", label: "Capacity pool", icon: Ship },
    { id: "request", label: "Request capacity", icon: Search },
    { id: "routes", label: "Route finder", icon: Map },
    { id: "group", label: "Group booking", icon: Users },
    { id: "backup", label: "Backup deals", icon: ShieldCheck },
    { id: "rehearsal", label: "Crisis rehearsal", icon: LifeBuoy },
    { id: "profile", label: "Profile & settings", icon: User },
  ]

  const showCrisis = status === "crisis" && active === "overview"
  const isPendingVerification = company?.verificationStatus === "pending"

  return (
    <DashboardShell nav={nav} active={active} onSelect={setActive}>
      {/* Pending Verification Banner with Test Toggle */}
      {isPendingVerification && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-900 dark:text-amber-200 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="text-sm font-semibold">Verification Pending</p>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Your company profile is undergoing platform compliance review. Access to live capacity pooling will be restricted until verified.
              </p>
            </div>
          </div>
          <Button
            size="xs"
            className="self-start rounded-full bg-amber-600 px-3 text-white hover:bg-amber-700 md:self-auto"
            onClick={() => verifyCompany(companyId, "verified")}
          >
            <CheckCircle className="mr-1 h-3.5 w-3.5" /> Approve Verification (Test)
          </Button>
        </div>
      )}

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
          {active === "profile" && <ProfileTab />}
          {active === "notifications" && <NotificationsTab />}
        </>
      )}
    </DashboardShell>
  )
}

function UserCrisisView() {
  const { company, session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID
  const [requests, setRequests] = useState<CapacityRequestDoc[]>([])

  useEffect(() => {
    const unsub = subscribeCompanyRequests(companyId, setRequests)
    return () => unsub()
  }, [companyId])

  const stockDays = company?.currentStockDays ?? 21
  const matchedRequests = requests.filter((r) => r.status === "matched")
  const totalRequests = requests.length || 3
  const pendingConfirm = requests.filter((r) => r.status === "searching" || r.status === "pending_approval").length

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
          confirming activation on {session?.companyName || "Delta Refining Co."}&apos;s behalf. Watch this screen — it will tell you
          the moment anything needs your attention.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Days of stock remaining" value={stockDays} suffix="days" />
        <StatCard label="Matched capacity" value={matchedRequests.length} suffix={`of ${totalRequests}`} tone="signal" />
        <StatCard label="Awaiting admin confirm" value={pendingConfirm} tone="crisis" />
      </div>

      <Panel title="Your matched capacity">
        {matchedRequests.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            No matched capacity active yet. The matching engine is evaluating pool listings.
          </div>
        ) : (
          <ul className="space-y-3">
            {matchedRequests.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-lg border border-signal/30 bg-accent p-4">
                <div>
                  <div className="text-sm font-medium">{r.amount} — {r.kind}</div>
                  <div className="text-xs text-muted-foreground">Request {r.id.substring(0, 8)} · Matched with {r.matchedWith || "Network Pool"}</div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-signal">
                  <ShieldCheck className="h-4 w-4" /> Secured
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}
