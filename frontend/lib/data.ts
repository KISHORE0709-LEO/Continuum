export type Role = "user" | "company-admin" | "platform-admin"
export type NetworkStatus = "calm" | "monitoring" | "crisis"

export const roleLabels: Record<Role, string> = {
  user: "Company user",
  "company-admin": "Company admin",
  "platform-admin": "Platform admin",
}

export const industryTypes = [
  "Refiner",
  "Manufacturer",
  "Utility",
  "Shipping-dependent importer/exporter",
  "Other",
] as const

/* Firestore Document Models */
export interface CompanyDoc {
  id: string
  name: string
  industryType: string
  verificationStatus: "pending" | "verified" | "rejected"
  creditBalance: number
  currentStockDays: number
  primaryRegion?: string
  statedExposure?: string
  contactName?: string
  verifiedAt?: string
  createdAt?: string
}

export interface AuditLogEntryDoc {
  id: string
  actor: string
  action: string
  timestamp: string
  relatedEntityId?: string
}

export interface MembershipSnapshotDoc {
  id: string
  month: string
  members: number
  timestamp: string
}

export interface UserDoc {
  id: string
  companyId: string
  email: string
  name: string
  role: Role
  title?: string
  status?: "active" | "invited"
  lastLoginAt?: string
  createdAt?: string
}

export interface CreditTransactionDoc {
  id: string
  companyId: string
  type: "earned" | "spent"
  amount: number
  kind: string
  period: string
  timestamp: string
  relatedEntityId?: string
}


export interface ClosureIndexDoc {
  currentValue: number
  status: NetworkStatus
  lastUpdated: string
  contributingSignals: string[]
}

export interface CapacityListingDoc {
  id: string
  companyId: string
  company: string
  kind: CapacityKind
  amount: string
  window: string
  region: string
  credits: number
  status: "live" | "pending_approval" | "matched" | "expired" | "declined"
  createdBy: string
  createdAt: string
}

export interface CapacityRequestDoc {
  id: string
  companyId: string
  companyName: string
  kind: CapacityKind
  amount: string
  timeframe: string
  status: "matched" | "searching" | "pending_approval" | "needs_review" | "fulfilled" | "cancelled" | "declined"
  matchedWith?: string
  matchedListingId?: string
  matchedCompanyId?: string
  createdBy: string
  createdAt: string
}

export type MatchStatus = "Auto-Matched" | "Needs Review" | "Approved" | "Rejected" | "Pending"

export interface MatchDoc {
  id: string
  requestId: string
  requestingCompanyId: string
  requestingCompany: string
  providingCompanyId?: string
  providingCompany?: string
  listingId?: string
  resourceKind: CapacityKind
  capacityAmount: string
  confidenceScore: number
  confidenceTier: "high" | "medium" | "low"
  status: MatchStatus
  createdAt: string
  updatedAt?: string
  matchReason?: string
  timeframe?: string
  region?: string
}

export interface GroupBookingDoc {
  id: string
  title: string
  vessel: string
  route: string
  filled: number
  slots: number
  closes: string
  closesAtTimestamp?: number
  perSlotCredits: number
  participants: string[]
  status: "open" | "full" | "closed"
}

export interface BackupDealDoc {
  id: string
  companyId: string
  partnerCompanyId?: string
  counterparty: string
  supplies: string
  trigger: string
  terms: string
  signed: boolean
  signedAt?: string
}

export interface NotificationDoc {
  id: string
  companyId: string
  kind: "approval" | "match" | "status" | "info"
  title: string
  detail: string
  time: string
  unread: boolean
  createdAt: string
}

/* -------------------------------------------------------------------------- */
/* Network-level stats (peacetime social proof)                               */
/* -------------------------------------------------------------------------- */

export const networkStats = {
  memberCompanies: 412,
  pooledCapacityMbbl: 38.6, // million barrels of equivalent capacity pooled
  creditsInCirculation: 1_284_500,
  resilienceLevel: 87, // % of aggregate demand coverable in a 30-day closure
}

/* -------------------------------------------------------------------------- */
/* Capacity pool                                                              */
/* -------------------------------------------------------------------------- */

export type CapacityKind = "Tanker slot" | "Storage" | "Pipeline allocation"

export interface CapacityListing {
  id: string
  company: string
  kind: CapacityKind
  amount: string
  window: string
  region: string
  credits: number
  status: "live" | "pending"
}

export const capacityListings: CapacityListing[] = [
  { id: "L-3081", company: "Meridian Petrochemicals", kind: "Tanker slot", amount: "1 × VLCC berth", window: "Rolling, 72h notice", region: "Fujairah", credits: 4200, status: "live" },
  { id: "L-3079", company: "Gulf Crescent Energy", kind: "Storage", amount: "220,000 bbl", window: "Q3–Q4", region: "Sohar", credits: 2600, status: "live" },
  { id: "L-3074", company: "Northwind Shipping", kind: "Tanker slot", amount: "2 × Suezmax", window: "On demand", region: "Fujairah", credits: 5100, status: "live" },
  { id: "L-3070", company: "Delta Refining Co.", kind: "Pipeline allocation", amount: "40,000 bpd", window: "30-day activation", region: "Habshan–Fujairah", credits: 3800, status: "live" },
  { id: "L-3066", company: "Asterix Utilities", kind: "Storage", amount: "90,000 bbl", window: "Q4", region: "Jebel Ali", credits: 1450, status: "live" },
  { id: "L-3061", company: "Orion Bulk Carriers", kind: "Tanker slot", amount: "1 × Aframax", window: "Rolling", region: "Yanbu (Red Sea)", credits: 2900, status: "live" },
]

/* -------------------------------------------------------------------------- */
/* Capacity requests                                                          */
/* -------------------------------------------------------------------------- */

export interface CapacityRequest {
  id: string
  kind: CapacityKind
  amount: string
  timeframe: string
  status: "matched" | "searching" | "pending-approval" | "urgent"
  matchedWith?: string
}

export const myRequests: CapacityRequest[] = [
  { id: "R-771", kind: "Storage", amount: "60,000 bbl", timeframe: "Next 30 days", status: "matched", matchedWith: "Asterix Utilities" },
  { id: "R-768", kind: "Tanker slot", amount: "1 × Suezmax", timeframe: "Within 2 weeks", status: "searching" },
  { id: "R-762", kind: "Pipeline allocation", amount: "25,000 bpd", timeframe: "On closure", status: "pending-approval" },
]

/* -------------------------------------------------------------------------- */
/* Route finder                                                               */
/* -------------------------------------------------------------------------- */

export interface RouteOption {
  name: string
  via: string
  addedTime: string
  costDelta: string
  note: string
  recommended?: boolean
}

export const routeOptions: RouteOption[] = [
  { name: "Primary — via Strait of Hormuz", via: "Direct", addedTime: "Baseline", costDelta: "Baseline", note: "Unavailable during a closure.", recommended: false },
  { name: "East–West Pipeline to Yanbu", via: "Habshan → Fujairah → overland", addedTime: "+3–5 days", costDelta: "+18% est.", note: "Reliable, limited by pipeline capacity.", recommended: true },
  { name: "SUMED transit", via: "Red Sea → Sumed → Mediterranean", addedTime: "+6–9 days", costDelta: "+27% est.", note: "Good for Europe-bound cargoes.", recommended: false },
  { name: "Cape reroute", via: "Around the Cape of Good Hope", addedTime: "+18–24 days", costDelta: "+55% est.", note: "Last-resort for long-haul only.", recommended: false },
]

/* -------------------------------------------------------------------------- */
/* Group bookings                                                             */
/* -------------------------------------------------------------------------- */

export interface GroupBooking {
  id: string
  title: string
  vessel: string
  route: string
  filled: number
  slots: number
  closes: string
  perSlotCredits: number
}

export const groupBookings: GroupBooking[] = [
  { id: "G-204", title: "Shared VLCC — Fujairah loadout", vessel: "VLCC (2.0M bbl)", route: "Fujairah → Rotterdam", filled: 5, slots: 8, closes: "in 6 days", perSlotCredits: 900 },
  { id: "G-201", title: "Coastal storage syndicate", vessel: "Sohar tank farm", route: "Storage share", filled: 3, slots: 4, closes: "in 2 days", perSlotCredits: 500 },
  { id: "G-198", title: "Suezmax split — Red Sea", vessel: "Suezmax (1.0M bbl)", route: "Yanbu → Singapore", filled: 2, slots: 6, closes: "in 11 days", perSlotCredits: 700 },
]

/* -------------------------------------------------------------------------- */
/* Backup deals                                                               */
/* -------------------------------------------------------------------------- */

export interface BackupDeal {
  id: string
  counterparty: string
  supplies: string
  trigger: string
  terms: string
  signed: boolean
}

export const backupDeals: BackupDeal[] = [
  { id: "B-51", counterparty: "Gulf Crescent Energy", supplies: "Up to 150,000 bbl crude", trigger: "Activates only if the Strait closes for 48h+", terms: "Priced at 30-day pre-closure average + 6%. No standby fee.", signed: true },
  { id: "B-49", counterparty: "Meridian Petrochemicals", supplies: "1 VLCC berth priority", trigger: "Activates on network crisis declaration", terms: "Berth guaranteed within 72h. Credits deducted on use.", signed: true },
  { id: "B-47", counterparty: "Asterix Utilities", supplies: "90,000 bbl storage", trigger: "Activates on closure > 7 days", terms: "First-refusal storage. Small monthly reservation in credits.", signed: false },
]

/* -------------------------------------------------------------------------- */
/* Crisis rehearsal scenarios                                                 */
/* -------------------------------------------------------------------------- */

export interface Scenario {
  id: string
  label: string
  days: number
  stockDays: number
  costExposure: string
  stockpile: string
  coverage: number
}

export const scenarios: Scenario[] = [
  { id: "s7", label: "7-day closure", days: 7, stockDays: 21, costExposure: "Low — buffered by current stock", stockpile: "No action needed", coverage: 96 },
  { id: "s30", label: "30-day closure", days: 30, stockDays: 21, costExposure: "Moderate — ~9 day gap, +14% landed cost", stockpile: "Pre-commit 60,000 bbl storage + 1 tanker slot", coverage: 78 },
  { id: "s90", label: "90-day closure", days: 90, stockDays: 21, costExposure: "High — sustained rerouting, +38% landed cost", stockpile: "Activate all backup deals, join 2 group bookings", coverage: 61 },
]

/* -------------------------------------------------------------------------- */
/* Notifications                                                              */
/* -------------------------------------------------------------------------- */

export interface Notification {
  id: string
  kind: "approval" | "match" | "status" | "info"
  title: string
  detail: string
  time: string
  unread: boolean
}

export const notifications: Notification[] = [
  { id: "n1", kind: "match", title: "Request R-771 matched", detail: "60,000 bbl storage matched with Asterix Utilities.", time: "2h ago", unread: true },
  { id: "n2", kind: "approval", title: "Commitment approved", detail: "Your VLCC berth listing L-3081 is now live in the pool.", time: "5h ago", unread: true },
  { id: "n3", kind: "status", title: "Strait status: Monitoring", detail: "Insurance premiums rising in the Gulf. Index at 34.", time: "1d ago", unread: false },
  { id: "n4", kind: "info", title: "Group booking closing soon", detail: "Coastal storage syndicate G-201 closes in 2 days.", time: "1d ago", unread: false },
]

/* -------------------------------------------------------------------------- */
/* Company admin: approvals & team                                            */
/* -------------------------------------------------------------------------- */

export interface Approval {
  id: string
  type: "Commitment" | "Request"
  submittedBy: string
  detail: string
  submitted: string
}

export const pendingApprovals: Approval[] = [
  { id: "A-90", type: "Commitment", submittedBy: "J. Okafor", detail: "List 120,000 bbl storage at Sohar into the pool", submitted: "1h ago" },
  { id: "A-88", type: "Request", submittedBy: "M. Haddad", detail: "Request 1 × Suezmax slot, within 2 weeks", submitted: "3h ago" },
  { id: "A-85", type: "Commitment", submittedBy: "L. Fernandes", detail: "List 40,000 bpd pipeline allocation (Habshan–Fujairah)", submitted: "yesterday" },
]

export interface TeamMember {
  id: string
  name: string
  role: string
  lastActive: string
  status: "active" | "invited"
}

export const teamMembers: TeamMember[] = [
  { id: "t1", name: "Mariam Haddad", role: "Supply lead", lastActive: "12m ago", status: "active" },
  { id: "t2", name: "Jon Okafor", role: "Logistics analyst", lastActive: "1h ago", status: "active" },
  { id: "t3", name: "Lucas Fernandes", role: "Ops manager", lastActive: "yesterday", status: "active" },
  { id: "t4", name: "Priya Nair", role: "Trading desk", lastActive: "Invitation sent", status: "invited" },
]

export interface ReportRow {
  period: string
  swaps: number
  creditsEarned: number
  creditsSpent: number
  valueGained: string
}

export const companyReports: ReportRow[] = [
  { period: "Q1", swaps: 3, creditsEarned: 8200, creditsSpent: 3100, valueGained: "$0.9M avoided spot cost" },
  { period: "Q2", swaps: 5, creditsEarned: 11400, creditsSpent: 6800, valueGained: "$1.6M avoided spot cost" },
  { period: "Q3", swaps: 4, creditsEarned: 9700, creditsSpent: 5200, valueGained: "$1.2M avoided spot cost" },
]

/* -------------------------------------------------------------------------- */
/* Platform admin                                                             */
/* -------------------------------------------------------------------------- */

export interface PendingCompany {
  id: string
  name: string
  industry: string
  contact: string
  exposure: string
  submitted: string
}

export const pendingCompanies: PendingCompany[] = [
  { id: "V-22", name: "Cedar Bay Refining", industry: "Refiner", contact: "A. Rahman", exposure: "80% of feedstock transits the Strait; 18 days of stock.", submitted: "2h ago" },
  { id: "V-21", name: "Helix Chemicals", industry: "Manufacturer", contact: "S. Costa", exposure: "Naphtha imports fully Strait-dependent.", submitted: "6h ago" },
  { id: "V-19", name: "Aegis Power & Water", industry: "Utility", contact: "N. Ali", exposure: "Fuel oil for 2 GW generation, minimal buffer.", submitted: "1d ago" },
]

export interface MatchPair {
  id: string
  request: string
  requester: string
  supplier: string
  capacity: string
  confidence: number
  state: "matched" | "unmatched" | "urgent"
}

export const matchPairs: MatchPair[] = [
  { id: "M-410", request: "R-771", requester: "Delta Refining Co.", supplier: "Asterix Utilities", capacity: "60,000 bbl storage", confidence: 94, state: "matched" },
  { id: "M-409", request: "R-770", requester: "Helix Chemicals", supplier: "Gulf Crescent Energy", capacity: "220,000 bbl storage", confidence: 88, state: "matched" },
  { id: "M-408", request: "R-768", requester: "Delta Refining Co.", supplier: "—", capacity: "1 × Suezmax slot", confidence: 0, state: "unmatched" },
  { id: "M-407", request: "R-766", requester: "Cedar Bay Refining", supplier: "Northwind Shipping", capacity: "2 × Suezmax", confidence: 71, state: "urgent" },
]

export interface AuditEntry {
  id: string
  actor: string
  action: string
  time: string
}

export const auditLog: AuditEntry[] = [
  { id: "au1", actor: "Platform admin", action: "Approved membership: Cedar Bay Refining is pending final review", time: "2h ago" },
  { id: "au2", actor: "System", action: "Strait Closure Index updated to 34 (Monitoring)", time: "4h ago" },
  { id: "au3", actor: "Meridian (admin)", action: "Signed backup deal B-49 with Delta Refining Co.", time: "8h ago" },
  { id: "au4", actor: "Matching engine", action: "Matched R-771 ↔ Asterix Utilities (94% confidence)", time: "10h ago" },
  { id: "au5", actor: "Platform admin", action: "Approved membership: Orion Bulk Carriers", time: "yesterday" },
]

export const platformReports = {
  membershipGrowth: [
    { month: "Jan", members: 210 },
    { month: "Feb", members: 248 },
    { month: "Mar", members: 289 },
    { month: "Apr", members: 322 },
    { month: "May", members: 366 },
    { month: "Jun", members: 412 },
  ],
  creditsIssued: 2_140_000,
  creditsRedeemed: 855_500,
}
