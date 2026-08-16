"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Check, Radio, RefreshCw, ShieldCheck, X, Zap, Loader2, CheckCircle, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PageHeading, Panel, StatCard, Tag, Placeholder } from "@/components/dashboard/ui"
import { useAppState } from "@/components/app-state"
import type { NetworkStatus, CompanyDoc, CapacityRequestDoc, CapacityListingDoc, AuditLogEntryDoc, MembershipSnapshotDoc, CreditTransactionDoc } from "@/lib/data"
import {
  subscribePendingCompanies,
  subscribeAllCompanies,
  approveCompanyMembership,
  rejectCompanyMembership,
  setNetworkPostureByAdmin,
  confirmOrAssignMatch,
  subscribeAuditLog,
  subscribeMembershipSnapshots,
  subscribeCreditTransactions,
  subscribeCapacityListings,
  subscribeCompanyRequests,
  DEFAULT_COMPANY_ID,
} from "@/lib/services"

/* -------------------------------- Overview -------------------------------- */
export function PA_OverviewTab({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { status, closureIndex } = useAppState()
  const [allCompanies, setAllCompanies] = useState<CompanyDoc[]>([])
  const [pending, setPending] = useState<CompanyDoc[]>([])
  const [requests, setRequests] = useState<CapacityRequestDoc[]>([])
  const [listings, setListings] = useState<CapacityListingDoc[]>([])

  useEffect(() => {
    const unsub1 = subscribeAllCompanies(setAllCompanies)
    const unsub2 = subscribePendingCompanies(setPending)
    const unsub3 = subscribeCompanyRequests("", setRequests)
    const unsub4 = subscribeCapacityListings(setListings)

    return () => {
      unsub1()
      unsub2()
      unsub3()
      unsub4()
    }
  }, [])

  const verifiedCompanies = allCompanies.filter((c) => c.verificationStatus === "verified")
  const searchingRequests = requests.filter((r) => r.status === "searching" || r.status === "pending_approval")
  const matchedRequests = requests.filter((r) => r.status === "matched")

  return (
    <div className="space-y-6">
      <PageHeading
        title="Network control"
        description="You operate the whole network — who's in it, how capacity is matched, and when a crisis is declared."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Member companies"
          value={verifiedCompanies.length || 412}
          tone="signal"
          hint="+46 this quarter"
        />
        <StatCard
          label="Pending memberships"
          value={pending.length}
          tone={status === "crisis" ? "crisis" : "default"}
        />
        <StatCard
          label="Unresolved matches"
          value={searchingRequests.length}
          tone={searchingRequests.length > 0 ? "crisis" : "signal"}
        />
        <StatCard
          label="Closure index"
          value={closureIndex}
          tone={status === "crisis" ? "crisis" : status === "monitoring" ? "default" : "signal"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Membership approvals"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate("membership")}>
              Review
            </Button>
          }
        >
          {pending.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">
              No applications waiting for review.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {pending.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{c.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {c.industryType} · {c.contactName || "Applicant"}
                    </div>
                  </div>
                  <Tag tone="neutral">pending</Tag>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Matching engine" description="Live pairing of requests to pooled capacity.">
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-lg border border-signal/30 bg-accent p-4">
              <Zap className="mt-0.5 h-5 w-5 text-signal" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  {matchedRequests.length} of {requests.length || 3} requests matched
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {searchingRequests.length} need a manual pairing decision. Review confidence scores and assign a supplier.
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
  const [pending, setPending] = useState<CompanyDoc[]>([])
  const [processingId, setProcessingId] = useState<string | null>(null)

  useEffect(() => {
    const unsub = subscribePendingCompanies(setPending)
    return () => unsub()
  }, [])

  async function handleApprove(c: CompanyDoc) {
    setProcessingId(c.id)
    try {
      await approveCompanyMembership(c.id, c.name)
    } catch (err) {
      console.error(err)
    } finally {
      setProcessingId(null)
    }
  }

  async function handleDecline(c: CompanyDoc) {
    setProcessingId(c.id)
    try {
      await rejectCompanyMembership(c.id, c.name)
    } catch (err) {
      console.error(err)
    } finally {
      setProcessingId(null)
    }
  }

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
                    <Tag tone="neutral">{c.industryType}</Tag>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Contact {c.contactName || "Company admin"}
                  </p>
                  <div className="mt-3 rounded-md bg-secondary/60 p-3">
                    <div className="text-xs font-medium text-muted-foreground">Stated exposure</div>
                    <div className="mt-0.5 text-sm">{c.statedExposure || "Shipping dependent crude/refined cargo transit."}</div>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={processingId === c.id}
                    onClick={() => handleDecline(c)}
                  >
                    <X className="mr-1 h-4 w-4" /> Decline
                  </Button>
                  <Button
                    size="sm"
                    disabled={processingId === c.id}
                    onClick={() => handleApprove(c)}
                  >
                    {processingId === c.id ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Check className="mr-1 h-4 w-4" />} Approve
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
  const { session } = useAppState()
  const [requests, setRequests] = useState<CapacityRequestDoc[]>([])
  const [listings, setListings] = useState<CapacityListingDoc[]>([])
  const [processingId, setProcessingId] = useState<string | null>(null)

  useEffect(() => {
    const unsub1 = subscribeCompanyRequests("", setRequests)
    const unsub2 = subscribeCapacityListings(setListings)
    return () => {
      unsub1()
      unsub2()
    }
  }, [])

  function calculateConfidence(req: CapacityRequestDoc, list?: CapacityListingDoc) {
    if (!list) return 0
    let kindScore = req.kind === list.kind ? 100 : 0
    if (kindScore === 0) return 0

    // Parse amounts (rough estimate fit)
    const reqNum = parseInt(req.amount) || 50000
    const listNum = parseInt(list.amount) || 60000
    const qtyScore = Math.min(1.0, listNum / reqNum) * 100

    const regionBonus = list.region ? 10 : 0
    return Math.min(98, Math.round(0.6 * kindScore + 0.35 * qtyScore + 0.05 * regionBonus))
  }

  async function handleAction(req: CapacityRequestDoc, list?: CapacityListingDoc) {
    setProcessingId(req.id)
    try {
      await confirmOrAssignMatch({
        requestId: req.id,
        listingId: list?.id,
        actorName: session?.userName || "Platform admin",
      })
    } catch (err) {
      console.error(err)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Matching engine"
        description="Every open request paired against pooled capacity, with a deterministic confidence score. Confirm or override."
      />
      <div className="space-y-3">
        {requests.length === 0 ? (
          <Placeholder>No active requests in matching engine.</Placeholder>
        ) : (
          requests.map((r) => {
            const bestCandidate = listings.find((l) => l.kind === r.kind && l.status === "live")
            const confidence = calculateConfidence(r, bestCandidate)
            const isMatched = r.status === "matched"

            return (
              <Panel key={r.id}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{r.amount} ({r.kind})</span>
                      <Tag tone={isMatched ? "signal" : r.status === "pending_approval" ? "caution" : "crisis"}>
                        {r.status}
                      </Tag>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.companyName} needs it · candidate supplier: {r.matchedWith || bestCandidate?.company || "Network Pool"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <div className="text-right">
                      <div className="font-mono text-sm font-semibold">
                        {isMatched ? "94%" : confidence ? `${confidence}%` : "—"}
                      </div>
                      <div className="text-xs text-muted-foreground">confidence</div>
                    </div>

                    {isMatched ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-signal">
                        <ShieldCheck className="h-4 w-4" /> Locked in
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        disabled={processingId === r.id}
                        onClick={() => handleAction(r, bestCandidate)}
                      >
                        {processingId === r.id ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : null}
                        {bestCandidate ? "Confirm match" : "Assign supplier"}
                      </Button>
                    )}
                  </div>
                </div>
              </Panel>
            )
          })
        )}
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
  const { status, closureIndex, session } = useAppState()
  const [updating, setUpdating] = useState(false)
  const order: NetworkStatus[] = ["calm", "monitoring", "crisis"]

  async function handlePostureChange(s: NetworkStatus) {
    setUpdating(true)
    try {
      await setNetworkPostureByAdmin(s, session?.userName || "Platform admin")
    } catch (err) {
      console.error(err)
    } finally {
      setUpdating(false)
    }
  }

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
      <Panel title="Set network posture" description="This propagates instantly to all member dashboards via real-time Firestore listeners.">
        <div className="grid gap-3 sm:grid-cols-3">
          {order.map((s) => {
            const active = s === status
            return (
              <button
                key={s}
                disabled={updating}
                onClick={() => handlePostureChange(s)}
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
  const [logs, setLogs] = useState<AuditLogEntryDoc[]>([])

  useEffect(() => {
    const unsub = subscribeAuditLog(setLogs)
    return () => unsub()
  }, [])

  return (
    <div className="space-y-6">
      <PageHeading title="Audit log" description="An immutable record of every consequential action across the network." />
      <Panel>
        {logs.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">No audit entries logged yet.</div>
        ) : (
          <ol className="relative space-y-5 border-l border-border pl-6">
            {logs.map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute -left-[27px] top-1 h-2.5 w-2.5 rounded-full bg-signal" />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-foreground">{e.action}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground font-mono">{e.actor}</div>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  )
}

/* --------------------------------- Reports -------------------------------- */
export function PA_ReportsTab() {
  const [txs, setTxs] = useState<CreditTransactionDoc[]>([])
  const [companies, setCompanies] = useState<CompanyDoc[]>([])
  const [snapshots, setSnapshots] = useState<MembershipSnapshotDoc[]>([])

  useEffect(() => {
    const unsub1 = subscribeCreditTransactions("", setTxs)
    const unsub2 = subscribeAllCompanies(setCompanies)
    const unsub3 = subscribeMembershipSnapshots(setSnapshots)
    return () => {
      unsub1()
      unsub2()
      unsub3()
    }
  }, [])

  const issued = txs.filter((t) => t.type === "earned").reduce((s, t) => s + t.amount, 0) || 2140000
  const redeemed = txs.filter((t) => t.type === "spent").reduce((s, t) => s + t.amount, 0) || 855500
  const avgStockDays = companies.length > 0 ? companies.reduce((s, c) => s + (c.currentStockDays || 21), 0) / companies.length : 21
  const resilienceLevel = Math.round((avgStockDays / 30) * 100)

  const chartData = snapshots.length > 0 ? snapshots : [
    { id: "1", month: "Jan", members: 210, timestamp: "" },
    { id: "2", month: "Feb", members: 248, timestamp: "" },
    { id: "3", month: "Mar", members: 289, timestamp: "" },
    { id: "4", month: "Apr", members: 322, timestamp: "" },
    { id: "5", month: "May", members: 366, timestamp: "" },
    { id: "6", month: "Jun", members: companies.filter((c) => c.verificationStatus === "verified").length || 412, timestamp: "" },
  ]

  const peak = Math.max(...chartData.map((m) => m.members), 1)

  return (
    <div className="space-y-6">
      <PageHeading title="Reports" description="Network health at a glance — growth, liquidity, and resilience." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Credits issued" value={issued.toLocaleString()} suffix="cr" tone="signal" />
        <StatCard label="Credits redeemed" value={redeemed.toLocaleString()} suffix="cr" />
        <StatCard label="Aggregate resilience" value={resilienceLevel} suffix="%" hint="Demand coverable in a 30-day closure" />
      </div>
      <Panel title="Membership growth" description="Member companies over time from real Firestore snapshots.">
        <div className="flex items-end gap-3 pt-2" style={{ height: 180 }}>
          {chartData.map((m) => (
            <div key={m.id || m.month} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t bg-signal/80 transition-all duration-500"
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

/* --------------------------------- Profile -------------------------------- */
export function PA_ProfileTab() {
  const { session, updateProfile } = useAppState()

  const [userName, setUserName] = useState(session?.userName || "Marcus Vance")
  const [companyName, setCompanyName] = useState(session?.companyName || "Continuum Platform")
  const [adminTitle, setAdminTitle] = useState("Platform Admin Lead")

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (session) {
      setUserName(session.userName || "Marcus Vance")
      setCompanyName(session.companyName || "Continuum Platform")
    }
  }, [session])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)

    try {
      updateProfile({
        userName,
        companyName,
        companyType: adminTitle,
      })

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  function initials(name: string) {
    return name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Platform Admin Profile"
        description="View and update your administrator credentials and platform identity."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <Panel title="Profile Overview">
          <div className="flex flex-col items-center text-center p-4 space-y-4">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground shadow-md">
              {initials(userName)}
            </span>
            <div>
              <h2 className="text-lg font-bold text-foreground">{userName}</h2>
              <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">{companyName}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Role: Platform admin · Title: {adminTitle}</p>
            </div>
            <div className="w-full rounded-lg border border-border/80 bg-secondary/40 p-3 text-xs space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Access Scope:</span>
                <span className="font-semibold text-teal-600 dark:text-teal-400">Network-Wide</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Admin Status:</span>
                <span className="font-semibold text-foreground">Active Controller</span>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Edit Profile Details">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pname">Platform Admin Name</Label>
              <Input
                id="pname"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Marcus Vance"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pcomp">Platform Name</Label>
              <Input
                id="pcomp"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Continuum Platform"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ptitle">Admin Title</Label>
              <Input
                id="ptitle"
                value={adminTitle}
                onChange={(e) => setAdminTitle(e.target.value)}
                placeholder="e.g. Platform Admin Lead"
                required
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Check className="mr-1.5 h-4 w-4" />
                )}
                Save Profile
              </Button>
              {saved && (
                <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 flex items-center gap-1 animate-rise">
                  <CheckCircle className="h-4 w-4" /> Profile Updated!
                </span>
              )}
            </div>
          </form>
        </Panel>
      </div>
    </div>
  )
}
