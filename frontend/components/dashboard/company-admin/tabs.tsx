"use client"

import { useState } from "react"
import { ArrowRight, Check, ShieldCheck, Ship, Users, X } from "lucide-react"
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
  backupDeals,
  capacityListings,
  companyReports,
  pendingApprovals,
  teamMembers,
} from "@/lib/data"

/* -------------------------------- Overview -------------------------------- */
export function CA_OverviewTab({ onNavigate }: { onNavigate: (id: string) => void }) {
  const { status } = useAppState()
  return (
    <div className="space-y-6">
      <PageHeading
        title="Delta Refining Co. — company overview"
        description="You manage this company's presence in the network: its people, its pooled capacity, and its commitments."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending approvals" value={pendingApprovals.length} tone={status === "crisis" ? "crisis" : "default"} hint="Awaiting your sign-off" />
        <StatCard label="Team members" value={teamMembers.filter((m) => m.status === "active").length} hint="1 invitation out" />
        <StatCard label="Live listings" value={2} tone="signal" hint="Pooled from this company" />
        <StatCard label="Credit balance" value={(24_850).toLocaleString()} suffix="cr" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Approvals waiting on you"
          action={<Button variant="ghost" size="sm" onClick={() => onNavigate("approvals")}>Review all</Button>}
        >
          <ul className="divide-y divide-border">
            {pendingApprovals.slice(0, 3).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{a.detail}</div>
                  <div className="text-xs text-muted-foreground">{a.submittedBy} · {a.submitted}</div>
                </div>
                <Tag tone={a.type === "Commitment" ? "signal" : "neutral"}>{a.type}</Tag>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="This company's standing" description="How Delta Refining is contributing to and drawing from the network.">
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-lg border border-signal/30 bg-accent p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-signal" />
              <div>
                <p className="text-sm font-medium text-foreground">2 backup deals signed</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Guaranteed supply and berth priority the moment the Strait closes. One more is awaiting signature.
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
  const [decided, setDecided] = useState<Record<string, "approved" | "declined">>({})
  const pending = pendingApprovals.filter((a) => !decided[a.id])

  return (
    <div className="space-y-6">
      <PageHeading
        title="Approvals"
        description="Members propose commitments and requests. Nothing reaches the network until you approve it."
      />
      {pending.length === 0 ? (
        <Placeholder>All caught up — no approvals waiting.</Placeholder>
      ) : (
        <div className="space-y-3">
          {pending.map((a) => (
            <Panel key={a.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Tag tone={a.type === "Commitment" ? "signal" : "neutral"}>{a.type}</Tag>
                    <span className="text-xs text-muted-foreground">{a.id}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium">{a.detail}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Submitted by {a.submittedBy} · {a.submitted}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="sm" variant="outline" onClick={() => setDecided((p) => ({ ...p, [a.id]: "declined" }))}>
                    <X className="mr-1 h-4 w-4" /> Decline
                  </Button>
                  <Button size="sm" onClick={() => setDecided((p) => ({ ...p, [a.id]: "approved" }))}>
                    <Check className="mr-1 h-4 w-4" /> Approve
                  </Button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {Object.keys(decided).length > 0 && (
        <Panel title="Recently decided">
          <ul className="divide-y divide-border">
            {pendingApprovals
              .filter((a) => decided[a.id])
              .map((a) => (
                <li key={a.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <span className="text-sm text-muted-foreground">{a.detail}</span>
                  <Tag tone={decided[a.id] === "approved" ? "signal" : "crisis"}>{decided[a.id]}</Tag>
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
  const [invited, setInvited] = useState(false)
  return (
    <div className="space-y-6">
      <PageHeading title="Team" description="People at Delta Refining Co. who can act in the network on your behalf." />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="Members">
          <ul className="divide-y divide-border">
            {teamMembers.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-xs font-semibold">
                    {m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                  <div>
                    <div className="text-sm font-medium">{m.name}</div>
                    <div className="text-xs text-muted-foreground">{m.role} · {m.lastActive}</div>
                  </div>
                </div>
                <Tag tone={m.status === "active" ? "signal" : "caution"}>{m.status}</Tag>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Invite a member">
          {invited ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-signal">
                <Users className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium">Invitation sent</p>
              <p className="text-sm text-muted-foreground">They&apos;ll appear here once they accept.</p>
              <Button variant="outline" size="sm" onClick={() => setInvited(false)}>Invite another</Button>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setInvited(true) }}>
              <div className="space-y-2">
                <Label htmlFor="iname">Full name</Label>
                <Input id="iname" placeholder="e.g. Sara Khan" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="iemail">Work email</Label>
                <Input id="iemail" type="email" placeholder="name@deltarefining.com" required />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select defaultValue="analyst">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="analyst">Logistics analyst</SelectItem>
                    <SelectItem value="supply">Supply lead</SelectItem>
                    <SelectItem value="ops">Ops manager</SelectItem>
                    <SelectItem value="trading">Trading desk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">Send invitation</Button>
            </form>
          )}
        </Panel>
      </div>
    </div>
  )
}

/* ----------------------------- Company capacity --------------------------- */
export function CA_CapacityTab() {
  const ours = capacityListings.filter((l) => l.company === "Delta Refining Co.")
  const list = ours.length > 0 ? ours : capacityListings.slice(0, 2)
  return (
    <div className="space-y-6">
      <PageHeading
        title="Company capacity"
        description="Everything Delta Refining has banked into the shared pool, and what it's worth in credits."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Listings live" value={list.length} tone="signal" />
        <StatCard label="Credits earned" value={(29_300).toLocaleString()} suffix="cr" />
        <StatCard label="Utilisation" value={62} suffix="%" hint="Of banked capacity drawn this year" />
      </div>
      <Panel title="Pooled listings">
        <ul className="space-y-3">
          {list.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-accent text-signal">
                  <Ship className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-medium">{l.amount}</div>
                  <div className="text-xs text-muted-foreground">{l.kind} · {l.region} · {l.window}</div>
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
    </div>
  )
}

/* ------------------------------ Backup deals ------------------------------ */
export function CA_BackupTab() {
  const [signed, setSigned] = useState<string[]>([])
  return (
    <div className="space-y-6">
      <PageHeading
        title="Backup deals"
        description="Company-level standby agreements. As admin, you sign these on Delta Refining's behalf."
      />
      <div className="space-y-4">
        {backupDeals.map((d) => {
          const isSigned = d.signed || signed.includes(d.id)
          return (
            <Panel key={d.id}>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{d.supplies}</h3>
                    {isSigned ? <Tag tone="signal">signed</Tag> : <Tag tone="caution">awaiting signature</Tag>}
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
                {!isSigned && (
                  <Button size="sm" className="shrink-0" onClick={() => setSigned((p) => [...p, d.id])}>
                    Sign deal
                  </Button>
                )}
              </div>
            </Panel>
          )
        })}
      </div>
    </div>
  )
}

/* --------------------------------- Reports -------------------------------- */
export function CA_ReportsTab() {
  const totalEarned = companyReports.reduce((s, r) => s + r.creditsEarned, 0)
  const totalSpent = companyReports.reduce((s, r) => s + r.creditsSpent, 0)
  return (
    <div className="space-y-6">
      <PageHeading title="Reports" description="What membership has been worth to Delta Refining Co. over time." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Credits earned (YTD)" value={totalEarned.toLocaleString()} suffix="cr" tone="signal" />
        <StatCard label="Credits spent (YTD)" value={totalSpent.toLocaleString()} suffix="cr" />
        <StatCard label="Capacity swaps" value={companyReports.reduce((s, r) => s + r.swaps, 0)} />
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
              {companyReports.map((r) => (
                <tr key={r.period}>
                  <td className="py-3 pr-4 font-medium">{r.period}</td>
                  <td className="py-3 pr-4 tabular-nums">{r.swaps}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-signal">{r.creditsEarned.toLocaleString()}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-muted-foreground">{r.creditsSpent.toLocaleString()}</td>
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
  const { session } = useAppState()
  return (
    <div className="space-y-6">
      <PageHeading title="Company settings" description="Details the network uses to match and contact Delta Refining Co." />
      <Panel title="Company profile">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="cname">Company name</Label>
            <Input id="cname" defaultValue={session?.companyName ?? "Delta Refining Co."} />
          </div>
          <div className="space-y-2">
            <Label>Industry type</Label>
            <Select defaultValue={session?.companyType ?? "Refiner"}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Refiner">Refiner</SelectItem>
                <SelectItem value="Manufacturer">Manufacturer</SelectItem>
                <SelectItem value="Utility">Utility</SelectItem>
                <SelectItem value="Shipping-dependent importer/exporter">Shipping-dependent importer/exporter</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="region">Primary region</Label>
            <Input id="region" defaultValue="Fujairah" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock">Days of stock held</Label>
            <Input id="stock" type="number" defaultValue={21} />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button>Save changes</Button>
        </div>
      </Panel>
    </div>
  )
}
