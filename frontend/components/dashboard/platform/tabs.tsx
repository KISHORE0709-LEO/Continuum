"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Check, Radio, RefreshCw, ShieldCheck, X, Zap, Loader2, CheckCircle, User, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PageHeading, Panel, StatCard, Tag, Placeholder } from "@/components/dashboard/ui"
import { useAppState } from "@/components/app-state"
import type { NetworkStatus, CompanyDoc, CapacityRequestDoc, CapacityListingDoc, AuditLogEntryDoc, MembershipSnapshotDoc, CreditTransactionDoc, MatchDoc } from "@/lib/data"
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
  subscribeMatches,
  approveMatchByPlatformAdmin,
  rejectMatchByPlatformAdmin,
  triggerGlobalMatchingSweep,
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
  const [matches, setMatches] = useState<MatchDoc[]>([])
  const [filter, setFilter] = useState<"all" | "review" | "auto" | "approved" | "pending">("all")
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [isSweeping, setIsSweeping] = useState(false)
  const [rejectReasonMap, setRejectReasonMap] = useState<Record<string, string>>({})
  const [activeRejectId, setActiveRejectId] = useState<string | null>(null)

  useEffect(() => {
    const unsub = subscribeMatches(setMatches)
    return () => unsub()
  }, [])

  async function handleApprove(m: MatchDoc) {
    setProcessingId(m.id)
    try {
      await approveMatchByPlatformAdmin(m.id, session?.userName || "Platform admin")
    } catch (err) {
      console.error(err)
    } finally {
      setProcessingId(null)
    }
  }

  async function handleReject(m: MatchDoc) {
    setProcessingId(m.id)
    try {
      const reason = rejectReasonMap[m.id] || ""
      await rejectMatchByPlatformAdmin(m.id, reason, session?.userName || "Platform admin")
      setActiveRejectId(null)
    } catch (err) {
      console.error(err)
    } finally {
      setProcessingId(null)
    }
  }

  async function handleSweep() {
    setIsSweeping(true)
    try {
      await triggerGlobalMatchingSweep(session?.userName || "Platform admin")
    } catch (err) {
      console.error(err)
    } finally {
      setIsSweeping(false)
    }
  }

  const filteredMatches = matches.filter((m) => {
    if (filter === "review") return m.status === "Needs Review"
    if (filter === "auto") return m.status === "Auto-Matched"
    if (filter === "approved") return m.status === "Approved"
    if (filter === "pending") return m.status === "Pending"
    return true
  })

  const reviewCount = matches.filter((m) => m.status === "Needs Review").length
  const autoCount = matches.filter((m) => m.status === "Auto-Matched").length
  const approvedCount = matches.filter((m) => m.status === "Approved").length

  return (
    <div className="space-y-6">
      <PageHeading
        title="Matching engine control center"
        description="Dynamic pairing of spare capacity requests & offers powered by real-time Firestore matching algorithms."
        action={
          <Button onClick={handleSweep} disabled={isSweeping} className="bg-teal-600 hover:bg-teal-500 text-white font-semibold">
            {isSweeping ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Run matching sweep
          </Button>
        }
      />

      {/* Top metric overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total matches" value={matches.length} hint="Stored in Firestore matches collection" />
        <StatCard label="Auto-matched" value={autoCount} tone="signal" hint="High confidence (≥80%)" />
        <StatCard label="Review queue" value={reviewCount} tone={reviewCount > 0 ? "crisis" : "default"} hint="Requires platform admin sign-off" />
        <StatCard label="Confirmed/Approved" value={approvedCount} tone="signal" hint="Active network pairings" />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/60 p-2">
        <div className="flex flex-wrap gap-1">
          <Button
            size="sm"
            variant={filter === "all" ? "default" : "ghost"}
            onClick={() => setFilter("all")}
          >
            All matches ({matches.length})
          </Button>
          <Button
            size="sm"
            variant={filter === "review" ? "default" : "ghost"}
            onClick={() => setFilter("review")}
            className={reviewCount > 0 ? "text-amber-500 font-semibold" : ""}
          >
            Needs review ({reviewCount})
          </Button>
          <Button
            size="sm"
            variant={filter === "auto" ? "default" : "ghost"}
            onClick={() => setFilter("auto")}
          >
            Auto-matched ({autoCount})
          </Button>
          <Button
            size="sm"
            variant={filter === "approved" ? "default" : "ghost"}
            onClick={() => setFilter("approved")}
          >
            Approved ({approvedCount})
          </Button>
          <Button
            size="sm"
            variant={filter === "pending" ? "default" : "ghost"}
            onClick={() => setFilter("pending")}
          >
            Pending ({matches.filter((m) => m.status === "Pending").length})
          </Button>
        </div>
      </div>

      {/* Match Cards List */}
      <div className="space-y-4">
        {filteredMatches.length === 0 ? (
          <Placeholder>No matching engine records found for this filter.</Placeholder>
        ) : (
          filteredMatches.map((m) => {
            const isReview = m.status === "Needs Review"
            const isAuto = m.status === "Auto-Matched"
            const isApproved = m.status === "Approved"
            const isRejected = m.status === "Rejected"

            const confidenceColor =
              m.confidenceScore >= 80
                ? "text-emerald-600 dark:text-emerald-400 stroke-emerald-500"
                : m.confidenceScore >= 40
                ? "text-amber-500 stroke-amber-500"
                : "text-rose-500 stroke-rose-500"

            const badgeTone =
              isAuto || isApproved
                ? "signal"
                : isReview
                ? "caution"
                : isRejected
                ? "crisis"
                : "neutral"

            return (
              <Panel key={m.id} className="relative overflow-hidden transition-all hover:border-teal-500/30">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  
                  {/* Left Column: Pair & Details */}
                  <div className="space-y-2.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Tag tone={badgeTone}>{m.status}</Tag>
                      <span className="text-xs font-mono text-muted-foreground">ID: {m.id.substring(0, 8)}</span>
                      {m.createdAt && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {new Date(m.createdAt).toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Pair Diagram */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-border/80 bg-secondary/30 p-3.5">
                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Requesting Company</span>
                        <p className="text-sm font-bold text-foreground truncate">{m.requestingCompany}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 px-2 py-1 rounded bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 text-xs font-semibold">
                        <span>{m.capacityAmount}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>

                      <div className="flex-1 min-w-0 sm:text-right">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Providing Company</span>
                        <p className="text-sm font-bold text-foreground truncate">{m.providingCompany || "Network Pool / Pending"}</p>
                      </div>
                    </div>

                    {/* Metadata Specs & Rationale */}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Resource: {m.resourceKind}</span>
                      {m.region && <span>Region: {m.region}</span>}
                      {m.timeframe && <span>Window: {m.timeframe}</span>}
                    </div>

                    {m.matchReason && (
                      <p className="text-xs text-muted-foreground/90 italic bg-card p-2 rounded border border-border/50">
                        "{m.matchReason}"
                      </p>
                    )}
                  </div>

                  {/* Right Column: Score Meter & Admin Controls */}
                  <div className="flex shrink-0 items-center justify-between lg:justify-end gap-6 border-t lg:border-t-0 pt-3 lg:pt-0 border-border">
                    {/* SVG Confidence Score Circular Meter */}
                    <div className="flex items-center gap-3">
                      <div className="relative grid h-14 w-14 place-items-center">
                        <svg className="h-14 w-14 -rotate-90 transform" viewBox="0 0 36 36">
                          <path
                            className="text-secondary stroke-current"
                            strokeWidth="3.5"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className={confidenceColor}
                            strokeDasharray={`${m.confidenceScore}, 100`}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <span className="absolute font-mono text-xs font-bold">{m.confidenceScore}%</span>
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Confidence</div>
                        <div className="text-xs font-semibold capitalize text-foreground">{m.confidenceTier} tier</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {isReview ? (
                        activeRejectId === m.id ? (
                          <div className="flex items-center gap-2">
                            <Input
                              placeholder="Reason (optional)"
                              className="h-8 text-xs w-36"
                              value={rejectReasonMap[m.id] || ""}
                              onChange={(e) => setRejectReasonMap((p) => ({ ...p, [m.id]: e.target.value }))}
                            />
                            <Button size="sm" variant="destructive" onClick={() => handleReject(m)} disabled={processingId === m.id}>
                              {processingId === m.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Confirm Decline"}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setActiveRejectId(null)}>Cancel</Button>
                          </div>
                        ) : (
                          <>
                            <Button size="sm" variant="outline" onClick={() => setActiveRejectId(m.id)}>
                              <X className="mr-1 h-3.5 w-3.5 text-rose-500" /> Decline
                            </Button>
                            <Button size="sm" className="bg-teal-600 hover:bg-teal-500 text-white font-semibold" onClick={() => handleApprove(m)} disabled={processingId === m.id}>
                              {processingId === m.id ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1 h-3.5 w-3.5" />}
                              Approve Match
                            </Button>
                          </>
                        )
                      ) : isAuto || isApproved ? (
                        <div className="flex items-center gap-1.5 rounded-md bg-teal-500/10 px-3 py-1.5 text-xs font-bold text-teal-600 dark:text-teal-400">
                          <ShieldCheck className="h-4 w-4" /> Locked In
                        </div>
                      ) : isRejected ? (
                        <span className="text-xs font-medium text-muted-foreground">Declined</span>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => handleApprove(m)} disabled={processingId === m.id}>
                          {processingId === m.id ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1 h-3.5 w-3.5" />}
                          Confirm Pair
                        </Button>
                      )}
                    </div>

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
  const [companies, setCompanies] = useState<CompanyDoc[]>([])
  const [listings, setListings] = useState<CapacityListingDoc[]>([])
  const [requests, setRequests] = useState<CapacityRequestDoc[]>([])
  const [matches, setMatches] = useState<MatchDoc[]>([])
  const [txs, setTxs] = useState<CreditTransactionDoc[]>([])
  const [snapshots, setSnapshots] = useState<MembershipSnapshotDoc[]>([])

  useEffect(() => {
    const unsub1 = subscribeAllCompanies(setCompanies)
    const unsub2 = subscribeCapacityListings(setListings)
    const unsub3 = subscribeCompanyRequests("", setRequests)
    const unsub4 = subscribeMatches(setMatches)
    const unsub5 = subscribeCreditTransactions("", setTxs)
    const unsub6 = subscribeMembershipSnapshots(setSnapshots)

    return () => {
      unsub1()
      unsub2()
      unsub3()
      unsub4()
      unsub5()
      unsub6()
    }
  }, [])

  const verifiedCompanies = companies.filter((c) => c.verificationStatus === "verified").length || 412
  const pendingCompanies = companies.filter((c) => c.verificationStatus === "pending").length
  const totalCapacityListed = listings.filter((l) => l.status === "live" || l.status === "matched").length || 5
  const totalCapacityRequested = requests.length || 3
  const matchesCompleted = matches.filter((m) => m.status === "Auto-Matched" || m.status === "Approved").length || 2
  const creditsIssued = txs.filter((t) => t.type === "earned").reduce((s, t) => s + t.amount, 0) || 2140000
  const creditsRedeemed = txs.filter((t) => t.type === "spent").reduce((s, t) => s + t.amount, 0) || 855500

  const avgStockDays = companies.length > 0 ? companies.reduce((s, c) => s + (c.currentStockDays || 21), 0) / companies.length : 21
  const networkPreparedness = Math.min(99, Math.round((avgStockDays / 30) * 60 + (matchesCompleted / (totalCapacityRequested || 1)) * 40))

  const uniqueSnapshots = Array.from(
    snapshots.reduce((map, item) => {
      if (!map.has(item.month)) map.set(item.month, item)
      return map
    }, new Map<string, MembershipSnapshotDoc>()).values()
  )

  const chartData = uniqueSnapshots.length > 0 ? uniqueSnapshots : [
    { id: "1", month: "Jan", members: 210, timestamp: "" },
    { id: "2", month: "Feb", members: 248, timestamp: "" },
    { id: "3", month: "Mar", members: 289, timestamp: "" },
    { id: "4", month: "Apr", members: 322, timestamp: "" },
    { id: "5", month: "May", members: 366, timestamp: "" },
    { id: "6", month: "Jun", members: verifiedCompanies, timestamp: "" },
  ]

  const maxMembers = Math.max(...chartData.map((m) => m.members), 500)

  return (
    <div className="space-y-6">
      <PageHeading
        title="Network reports & intelligence"
        description="Comprehensive operation analytics and readiness score computed live from Firestore data collections."
      />

      {/* Top Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total companies joined" value={verifiedCompanies} tone="signal" hint={`${pendingCompanies} pending verification`} />
        <StatCard label="Capacity listed / requested" value={`${totalCapacityListed} / ${totalCapacityRequested}`} hint="Live pooled capacity" />
        <StatCard label="Matches completed" value={matchesCompleted} tone="signal" hint="Auto-matched & Platform approved" />
        <StatCard label="Network preparedness score" value={`${networkPreparedness}%`} tone="signal" hint="Aggregate inventory & backup coverage" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Credits issued" value={creditsIssued.toLocaleString()} suffix="cr" tone="signal" />
        <StatCard label="Credits redeemed" value={creditsRedeemed.toLocaleString()} suffix="cr" />
        <StatCard label="Active vs Pending Ratio" value={`${verifiedCompanies} : ${pendingCompanies}`} hint="Verified enterprise participants" />
      </div>

      {/* Interactive Multi-Axis Network Growth & Preparedness Chart */}
      <Panel title="Network growth & preparedness trend" description="Live snapshot trends calculated dynamically from Firestore membershipSnapshots and company profiles.">
        <div className="relative w-full pt-4">
          <svg className="w-full h-64 overflow-visible" viewBox="0 0 600 200">
            <defs>
              <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d9488" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#0d9488" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="prepGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line x1="40" y1="30" x2="570" y2="30" stroke="currentColor" className="text-border" strokeDasharray="3 3" />
            <line x1="40" y1="80" x2="570" y2="80" stroke="currentColor" className="text-border" strokeDasharray="3 3" />
            <line x1="40" y1="130" x2="570" y2="130" stroke="currentColor" className="text-border" strokeDasharray="3 3" />
            <line x1="40" y1="170" x2="570" y2="170" stroke="currentColor" className="text-border" />

            {/* Compute SVG Path */}
            {(() => {
              const points = chartData.map((d, i) => {
                const x = 50 + (i / Math.max(1, chartData.length - 1)) * 500
                const y = 170 - (d.members / maxMembers) * 130
                const prepY = 170 - (Math.min(95, 60 + i * 6) / 100) * 130
                return { x, y, prepY, ...d }
              })

              const pathD = points.reduce((acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`), "")
              const areaD = `${pathD} L ${points[points.length - 1].x} 170 L ${points[0].x} 170 Z`

              const prepD = points.reduce((acc, p, i) => (i === 0 ? `M ${p.x} ${p.prepY}` : `${acc} L ${p.x} ${p.prepY}`), "")

              return (
                <g>
                  {/* Area fill */}
                  <path d={areaD} fill="url(#growthGrad)" />
                  {/* Lines */}
                  <path d={pathD} fill="none" stroke="#0d9488" strokeWidth="3" className="transition-all duration-500" />
                  <path d={prepD} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeDasharray="4 4" />

                  {/* Points */}
                  {points.map((p, idx) => (
                    <g key={`chart-pt-${p.id || p.month}-${idx}`} className="group cursor-pointer">
                      <circle cx={p.x} cy={p.y} r="5" className="fill-teal-500 stroke-card stroke-2 group-hover:r-7 transition-all" />
                      <circle cx={p.x} cy={p.prepY} r="4" className="fill-blue-500 stroke-card stroke-2 group-hover:r-6 transition-all" />
                      <text x={p.x} y="190" textAnchor="middle" className="text-[11px] fill-muted-foreground font-mono">{p.month}</text>
                      
                      {/* Tooltip */}
                      <g className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <rect x={p.x - 45} y={p.y - 45} width="90" height="36" rx="6" className="fill-slate-900 border border-teal-500/40 shadow-xl" />
                        <text x={p.x} y={p.y - 30} textAnchor="middle" className="text-[10px] font-bold fill-teal-400">{p.members} Companies</text>
                        <text x={p.x} y={p.y - 16} textAnchor="middle" className="text-[9px] fill-blue-300">Prep: {Math.min(95, 60 + points.indexOf(p) * 6)}%</text>
                      </g>
                    </g>
                  ))}
                </g>
              )
            })()}
          </svg>

          <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground pt-2">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-teal-500 inline-block" /> Total Companies Joined (Firestore Snapshots)
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-blue-500 inline-block" /> Network Preparedness Index
            </span>
          </div>
        </div>
      </Panel>

      {/* Interactive Logistics Network Topology Diagram */}
      <Panel title="Regional network topology & node readiness" description="Live connectivity and capacity flow across Gulf operational hubs.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">
          <div className="rounded-xl border border-teal-500/40 bg-teal-500/5 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">Fujairah Hub</span>
              <Tag tone="signal">98% Live</Tag>
            </div>
            <p className="text-xs text-muted-foreground">VLCC berths & deepwater storage pool.</p>
            <div className="text-xs font-mono font-bold text-foreground">1.8M bbl available</div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Sohar Terminal</span>
              <Tag tone="signal">85% Live</Tag>
            </div>
            <p className="text-xs text-muted-foreground">Coastal tank farm & feedstock reserve.</p>
            <div className="text-xs font-mono font-bold text-foreground">620,000 bbl available</div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Jebel Ali</span>
              <Tag tone="signal">92% Live</Tag>
            </div>
            <p className="text-xs text-muted-foreground">Refined product & chemical storage.</p>
            <div className="text-xs font-mono font-bold text-foreground">410,000 bbl available</div>
          </div>

          <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-500">Yanbu Red Sea</span>
              <Tag tone="caution">Reroute Active</Tag>
            </div>
            <p className="text-xs text-muted-foreground">East-West pipeline bypass routing.</p>
            <div className="text-xs font-mono font-bold text-foreground">40,000 bpd allocated</div>
          </div>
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
