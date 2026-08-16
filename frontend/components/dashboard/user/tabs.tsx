"use client"

import { useEffect, useState } from "react"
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
  CheckCircle,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  subscribeCapacityListings,
  subscribeCompanyRequests,
  subscribeGroupBookings,
  subscribeBackupDeals,
  subscribeNotifications,
  proposeCapacityListing,
  approveCapacityListing,
  createCapacityRequest,
  joinGroupBooking,
  signBackupDeal,
  markNotificationRead,
  updateCompanyStockDays,
  updateUserProfileAndCompany,
  DEFAULT_COMPANY_ID,
} from "@/lib/services"
import { industryTypes } from "@/lib/data"
import type {
  CapacityListingDoc,
  CapacityRequestDoc,
  GroupBookingDoc,
  BackupDealDoc,
  NotificationDoc,
  CapacityKind,
} from "@/lib/data"

const requestTone: Record<string, "signal" | "caution" | "neutral" | "crisis"> = {
  matched: "signal",
  searching: "caution",
  pending_approval: "neutral",
  fulfilled: "signal",
  cancelled: "crisis",
}

/* -------------------------------- Overview -------------------------------- */
export function OverviewTab({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { status, company, session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [listings, setListings] = useState<CapacityListingDoc[]>([])
  const [requests, setRequests] = useState<CapacityRequestDoc[]>([])

  useEffect(() => {
    const unsubL = subscribeCapacityListings(setListings)
    const unsubR = subscribeCompanyRequests(companyId, setRequests)
    return () => {
      unsubL()
      unsubR()
    }
  }, [companyId])

  const creditBalance = company?.creditBalance ?? 24850
  const activeListingsCount = listings.filter(
    (l) => l.companyId === companyId && l.status === "live"
  ).length
  const pendingRequestsCount = requests.filter(
    (r) => r.status === "searching" || r.status === "pending_approval"
  ).length

  const stockDays = company?.currentStockDays ?? 21

  return (
    <div className="space-y-6">
      <PageHeading
        title={`Good day, ${session?.userName || "Mariam"}`}
        description={`Here's where ${session?.companyName || "Delta Refining Co."} stands in the network today.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Credit balance"
          value={creditBalance.toLocaleString()}
          suffix="cr"
          tone="signal"
          hint="Earned by banking spare capacity"
        />
        <StatCard label="Active listings" value={activeListingsCount} hint="Live in the pool" />
        <StatCard
          label="Pending requests"
          value={pendingRequestsCount}
          hint={`${requests.filter((r) => r.status === "matched").length} matched`}
        />
        <StatCard
          label="Network status"
          value={status === "calm" ? "Calm" : status === "monitoring" ? "Monitoring" : "Crisis"}
          tone={status === "crisis" ? "crisis" : status === "monitoring" ? "default" : "signal"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Your requests"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate("request")}>
              View all
            </Button>
          }
        >
          {requests.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No active requests yet. Submit a request to begin matching.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {requests.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <div>
                    <div className="text-sm font-medium">
                      {r.amount} — {r.kind}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {r.timeframe} · {r.id.substring(0, 8)}
                    </div>
                  </div>
                  <Tag tone={requestTone[r.status] || "neutral"}>
                    {r.status.replace("_", " ")}
                  </Tag>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recommended next step" description="One clear action to strengthen your position.">
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-signal/30 bg-accent p-4">
              <Flame className="mt-0.5 h-5 w-5 text-signal" />
              <div>
                <p className="text-sm font-medium text-foreground">Run a 30-day closure rehearsal</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your current stock covers ~{stockDays} days. See exactly where a longer closure would bite, and what to pre-commit now.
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
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID
  const companyName = session?.companyName || "Delta Refining Co."

  const [listings, setListings] = useState<CapacityListingDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [proposedId, setProposedId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [kind, setKind] = useState<CapacityKind>("Storage")
  const [amount, setAmount] = useState("")
  const [windowStr, setWindowStr] = useState("")
  const [region, setRegion] = useState("Fujairah")

  useEffect(() => {
    const unsub = subscribeCapacityListings((data) => {
      setListings(data)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const liveListings = listings.filter((l) => l.status === "live")

  async function handlePropose(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || !windowStr) return
    setIsSubmitting(true)

    try {
      const id = await proposeCapacityListing({
        companyId,
        companyName,
        kind,
        amount,
        window: windowStr,
        region,
        credits: 2500,
        createdBy: session?.userName || "Operator",
      })
      setProposedId(id)
      setAmount("")
      setWindowStr("")
    } catch (err) {
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Capacity pool"
        description="Browse spare capacity other members have banked, and propose adding your own."
      />
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Available in the pool" description={`${liveListings.length} live listings`}>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading capacity pool...
            </div>
          ) : liveListings.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No live capacity listings in the pool right now. Propose your spare capacity to get started.
            </div>
          ) : (
            <ul className="space-y-3">
              {liveListings.map((l) => {
                const isOwn = l.companyId === companyId
                return (
                  <li
                    key={l.id}
                    className={`flex items-center justify-between gap-4 rounded-lg border p-4 transition-colors ${
                      isOwn ? "border-signal/40 bg-accent/40" : "border-border bg-card"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-md bg-accent text-signal">
                        <Ship className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{l.amount}</span>
                          {isOwn && <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[10px] font-bold text-teal-700 dark:text-teal-300">Your listing</span>}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {l.kind} · {l.company} · {l.region}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">Window: {l.window}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <CreditValue amount={l.credits} className="text-sm font-medium" />
                      <div className="mt-1">
                        <Tag tone="signal">live</Tag>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>

        <Panel
          title="Propose your spare capacity"
          description="Sent to your company admin for approval before going live."
        >
          {proposedId ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-signal">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium">Proposal submitted for approval</p>
              <p className="text-sm text-muted-foreground">
                Your proposal is queued for Company Admin review.
              </p>
              <div className="mt-2 flex flex-col gap-2 w-full">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full border-teal-600/40 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/40"
                  onClick={async () => {
                    await approveCapacityListing(proposedId)
                    setProposedId(null)
                  }}
                >
                  <CheckCircle className="mr-1.5 h-4 w-4" /> Approve Listing (Admin Test Shortcut)
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setProposedId(null)}>
                  Propose another
                </Button>
              </div>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handlePropose}>
              <div className="space-y-2">
                <Label>Capacity type</Label>
                <Select value={kind} onValueChange={(v) => v && setKind(v as CapacityKind)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tanker slot">Tanker slot</SelectItem>
                    <SelectItem value="Storage">Storage</SelectItem>
                    <SelectItem value="Pipeline allocation">Pipeline allocation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="amt">Amount</Label>
                <Input
                  id="amt"
                  placeholder="e.g. 120,000 bbl"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="win">Availability window</Label>
                <Input
                  id="win"
                  placeholder="e.g. Q3–Q4, 72h notice"
                  value={windowStr}
                  onChange={(e) => setWindowStr(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg">Region</Label>
                <Input
                  id="reg"
                  placeholder="e.g. Fujairah"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="mr-1 h-4 w-4" />
                )}
                Propose to pool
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
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID
  const companyName = session?.companyName || "Delta Refining Co."

  const [requests, setRequests] = useState<CapacityRequestDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form State
  const [kind, setKind] = useState<CapacityKind>("Tanker slot")
  const [amount, setAmount] = useState("")
  const [timeframe, setTimeframe] = useState("Within 2 weeks")

  useEffect(() => {
    const unsub = subscribeCompanyRequests(companyId, (items) => {
      setRequests(items)
      setLoading(false)
    })
    return () => unsub()
  }, [companyId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!amount) return
    setIsSubmitting(true)

    try {
      await createCapacityRequest({
        companyId,
        companyName,
        kind,
        amount,
        timeframe,
        createdBy: session?.userName || "Operator",
      })
      setSubmitted(true)
      setAmount("")
    } catch (err) {
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Request capacity"
        description="Tell the matching system what you need. It searches the pool continuously."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="New request">
          {submitted ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-signal">
                <Search className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium">Request submitted to matching engine</p>
              <p className="text-sm text-muted-foreground">
                The matching engine ran against the live capacity pool. Check your requests list.
              </p>
              <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                Submit another request
              </Button>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label>Type needed</Label>
                <Select value={kind} onValueChange={(v) => v && setKind(v as CapacityKind)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tanker slot">Tanker slot</SelectItem>
                    <SelectItem value="Storage">Storage</SelectItem>
                    <SelectItem value="Pipeline allocation">Pipeline allocation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ramt">Amount</Label>
                <Input
                  id="ramt"
                  placeholder="e.g. 1 × Suezmax"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Timeframe</Label>
                <Select value={timeframe} onValueChange={(v) => v && setTimeframe(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Within 2 weeks">Within 2 weeks</SelectItem>
                    <SelectItem value="Next 30 days">Next 30 days</SelectItem>
                    <SelectItem value="Only if the Strait closes">Only if the Strait closes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : (
                  <Search className="mr-1 h-4 w-4" />
                )}
                Submit to matcher
              </Button>
            </form>
          )}
        </Panel>

        <Panel title="Your requests">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading requests...
            </div>
          ) : requests.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              You haven&apos;t submitted any capacity requests yet.
            </div>
          ) : (
            <ul className="space-y-3">
              {requests.map((r) => (
                <li key={r.id} className="rounded-lg border border-border p-4 bg-card">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">
                      {r.amount} — {r.kind}
                    </div>
                    <Tag tone={requestTone[r.status] || "neutral"}>
                      {r.status.replace("_", " ")}
                    </Tag>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {r.timeframe} · Request {r.id.substring(0, 8)}
                  </div>
                  {r.matchedWith && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-signal font-medium">
                      <Check className="h-3.5 w-3.5" /> Matched with {r.matchedWith}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  )
}

/* ------------------------------ Route finder ------------------------------ */
export function RoutesTab() {
  const [origin, setOrigin] = useState("Ras Tanura")
  const [destination, setDestination] = useState("Rotterdam")
  const [searched, setSearched] = useState(true)

  // Dynamic route evaluation logic
  const isGulfOrigin =
    origin.toLowerCase().includes("tanura") ||
    origin.toLowerCase().includes("fujairah") ||
    origin.toLowerCase().includes("gulf") ||
    origin.toLowerCase().includes("sohar") ||
    origin.toLowerCase().includes("dubai") ||
    origin.toLowerCase().includes("ras")

  const calculatedRoutes = [
    {
      name: "Primary — via Strait of Hormuz",
      via: `${origin} → Strait → ${destination}`,
      addedTime: "Baseline",
      costDelta: "Baseline",
      note: "Choke point vulnerable during geopolitical closure.",
      recommended: false,
    },
    {
      name: "East–West Pipeline to Yanbu",
      via: "Habshan → Fujairah → overland pipeline → Red Sea",
      addedTime: "+3–5 days",
      costDelta: "+18% est.",
      note: "Bypasses Strait of Hormuz via land pipeline. High reliability.",
      recommended: true,
    },
    {
      name: "SUMED transit",
      via: "Red Sea → SUMED pipeline → Mediterranean",
      addedTime: "+6–9 days",
      costDelta: "+27% est.",
      note: "Optimal route for European refinery delivery.",
      recommended: false,
    },
    {
      name: "Cape of Good Hope reroute",
      via: `Around Cape of Good Hope → ${destination}`,
      addedTime: "+18–24 days",
      costDelta: "+55% est.",
      note: "Full maritime detour. Higher fuel burn and charter fees.",
      recommended: false,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeading
        title="Route finder"
        description="If the Strait is unavailable, see alternate routings with real-time cost and time tradeoffs."
      />
      <Panel>
        <form
          className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            setSearched(true)
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="origin">Origin</Label>
            <Input
              id="origin"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Ras Tanura"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dest">Destination</Label>
            <Input
              id="dest"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Rotterdam"
              required
            />
          </div>
          <Button type="submit">
            <Search className="mr-1 h-4 w-4" /> Find routes
          </Button>
        </form>
      </Panel>

      {searched && (
        <div className="space-y-4">
          {!isGulfOrigin && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
              Note: Calculated for Gulf maritime transit corridor. Results show standard Strait contingency options.
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {calculatedRoutes.map((r) => (
              <div
                key={r.name}
                className={`rounded-xl border p-5 transition-all ${
                  r.recommended
                    ? "border-signal/40 bg-accent shadow-xs"
                    : "border-border bg-card"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">{r.name}</h3>
                  {r.recommended && <Tag tone="signal">recommended</Tag>}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.via}</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-muted-foreground">Added time</div>
                    <div className="font-mono text-sm font-medium text-foreground">{r.addedTime}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Cost delta</div>
                    <div className="font-mono text-sm font-medium text-foreground">{r.costDelta}</div>
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{r.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------ Group booking ----------------------------- */
export function GroupTab() {
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [bookings, setBookings] = useState<GroupBookingDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const unsub = subscribeGroupBookings((items) => {
      setBookings(items)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  async function handleToggleJoin(bookingId: string) {
    setProcessingId(bookingId)
    setErrorMsg(null)
    try {
      await joinGroupBooking(bookingId, companyId)
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update slot reservation")
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Group booking"
        description="Split one large shipment across several smaller members. Request to join an open deal."
      />

      {errorMsg && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading group bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          No open group bookings right now.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {bookings.map((g) => {
            const isJoined = (g.participants || []).includes(companyId)
            const pct = Math.min(100, Math.round((g.filled / g.slots) * 100))
            const isProcessing = processingId === g.id

            return (
              <Panel key={g.id} className="flex flex-col justify-between">
                <div>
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
                      <span className="text-muted-foreground">
                        {g.filled}/{g.slots} slots filled
                      </span>
                      <span className="text-muted-foreground">Closes {g.closes}</span>
                    </div>
                    <Progress value={pct} />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                  <CreditValue amount={g.perSlotCredits} className="text-sm" />
                  <Button
                    size="sm"
                    variant={isJoined ? "outline" : "default"}
                    disabled={isProcessing || (g.filled >= g.slots && !isJoined)}
                    onClick={() => handleToggleJoin(g.id)}
                  >
                    {isProcessing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isJoined ? (
                      <>
                        <Check className="mr-1 h-4 w-4" /> Requested
                      </>
                    ) : g.filled >= g.slots ? (
                      "Full"
                    ) : (
                      "Request to join"
                    )}
                  </Button>
                </div>
              </Panel>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ------------------------------ Backup deals ------------------------------ */
export function BackupTab() {
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [deals, setDeals] = useState<BackupDealDoc[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = subscribeBackupDeals(companyId, (items) => {
      setDeals(items)
      setLoading(false)
    })
    return () => unsub()
  }, [companyId])

  return (
    <div className="space-y-6">
      <PageHeading
        title="Backup deals"
        description={`Pre-arranged "activate only if the Strait closes" agreements available to ${session?.companyName || "Delta Refining Co."}`}
      />

      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading backup deals...
        </div>
      ) : deals.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          No backup deals configured yet.
        </div>
      ) : (
        <div className="space-y-4">
          {deals.map((d) => (
            <Panel key={d.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{d.supplies}</h3>
                    {d.signed ? (
                      <Tag tone="signal">signed</Tag>
                    ) : (
                      <Tag tone="caution">awaiting signature</Tag>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    with {d.counterparty} · Deal {d.id.substring(0, 8)}
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-md bg-secondary/60 p-3">
                      <div className="text-xs font-medium text-muted-foreground">Trigger</div>
                      <div className="mt-0.5 text-sm font-medium text-foreground">{d.trigger}</div>
                    </div>
                    <div className="rounded-md bg-secondary/60 p-3">
                      <div className="text-xs font-medium text-muted-foreground">Terms</div>
                      <div className="mt-0.5 text-sm font-medium text-foreground">{d.terms}</div>
                    </div>
                  </div>
                </div>

                {!d.signed && (
                  <div className="shrink-0">
                    <Button
                      size="sm"
                      onClick={async () => {
                        await signBackupDeal(d.id)
                      }}
                    >
                      <CheckCircle className="mr-1.5 h-4 w-4" /> Sign deal
                    </Button>
                  </div>
                )}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------------------- Crisis rehearsal ---------------------------- */
export function RehearsalTab() {
  const { enterCrisis, company, session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [scenarioDays, setScenarioDays] = useState<number>(30)
  const stockDays = company?.currentStockDays ?? 21

  const scenariosList = [
    { id: 7, label: "7-day closure", days: 7 },
    { id: 30, label: "30-day closure", days: 30 },
    { id: 90, label: "90-day closure", days: 90 },
  ]

  const coveragePct = Math.min(100, Math.round((stockDays / scenarioDays) * 100))

  let costExposure = "Low — buffered by current stock"
  let stockpileAdvice = "No urgent pre-commitments needed."

  if (scenarioDays === 30) {
    const gap = Math.max(0, 30 - stockDays)
    costExposure = `Moderate — ~${gap} day stock gap, +14% landed freight cost`
    stockpileAdvice = "Pre-commit 60,000 bbl storage + 1 tanker berth in Fujairah now."
  } else if (scenarioDays === 90) {
    const gap = Math.max(0, 90 - stockDays)
    costExposure = `High — ~${gap} day deficit, sustained Cape rerouting (+38% cost)`
    stockpileAdvice = "Activate all backup deals and reserve 2 syndicate group bookings."
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Crisis rehearsal"
        description="A fire-drill, not a scare tactic. Pick a scenario and see how your supply holds up against your real stock."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="Scenario selector">
          <div className="space-y-3">
            {scenariosList.map((s) => {
              const cov = Math.min(100, Math.round((stockDays / s.days) * 100))
              const isSelected = scenarioDays === s.days
              return (
                <button
                  key={s.id}
                  onClick={() => setScenarioDays(s.days)}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                    isSelected
                      ? "border-signal bg-accent text-foreground shadow-xs font-semibold"
                      : "border-border hover:border-signal/50 text-muted-foreground"
                  }`}
                >
                  <span>{s.label}</span>
                  <span className="font-mono text-xs text-signal font-bold">{cov}% covered</span>
                </button>
              )
            })}
          </div>

          <div className="mt-5 space-y-2 border-t border-border pt-4">
            <Label htmlFor="stock">Current Inventory (Days of Stock)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="stock"
                type="number"
                value={stockDays}
                onChange={(e) => updateCompanyStockDays(companyId, Number(e.target.value))}
                className="font-mono"
              />
              <span className="text-xs text-muted-foreground">days</span>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-border bg-secondary/50 p-4">
            <p className="text-sm font-medium text-foreground">Preview the crisis shell</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Temporary client-side preview of how the interface shifts during an emergency without altering global data.
            </p>
            <Button size="sm" className="mt-3 w-full" onClick={enterCrisis}>
              <Flame className="mr-1 h-4 w-4 text-crisis" /> Preview crisis mode
            </Button>
          </div>
        </Panel>

        <Panel title={`Calculated Impact — ${scenarioDays}-Day Closure`}>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Days of stock" value={stockDays} suffix="days" />
            <StatCard label="Closure length" value={scenarioDays} suffix="days" tone="crisis" />
            <StatCard label="Supply coverage" value={coveragePct} suffix="%" tone="signal" />
          </div>
          <div className="mt-5 space-y-3">
            <div className="rounded-lg border border-border p-4 bg-card">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Clock className="h-4 w-4 text-muted-foreground" /> Cost exposure
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{costExposure}</p>
            </div>
            <div className="rounded-lg border border-signal/30 bg-accent p-4">
              <div className="text-sm font-medium text-foreground">Action to take now</div>
              <p className="mt-1 text-sm text-muted-foreground">{stockpileAdvice}</p>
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
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [items, setItems] = useState<NotificationDoc[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = subscribeNotifications(companyId, (notifs) => {
      setItems(notifs)
      setLoading(false)
    })
    return () => unsub()
  }, [companyId])

  return (
    <div className="space-y-6">
      <PageHeading
        title="Notifications"
        description="Approvals, matches, and Strait status changes relevant to you."
      />
      <Panel>
        {loading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading notifications...
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No notifications yet.
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((n) => {
              const Icon = notifIcon[n.kind] || Bell
              return (
                <li
                  key={n.id}
                  onClick={() => {
                    if (n.unread) markNotificationRead(n.id)
                  }}
                  className={`flex items-start gap-3 py-4 first:pt-0 last:pb-0 cursor-pointer transition-colors ${
                    n.unread ? "bg-accent/30 -mx-4 px-4 rounded-lg" : ""
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                      n.unread ? "bg-accent text-signal" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{n.title}</span>
                      {n.unread && <span className="h-2 w-2 rounded-full bg-signal" />}
                    </div>
                    <p className="text-sm text-muted-foreground">{n.detail}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{n.time}</span>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>
    </div>
  )
}

/* -------------------------------- Profile -------------------------------- */
export function ProfileTab() {
  const { session, company, updateProfile } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [userName, setUserName] = useState(session?.userName || "Mariam Haddad")
  const [companyName, setCompanyName] = useState(session?.companyName || "Delta Refining Co.")
  const [companyType, setCompanyType] = useState(session?.companyType || "Refiner")
  const [stockDays, setStockDays] = useState(company?.currentStockDays ?? 21)

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (session) {
      setUserName(session.userName)
      setCompanyName(session.companyName)
      setCompanyType(session.companyType)
    }
    if (company) {
      setStockDays(company.currentStockDays ?? 21)
    }
  }, [session, company])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)

    try {
      // 1. Update Firestore
      await updateUserProfileAndCompany({
        companyId,
        companyName,
        industryType: companyType,
        userName,
        currentStockDays: stockDays,
      })

      // 2. Update global app state session
      updateProfile({
        userName,
        companyName,
        companyType,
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
        title="Company & User Profile"
        description="View and update your personal user details and company operational parameters."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        {/* Profile Card Summary */}
        <Panel title="Profile Overview">
          <div className="flex flex-col items-center text-center p-4 space-y-4">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground shadow-md">
              {initials(userName)}
            </span>
            <div>
              <h2 className="text-lg font-bold text-foreground">{userName}</h2>
              <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">{companyName}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Role: Company user · Industry: {companyType}</p>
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

        {/* Profile Edit Form */}
        <Panel title="Edit Information" description="Changes are saved to Firestore in real-time.">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="uname">User Full Name</Label>
              <Input
                id="uname"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Mariam Haddad"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cname">Company Name</Label>
              <Input
                id="cname"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Delta Refining Co."
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Industry / Business Type</Label>
              <Select value={companyType} onValueChange={(v) => v && setCompanyType(v)}>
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
              <Label htmlFor="stockDays">Inventory Buffer (Days of Stock)</Label>
              <Input
                id="stockDays"
                type="number"
                value={stockDays}
                onChange={(e) => setStockDays(Number(e.target.value))}
                min={1}
                max={365}
                required
              />
              <p className="text-[11px] text-muted-foreground">
                Used to compute crisis rehearsal supply coverage % automatically.
              </p>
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
                  <CheckCircle className="h-4 w-4" /> Saved to Firestore!
                </span>
              )}
            </div>
          </form>
        </Panel>
      </div>
    </div>
  )
}

