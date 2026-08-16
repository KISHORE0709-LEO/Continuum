"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Check, ShieldCheck, Ship, Users, X, Loader2, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PageHeading, Panel, StatCard, Tag, CreditValue, Placeholder } from "@/components/dashboard/ui"
import { useAppState } from "@/components/app-state"
import {
  subscribeCompanyPendingApprovals,
  approveListingByAdmin,
  approveRequestByAdmin,
  declineItemByAdmin,
  subscribeCompanyTeam,
  inviteTeamMember,
  subscribeCapacityListings,
  subscribeBackupDeals,
  signBackupDeal,
  subscribeCreditTransactions,
  updateCompanySettings,
  DEFAULT_COMPANY_ID,
  type PendingApprovalItem,
} from "@/lib/services"
import type {
  CapacityListingDoc,
  BackupDealDoc,
  UserDoc,
  CreditTransactionDoc,
} from "@/lib/data"
import { industryTypes } from "@/lib/data"

/* -------------------------------- Overview -------------------------------- */
export function CA_OverviewTab({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { status, company, session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [pendingItems, setPendingItems] = useState<PendingApprovalItem[]>([])
  const [team, setTeam] = useState<UserDoc[]>([])
  const [listings, setListings] = useState<CapacityListingDoc[]>([])
  const [backupDeals, setBackupDeals] = useState<BackupDealDoc[]>([])

  useEffect(() => {
    const unsub1 = subscribeCompanyPendingApprovals(companyId, setPendingItems)
    const unsub2 = subscribeCompanyTeam(companyId, setTeam)
    const unsub3 = subscribeCapacityListings((all) => {
      setListings(all.filter((l) => l.companyId === companyId))
    })
    const unsub4 = subscribeBackupDeals(companyId, setBackupDeals)

    return () => {
      unsub1()
      unsub2()
      unsub3()
      unsub4()
    }
  }, [companyId])

  const activeMembers = team.filter((m) => m.status === "active").length
  const invitedMembers = team.filter((m) => m.status === "invited").length
  const liveListingsCount = listings.filter((l) => l.status === "live").length
  const signedDeals = backupDeals.filter((d) => d.signed).length
  const pendingDeals = backupDeals.filter((d) => !d.signed).length

  return (
    <div className="space-y-6">
      <PageHeading
        title={`${session?.companyName || "Delta Refining Co."} — company overview`}
        description="You manage this company's presence in the network: its people, its pooled capacity, and its commitments."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pending approvals"
          value={pendingItems.length}
          tone={status === "crisis" ? "crisis" : "default"}
          hint="Awaiting your sign-off"
        />
        <StatCard
          label="Team members"
          value={activeMembers}
          hint={`${invitedMembers} invitation${invitedMembers === 1 ? "" : "s"} out`}
        />
        <StatCard
          label="Live listings"
          value={liveListingsCount}
          tone="signal"
          hint="Pooled from this company"
        />
        <StatCard
          label="Credit balance"
          value={(company?.creditBalance ?? 24_850).toLocaleString()}
          suffix="cr"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Approvals waiting on you"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate("approvals")}>
              Review all
            </Button>
          }
        >
          {pendingItems.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">
              All caught up — no pending approvals.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {pendingItems.slice(0, 3).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{a.detail}</div>
                    <div className="text-xs text-muted-foreground">
                      Submitted by {a.submittedBy}
                    </div>
                  </div>
                  <Tag tone={a.type === "Commitment" ? "signal" : "neutral"}>{a.type}</Tag>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="This company's standing"
          description={`How ${session?.companyName || "Delta Refining"} is contributing to and drawing from the network.`}
        >
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-lg border border-signal/30 bg-accent p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-signal" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  {signedDeals} backup deal{signedDeals === 1 ? "" : "s"} signed
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Guaranteed supply and berth priority the moment the Strait closes.{" "}
                  {pendingDeals > 0
                    ? `${pendingDeals} more awaiting signature.`
                    : "All standing deals fully executed."}
                </p>
                <Button size="sm" className="mt-3" onClick={() => onNavigate("backup")}>
                  Review backup deals <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}

/* -------------------------------- Approvals ------------------------------- */
export function CA_ApprovalsTab() {
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [pendingItems, setPendingItems] = useState<PendingApprovalItem[]>([])
  const [declineReasonMap, setDeclineReasonMap] = useState<Record<string, string>>({})
  const [activeDeclineId, setActiveDeclineId] = useState<string | null>(null)
  const [decidedMap, setDecidedMap] = useState<Record<string, "approved" | "declined">>({})

  useEffect(() => {
    const unsub = subscribeCompanyPendingApprovals(companyId, setPendingItems)
    return () => unsub()
  }, [companyId])

  async function handleApprove(item: PendingApprovalItem) {
    if (item.collection === "listings") {
      await approveListingByAdmin(item.id, companyId)
    } else {
      await approveRequestByAdmin(item.id, companyId)
    }
    setDecidedMap((prev) => ({ ...prev, [item.id]: "approved" }))
  }

  async function handleDecline(item: PendingApprovalItem) {
    const reason = declineReasonMap[item.id] || ""
    await declineItemByAdmin(item.collection, item.id, companyId, reason)
    setDecidedMap((prev) => ({ ...prev, [item.id]: "declined" }))
    setActiveDeclineId(null)
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Approvals"
        description="Members propose commitments and requests. Nothing reaches the network until you approve it."
      />

      {pendingItems.length === 0 ? (
        <Placeholder>All caught up — no approvals waiting.</Placeholder>
      ) : (
        <div className="space-y-3">
          {pendingItems.map((a) => (
            <Panel key={a.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Tag tone={a.type === "Commitment" ? "signal" : "neutral"}>{a.type}</Tag>
                    <span className="text-xs text-muted-foreground font-mono">{a.id.substring(0, 8)}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium">{a.detail}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Submitted by {a.submittedBy}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {activeDeclineId === a.id ? (
                    <div className="flex items-center gap-2">
                      <Input
                        size={1}
                        placeholder="Reason (optional)"
                        className="h-8 text-xs w-44"
                        value={declineReasonMap[a.id] || ""}
                        onChange={(e) =>
                          setDeclineReasonMap((p) => ({ ...p, [a.id]: e.target.value }))
                        }
                      />
                      <Button size="sm" variant="destructive" onClick={() => handleDecline(a)}>
                        Confirm Decline
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setActiveDeclineId(null)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Button size="sm" variant="outline" onClick={() => setActiveDeclineId(a.id)}>
                        <X className="mr-1 h-4 w-4" /> Decline
                      </Button>
                      <Button size="sm" onClick={() => handleApprove(a)}>
                        <Check className="mr-1 h-4 w-4" /> Approve
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {Object.keys(decidedMap).length > 0 && (
        <Panel title="Recently decided in this session">
          <ul className="divide-y divide-border">
            {Object.entries(decidedMap).map(([id, decision]) => (
              <li key={id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <span className="text-sm font-mono text-muted-foreground">Item {id.substring(0, 8)}</span>
                <Tag tone={decision === "approved" ? "signal" : "crisis"}>{decision}</Tag>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}

/* ---------------------------------- Team ---------------------------------- */
export function CA_TeamTab() {
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [team, setTeam] = useState<UserDoc[]>([])
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [title, setTitle] = useState("Logistics analyst")
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const unsub = subscribeCompanyTeam(companyId, setTeam)
    return () => unsub()
  }, [companyId])

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !email) return
    setSubmitting(true)

    try {
      await inviteTeamMember({
        companyId,
        name,
        email,
        role: "user",
        title,
      })
      setName("")
      setEmail("")
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  function initials(n: string) {
    return n
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Team"
        description={`People at ${session?.companyName || "Delta Refining Co."} who can act in the network on your behalf.`}
      />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="Members">
          <ul className="divide-y divide-border">
            {team.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-xs font-semibold">
                    {initials(m.name)}
                  </span>
                  <div>
                    <div className="text-sm font-medium">{m.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {m.title || "Team member"} · {m.lastLoginAt || "Active recently"}
                    </div>
                  </div>
                </div>
                <Tag tone={m.status === "active" ? "signal" : "caution"}>
                  {m.status || "active"}
                </Tag>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Invite a member" description="Creates an invitation doc in Firestore.">
          <form className="space-y-4" onSubmit={handleInvite}>
            <div className="space-y-2">
              <Label htmlFor="iname">Full name</Label>
              <Input
                id="iname"
                placeholder="e.g. Sara Khan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="iemail">Work email</Label>
              <Input
                id="iemail"
                type="email"
                placeholder="name@deltarefining.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Job title / Role</Label>
              <Select value={title} onValueChange={(v) => v && setTitle(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Logistics analyst">Logistics analyst</SelectItem>
                  <SelectItem value="Supply lead">Supply lead</SelectItem>
                  <SelectItem value="Ops manager">Ops manager</SelectItem>
                  <SelectItem value="Trading desk">Trading desk</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Users className="mr-2 h-4 w-4" />}
              Send invitation
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  )
}

/* ----------------------------- Company capacity --------------------------- */
export function CA_CapacityTab() {
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [listings, setListings] = useState<CapacityListingDoc[]>([])

  useEffect(() => {
    const unsub = subscribeCapacityListings((all) => {
      setListings(all.filter((l) => l.companyId === companyId))
    })
    return () => unsub()
  }, [companyId])

  const liveListings = listings.filter((l) => l.status === "live")
  const totalEarnedCredits = listings.reduce((sum, l) => sum + (l.credits || 0), 0)

  // Utilisation formula: (matched listings count / total listings) * 100
  const matchedCount = listings.filter((l) => l.status === "matched").length
  const totalCount = listings.length
  const utilisation = totalCount > 0 ? Math.round((matchedCount / totalCount) * 100) : 0

  return (
    <div className="space-y-6">
      <PageHeading
        title="Company capacity"
        description={`Everything ${session?.companyName || "Delta Refining"} has banked into the shared pool, and what it's worth in credits.`}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Listings live" value={liveListings.length} tone="signal" />
        <StatCard label="Credits banked" value={totalEarnedCredits.toLocaleString()} suffix="cr" />
        <StatCard label="Utilisation" value={utilisation} suffix="%" hint="Of banked capacity drawn" />
      </div>

      <Panel title="Pooled listings">
        {listings.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            No pooled listings found for this company.
          </div>
        ) : (
          <ul className="space-y-3">
            {listings.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-md bg-accent text-signal">
                    <Ship className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-sm font-medium">{l.amount}</div>
                    <div className="text-xs text-muted-foreground">
                      {l.kind} · {l.region} · {l.window}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <CreditValue amount={l.credits} className="text-sm font-medium" />
                  <div className="mt-1">
                    <Tag tone={l.status === "live" ? "signal" : l.status === "matched" ? "neutral" : "caution"}>
                      {l.status}
                    </Tag>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

/* ------------------------------ Backup deals ------------------------------ */
export function CA_BackupTab() {
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [deals, setDeals] = useState<BackupDealDoc[]>([])
  const [signingId, setSigningId] = useState<string | null>(null)

  useEffect(() => {
    const unsub = subscribeBackupDeals(companyId, setDeals)
    return () => unsub()
  }, [companyId])

  async function handleSign(dealId: string) {
    setSigningId(dealId)
    try {
      await signBackupDeal(dealId)
    } catch (err) {
      console.error(err)
    } finally {
      setSigningId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Backup deals"
        description={`Company-level standby agreements. As admin, you sign these on ${session?.companyName || "Delta Refining"}'s behalf.`}
      />
      <div className="space-y-4">
        {deals.length === 0 ? (
          <Placeholder>No backup deals found.</Placeholder>
        ) : (
          deals.map((d) => (
            <Panel key={d.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{d.supplies}</h3>
                    {d.signed ? <Tag tone="signal">signed</Tag> : <Tag tone="caution">awaiting signature</Tag>}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">with {d.counterparty}</p>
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
                {!d.signed && (
                  <Button
                    size="sm"
                    className="shrink-0"
                    disabled={signingId === d.id}
                    onClick={() => handleSign(d.id)}
                  >
                    {signingId === d.id ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : null}
                    Sign deal
                  </Button>
                )}
              </div>
            </Panel>
          ))
        )}
      </div>
    </div>
  )
}

/* --------------------------------- Reports -------------------------------- */
export function CA_ReportsTab() {
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [transactions, setTransactions] = useState<CreditTransactionDoc[]>([])

  useEffect(() => {
    const unsub = subscribeCreditTransactions(companyId, setTransactions)
    return () => unsub()
  }, [companyId])

  const totalEarned = transactions.filter((t) => t.type === "earned").reduce((s, t) => s + t.amount, 0)
  const totalSpent = transactions.filter((t) => t.type === "spent").reduce((s, t) => s + t.amount, 0)
  const totalSwaps = transactions.length

  // Group by Period (Q1, Q2, Q3, Q4)
  const periods = ["Q1", "Q2", "Q3", "Q4"]
  const quarterlyData = periods.map((p) => {
    const txs = transactions.filter((t) => t.period === p)
    const earned = txs.filter((t) => t.type === "earned").reduce((s, t) => s + t.amount, 0)
    const spent = txs.filter((t) => t.type === "spent").reduce((s, t) => s + t.amount, 0)
    const swaps = txs.length
    const estValue = ((earned + spent) * 120 / 1000000).toFixed(1)
    return {
      period: p,
      swaps,
      creditsEarned: earned,
      creditsSpent: spent,
      valueGained: `$${estValue}M avoided spot cost`,
    }
  })

  return (
    <div className="space-y-6">
      <PageHeading
        title="Reports"
        description={`What membership has been worth to ${session?.companyName || "Delta Refining Co."} over time.`}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Credits earned (YTD)" value={totalEarned.toLocaleString()} suffix="cr" tone="signal" />
        <StatCard label="Credits spent (YTD)" value={totalSpent.toLocaleString()} suffix="cr" />
        <StatCard label="Capacity swaps" value={totalSwaps} />
      </div>

      <Panel title="Quarterly breakdown">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Period</th>
                <th className="py-2 pr-4 font-medium">Swaps</th>
                <th className="py-2 pr-4 font-medium">Earned</th>
                <th className="py-2 pr-4 font-medium">Spent</th>
                <th className="py-2 font-medium">Value gained</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {quarterlyData.map((r) => (
                <tr key={r.period}>
                  <td className="py-3 pr-4 font-medium">{r.period}</td>
                  <td className="py-3 pr-4 tabular-nums">{r.swaps}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-signal">
                    {r.creditsEarned.toLocaleString()}
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-muted-foreground">
                    {r.creditsSpent.toLocaleString()}
                  </td>
                  <td className="py-3 text-muted-foreground">{r.valueGained}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}

/* --------------------------------- Settings ------------------------------- */
export function CA_SettingsTab() {
  const { session, company, updateProfile } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [userName, setUserName] = useState(session?.userName || "Tariq Al-Mansoor")
  const [companyName, setCompanyName] = useState(session?.companyName || "Delta Refining Co.")
  const [industryType, setIndustryType] = useState(session?.companyType || "Refiner")
  const [primaryRegion, setPrimaryRegion] = useState(company?.primaryRegion || "Fujairah")
  const [stockDays, setStockDays] = useState(company?.currentStockDays ?? 21)

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (session) {
      setUserName(session.userName || "Tariq Al-Mansoor")
      setCompanyName(session.companyName)
      setIndustryType(session.companyType)
    }
    if (company) {
      setPrimaryRegion(company.primaryRegion || "Fujairah")
      setStockDays(company.currentStockDays ?? 21)
    }
  }, [session, company])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)

    try {
      await updateCompanySettings({
        companyId,
        name: companyName,
        industryType,
        primaryRegion,
        currentStockDays: Number(stockDays),
      })

      updateProfile({
        userName,
        companyName,
        companyType: industryType,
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
        title="Company & Admin Profile Settings"
        description={`Manage operational parameters and admin details for ${session?.companyName || "Delta Refining Co."}`}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        {/* Admin Profile Summary Card */}
        <Panel title="Profile Overview">
          <div className="flex flex-col items-center text-center p-4 space-y-4">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground shadow-md">
              {initials(userName)}
            </span>
            <div>
              <h2 className="text-lg font-bold text-foreground">{userName}</h2>
              <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">{companyName}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Role: Company admin · Region: {primaryRegion}</p>
            </div>
            <div className="w-full rounded-lg border border-border/80 bg-secondary/40 p-3 text-xs space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Verification Status:</span>
                <span className="font-semibold text-teal-600 dark:text-teal-400 capitalize">
                  {company?.verificationStatus || "verified"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Credit Balance:</span>
                <span className="font-semibold text-foreground">
                  {(company?.creditBalance ?? 24850).toLocaleString()} cr
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Inventory Buffer:</span>
                <span className="font-semibold text-foreground">{stockDays} days</span>
              </div>
            </div>
          </div>
        </Panel>

        {/* Edit Form */}
        <Panel title="Edit Company & Admin Profile" description="Saves back to Firestore in real-time.">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="aname">Admin Full Name</Label>
              <Input
                id="aname"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Tariq Al-Mansoor"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cname">Company name</Label>
                <Input
                  id="cname"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Industry type</Label>
                <Select value={industryType} onValueChange={(v) => v && setIndustryType(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {industryTypes.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="region">Primary region</Label>
                <Input
                  id="region"
                  value={primaryRegion}
                  onChange={(e) => setPrimaryRegion(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Days of stock held</Label>
                <Input
                  id="stock"
                  type="number"
                  value={stockDays}
                  onChange={(e) => setStockDays(Number(e.target.value))}
                  min={0}
                  max={365}
                  required
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              {saved && (
                <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 flex items-center gap-1 animate-rise">
                  <CheckCircle className="h-4 w-4" /> Changes saved to Firestore!
                </span>
              )}
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
                Save changes
              </Button>
            </div>
          </form>
        </Panel>
      </div>
    </div>
  )
}

