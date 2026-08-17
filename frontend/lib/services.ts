"use client"

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  type Unsubscribe,
} from "firebase/firestore"
import { db } from "./firebase"
import type {
  CompanyDoc,
  UserDoc,
  CreditTransactionDoc,
  AuditLogEntryDoc,
  MembershipSnapshotDoc,
  ClosureIndexDoc,
  CapacityListingDoc,
  CapacityRequestDoc,
  MatchDoc,
  MatchStatus,
  GroupBookingDoc,
  BackupDealDoc,
  NotificationDoc,
  CapacityKind,
  NetworkStatus,
} from "./data"

/* Collection Names */
const COLLECTIONS = {
  COMPANIES: "companies",
  USERS: "users",
  LISTINGS: "capacityListings",
  REQUESTS: "capacityRequests",
  MATCHES: "matches",
  GROUP_BOOKINGS: "groupBookings",
  BACKUP_DEALS: "backupDeals",
  NOTIFICATIONS: "notifications",
  CREDIT_TRANSACTIONS: "creditTransactions",
  AUDIT_LOG: "auditLog",
  MEMBERSHIP_SNAPSHOTS: "membershipSnapshots",
  SYSTEM: "systemConfig",
}

const CLOSURE_INDEX_DOC_ID = "closureIndex"

export const DEFAULT_COMPANY_ID = "c-delta-refining"
export const DEFAULT_COMPANY_NAME = "Delta Refining Co."

/* -------------------------------------------------------------------------- */
/* Database Auto-Seeding                                                      */
/* -------------------------------------------------------------------------- */

export async function seedFirestoreIfEmpty() {
  try {
    const closureRef = doc(db, COLLECTIONS.SYSTEM, CLOSURE_INDEX_DOC_ID)
    const closureSnap = await getDoc(closureRef)

    if (!closureSnap.exists()) {
      await setDoc(closureRef, {
        currentValue: 34,
        status: "monitoring",
        lastUpdated: new Date().toISOString(),
        contributingSignals: [
          "Insurance premium index +18% in Gulf region",
          "Navigational advisory active at Strait choke point",
          "Automated capacity reserve threshold: Normal",
        ],
      })
    }

    // Seed Companies
    const companyRef = doc(db, COLLECTIONS.COMPANIES, DEFAULT_COMPANY_ID)
    const companySnap = await getDoc(companyRef)
    if (!companySnap.exists()) {
      await setDoc(companyRef, {
        id: DEFAULT_COMPANY_ID,
        name: DEFAULT_COMPANY_NAME,
        industryType: "Refiner",
        verificationStatus: "verified",
        creditBalance: 24850,
        currentStockDays: 21,
        createdAt: new Date().toISOString(),
      })
    }

    // Seed Listings if empty
    const listingsQuery = await getDocs(collection(db, COLLECTIONS.LISTINGS))
    if (listingsQuery.empty) {
      const initialListings: Omit<CapacityListingDoc, "id">[] = [
        {
          companyId: "c-meridian",
          company: "Meridian Petrochemicals",
          kind: "Tanker slot",
          amount: "1 × VLCC berth",
          window: "Rolling, 72h notice",
          region: "Fujairah",
          credits: 4200,
          status: "live",
          createdBy: "System Seed",
          createdAt: new Date().toISOString(),
        },
        {
          companyId: "c-gulf-crescent",
          company: "Gulf Crescent Energy",
          kind: "Storage",
          amount: "220,000 bbl",
          window: "Q3–Q4",
          region: "Sohar",
          credits: 2600,
          status: "live",
          createdBy: "System Seed",
          createdAt: new Date().toISOString(),
        },
        {
          companyId: "c-northwind",
          company: "Northwind Shipping",
          kind: "Tanker slot",
          amount: "2 × Suezmax",
          window: "On demand",
          region: "Fujairah",
          credits: 5100,
          status: "live",
          createdBy: "System Seed",
          createdAt: new Date().toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          company: DEFAULT_COMPANY_NAME,
          kind: "Pipeline allocation",
          amount: "40,000 bpd",
          window: "30-day activation",
          region: "Habshan–Fujairah",
          credits: 3800,
          status: "live",
          createdBy: "System Seed",
          createdAt: new Date().toISOString(),
        },
        {
          companyId: "c-asterix",
          company: "Asterix Utilities",
          kind: "Storage",
          amount: "90,000 bbl",
          window: "Q4",
          region: "Jebel Ali",
          credits: 1450,
          status: "live",
          createdBy: "System Seed",
          createdAt: new Date().toISOString(),
        },
      ]

      for (const item of initialListings) {
        await addDoc(collection(db, COLLECTIONS.LISTINGS), item)
      }
    }

    // Seed Requests if empty
    const requestsQuery = await getDocs(collection(db, COLLECTIONS.REQUESTS))
    if (requestsQuery.empty) {
      const initialRequests: Omit<CapacityRequestDoc, "id">[] = [
        {
          companyId: DEFAULT_COMPANY_ID,
          companyName: DEFAULT_COMPANY_NAME,
          kind: "Storage",
          amount: "60,000 bbl",
          timeframe: "Next 30 days",
          status: "matched",
          matchedWith: "Asterix Utilities",
          createdBy: "Mariam Haddad",
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          companyName: DEFAULT_COMPANY_NAME,
          kind: "Tanker slot",
          amount: "1 × Suezmax",
          timeframe: "Within 2 weeks",
          status: "searching",
          createdBy: "Mariam Haddad",
          createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          companyName: DEFAULT_COMPANY_NAME,
          kind: "Pipeline allocation",
          amount: "25,000 bpd",
          timeframe: "Only if the Strait closes",
          status: "pending_approval",
          createdBy: "Mariam Haddad",
          createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        },
      ]

      for (const item of initialRequests) {
        await addDoc(collection(db, COLLECTIONS.REQUESTS), item)
      }
    }

    // Seed Group Bookings if empty
    const bookingsQuery = await getDocs(collection(db, COLLECTIONS.GROUP_BOOKINGS))
    if (bookingsQuery.empty) {
      const initialBookings: Omit<GroupBookingDoc, "id">[] = [
        {
          title: "Shared VLCC — Fujairah loadout",
          vessel: "VLCC (2.0M bbl)",
          route: "Fujairah → Rotterdam",
          filled: 5,
          slots: 8,
          closes: "in 6 days",
          perSlotCredits: 900,
          participants: ["c-meridian", "c-gulf-crescent"],
          status: "open",
        },
        {
          title: "Coastal storage syndicate",
          vessel: "Sohar tank farm",
          route: "Storage share",
          filled: 3,
          slots: 4,
          closes: "in 2 days",
          perSlotCredits: 500,
          participants: ["c-asterix"],
          status: "open",
        },
        {
          title: "Suezmax split — Red Sea",
          vessel: "Suezmax (1.0M bbl)",
          route: "Yanbu → Singapore",
          filled: 2,
          slots: 6,
          closes: "in 11 days",
          perSlotCredits: 700,
          participants: [],
          status: "open",
        },
      ]

      for (const item of initialBookings) {
        await addDoc(collection(db, COLLECTIONS.GROUP_BOOKINGS), item)
      }
    }

    // Seed Backup Deals if empty
    const dealsQuery = await getDocs(collection(db, COLLECTIONS.BACKUP_DEALS))
    if (dealsQuery.empty) {
      const initialDeals: Omit<BackupDealDoc, "id">[] = [
        {
          companyId: DEFAULT_COMPANY_ID,
          partnerCompanyId: "c-gulf-crescent",
          counterparty: "Gulf Crescent Energy",
          supplies: "Up to 150,000 bbl crude",
          trigger: "Activates only if the Strait closes for 48h+",
          terms: "Priced at 30-day pre-closure average + 6%. No standby fee.",
          signed: true,
          signedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          partnerCompanyId: "c-meridian",
          counterparty: "Meridian Petrochemicals",
          supplies: "1 VLCC berth priority",
          trigger: "Activates on network crisis declaration",
          terms: "Berth guaranteed within 72h. Credits deducted on use.",
          signed: true,
          signedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          partnerCompanyId: "c-asterix",
          counterparty: "Asterix Utilities",
          supplies: "90,000 bbl storage",
          trigger: "Activates on closure > 7 days",
          terms: "First-refusal storage. Small monthly reservation in credits.",
          signed: false,
        },
      ]

      for (const item of initialDeals) {
        await addDoc(collection(db, COLLECTIONS.BACKUP_DEALS), item)
      }
    }

    // Seed Notifications if empty
    const notifsQuery = await getDocs(collection(db, COLLECTIONS.NOTIFICATIONS))
    if (notifsQuery.empty) {
      const initialNotifications: Omit<NotificationDoc, "id">[] = [
        {
          companyId: DEFAULT_COMPANY_ID,
          kind: "match",
          title: "Request R-771 matched",
          detail: "60,000 bbl storage matched with Asterix Utilities.",
          time: "2h ago",
          unread: true,
          createdAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          kind: "approval",
          title: "Commitment approved",
          detail: "Your pipeline allocation listing L-3070 is live in the pool.",
          time: "5h ago",
          unread: true,
          createdAt: new Date(Date.now() - 18000000).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          kind: "status",
          title: "Strait status: Monitoring",
          detail: "Insurance premiums rising in the Gulf. Closure Index at 34.",
          time: "1d ago",
          unread: false,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          kind: "info",
          title: "Group booking closing soon",
          detail: "Coastal storage syndicate G-201 closes in 2 days.",
          time: "1d ago",
          unread: false,
          createdAt: new Date(Date.now() - 90000000).toISOString(),
        },
      ]

      for (const item of initialNotifications) {
        await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), item)
      }
    }

    // Seed Users (Team Members) if empty
    const usersQuery = await getDocs(collection(db, COLLECTIONS.USERS))
    if (usersQuery.empty) {
      const initialUsers: Omit<UserDoc, "id">[] = [
        {
          companyId: DEFAULT_COMPANY_ID,
          name: "Mariam Haddad",
          email: "m.haddad@deltarefining.com",
          role: "user",
          title: "Supply lead",
          status: "active",
          lastLoginAt: "12m ago",
          createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          name: "Jon Okafor",
          email: "j.okafor@deltarefining.com",
          role: "user",
          title: "Logistics analyst",
          status: "active",
          lastLoginAt: "1h ago",
          createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          name: "Lucas Fernandes",
          email: "l.fernandes@deltarefining.com",
          role: "user",
          title: "Ops manager",
          status: "active",
          lastLoginAt: "yesterday",
          createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          name: "Priya Nair",
          email: "p.nair@deltarefining.com",
          role: "user",
          title: "Trading desk",
          status: "invited",
          lastLoginAt: "Invitation sent",
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        },
      ]

      for (const u of initialUsers) {
        await addDoc(collection(db, COLLECTIONS.USERS), u)
      }
    }

    // Seed Credit Transactions if empty
    const transactionsQuery = await getDocs(collection(db, COLLECTIONS.CREDIT_TRANSACTIONS))
    if (transactionsQuery.empty) {
      const initialTx: Omit<CreditTransactionDoc, "id">[] = [
        {
          companyId: DEFAULT_COMPANY_ID,
          type: "earned",
          amount: 8200,
          kind: "Listing matched — Tanker berth L-3081",
          period: "Q1",
          timestamp: new Date(2026, 1, 15).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          type: "spent",
          amount: 3100,
          kind: "Group booking slot — Shared VLCC G-204",
          period: "Q1",
          timestamp: new Date(2026, 2, 10).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          type: "earned",
          amount: 11400,
          kind: "Listing matched — Pipeline allocation L-3070",
          period: "Q2",
          timestamp: new Date(2026, 4, 18).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          type: "spent",
          amount: 6800,
          kind: "Storage draw — Sohar tank farm",
          period: "Q2",
          timestamp: new Date(2026, 5, 22).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          type: "earned",
          amount: 9700,
          kind: "Listing matched — Storage L-3079",
          period: "Q3",
          timestamp: new Date(2026, 7, 5).toISOString(),
        },
        {
          companyId: DEFAULT_COMPANY_ID,
          type: "spent",
          amount: 5200,
          kind: "Emergency storage swap — Asterix Utilities",
          period: "Q3",
          timestamp: new Date(2026, 7, 14).toISOString(),
        },
      ]

      for (const tx of initialTx) {
        await addDoc(collection(db, COLLECTIONS.CREDIT_TRANSACTIONS), tx)
      }
    }

    // Seed Pending Companies if empty
    const pendingCompQuery = await getDocs(query(collection(db, COLLECTIONS.COMPANIES), where("verificationStatus", "==", "pending")))
    if (pendingCompQuery.empty) {
      const initialPendingComps: Omit<CompanyDoc, "id">[] = [
        {
          name: "Cedar Bay Refining",
          industryType: "Refiner",
          contactName: "A. Rahman",
          verificationStatus: "pending",
          creditBalance: 15000,
          currentStockDays: 18,
          statedExposure: "80% of feedstock transits the Strait; 18 days of stock.",
          createdAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          name: "Helix Chemicals",
          industryType: "Manufacturer",
          contactName: "S. Costa",
          verificationStatus: "pending",
          creditBalance: 12000,
          currentStockDays: 14,
          statedExposure: "Naphtha imports fully Strait-dependent.",
          createdAt: new Date(Date.now() - 21600000).toISOString(),
        },
        {
          name: "Aegis Power & Water",
          industryType: "Utility",
          contactName: "N. Ali",
          verificationStatus: "pending",
          creditBalance: 18000,
          currentStockDays: 10,
          statedExposure: "Fuel oil for 2 GW generation, minimal buffer.",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ]

      for (const pc of initialPendingComps) {
        await addDoc(collection(db, COLLECTIONS.COMPANIES), pc)
      }
    }

    // Seed Audit Log if empty
    const auditQuery = await getDocs(collection(db, COLLECTIONS.AUDIT_LOG))
    if (auditQuery.empty) {
      const initialAudit: Omit<AuditLogEntryDoc, "id">[] = [
        {
          actor: "Platform admin",
          action: "Approved membership: Cedar Bay Refining is pending final review",
          timestamp: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          actor: "System",
          action: "Strait Closure Index updated to 34 (Monitoring)",
          timestamp: new Date(Date.now() - 14400000).toISOString(),
        },
        {
          actor: "Meridian (admin)",
          action: "Signed backup deal B-49 with Delta Refining Co.",
          timestamp: new Date(Date.now() - 28800000).toISOString(),
        },
        {
          actor: "Matching engine",
          action: "Matched R-771 ↔ Asterix Utilities (94% confidence)",
          timestamp: new Date(Date.now() - 36000000).toISOString(),
        },
      ]

      for (const a of initialAudit) {
        await addDoc(collection(db, COLLECTIONS.AUDIT_LOG), a)
      }
    }

    // Seed Membership Snapshots if empty
    const snapsQuery = await getDocs(collection(db, COLLECTIONS.MEMBERSHIP_SNAPSHOTS))
    if (snapsQuery.empty) {
      const initialSnapshots: Omit<MembershipSnapshotDoc, "id">[] = [
        { month: "Jan", members: 210, timestamp: new Date(2026, 0, 1).toISOString() },
        { month: "Feb", members: 248, timestamp: new Date(2026, 1, 1).toISOString() },
        { month: "Mar", members: 289, timestamp: new Date(2026, 2, 1).toISOString() },
        { month: "Apr", members: 322, timestamp: new Date(2026, 3, 1).toISOString() },
        { month: "May", members: 366, timestamp: new Date(2026, 4, 1).toISOString() },
        { month: "Jun", members: 412, timestamp: new Date(2026, 5, 1).toISOString() },
      ]

      for (const s of initialSnapshots) {
        await addDoc(collection(db, COLLECTIONS.MEMBERSHIP_SNAPSHOTS), s)
      }
    }

    // Seed Matches if empty
    const matchesQuery = await getDocs(collection(db, COLLECTIONS.MATCHES))
    if (matchesQuery.empty) {
      const initialMatches: Omit<MatchDoc, "id">[] = [
        {
          requestId: "req-771-storage",
          requestingCompanyId: DEFAULT_COMPANY_ID,
          requestingCompany: DEFAULT_COMPANY_NAME,
          providingCompanyId: "c-asterix",
          providingCompany: "Asterix Utilities",
          resourceKind: "Storage",
          capacityAmount: "60,000 bbl",
          confidenceScore: 94,
          confidenceTier: "high",
          status: "Auto-Matched",
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
          matchReason: "Automated high-confidence match: exact storage specification, regional berth alignment, 94% fit score.",
          timeframe: "Next 30 days",
          region: "Jebel Ali",
        },
        {
          requestId: "req-770-storage",
          requestingCompanyId: "c-helix",
          requestingCompany: "Helix Chemicals",
          providingCompanyId: "c-gulf-crescent",
          providingCompany: "Gulf Crescent Energy",
          resourceKind: "Storage",
          capacityAmount: "220,000 bbl",
          confidenceScore: 88,
          confidenceTier: "high",
          status: "Auto-Matched",
          createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
          matchReason: "Automated high-confidence match: chemical grade bulk storage reserve.",
          timeframe: "Q3-Q4",
          region: "Sohar",
        },
        {
          requestId: "req-766-suezmax",
          requestingCompanyId: "c-cedar-bay",
          requestingCompany: "Cedar Bay Refining",
          providingCompanyId: "c-northwind",
          providingCompany: "Northwind Shipping",
          resourceKind: "Tanker slot",
          capacityAmount: "2 × Suezmax",
          confidenceScore: 71,
          confidenceTier: "medium",
          status: "Needs Review",
          createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
          matchReason: "Review Queue: volume matches 85% of target window, regional ETA requires Platform Admin manual approval.",
          timeframe: "Within 2 weeks",
          region: "Fujairah",
        },
        {
          requestId: "req-768-suezmax",
          requestingCompanyId: DEFAULT_COMPANY_ID,
          requestingCompany: DEFAULT_COMPANY_NAME,
          resourceKind: "Tanker slot",
          capacityAmount: "1 × Suezmax",
          confidenceScore: 35,
          confidenceTier: "low",
          status: "Pending",
          createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
          matchReason: "Pending pool allocation: candidate searching active in Fujairah berth pool.",
          timeframe: "Within 2 weeks",
          region: "Fujairah",
        },
      ]

      for (const m of initialMatches) {
        await addDoc(collection(db, COLLECTIONS.MATCHES), m)
      }
    }
  } catch (err) {
    console.warn("Auto-seeding error (non-fatal):", err)
  }
}

export async function logAuditEntry(actor: string, action: string, relatedEntityId?: string) {
  try {
    const entry: Omit<AuditLogEntryDoc, "id"> = {
      actor,
      action,
      timestamp: new Date().toISOString(),
      ...(relatedEntityId ? { relatedEntityId } : {}),
    }
    await addDoc(collection(db, COLLECTIONS.AUDIT_LOG), entry)
  } catch (err) {
    console.warn("Audit log error:", err)
  }
}

/* -------------------------------------------------------------------------- */
/* Real-time Subscriptions & Actions                                          */
/* -------------------------------------------------------------------------- */

// 1. Company Profile
export function subscribeCompany(companyId: string, callback: (company: CompanyDoc | null) => void): Unsubscribe {
  const ref = doc(db, COLLECTIONS.COMPANIES, companyId)
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      callback({ id: snap.id, ...snap.data() } as CompanyDoc)
    } else {
      callback(null)
    }
  })
}

export async function verifyCompany(companyId: string, status: "verified" | "pending" | "rejected") {
  const ref = doc(db, COLLECTIONS.COMPANIES, companyId)
  await updateDoc(ref, { verificationStatus: status })
}

export async function updateCompanyStockDays(companyId: string, stockDays: number) {
  const ref = doc(db, COLLECTIONS.COMPANIES, companyId)
  await updateDoc(ref, { currentStockDays: stockDays })
}

// 2. Closure Index
export function subscribeClosureIndex(callback: (data: ClosureIndexDoc) => void): Unsubscribe {
  const ref = doc(db, COLLECTIONS.SYSTEM, CLOSURE_INDEX_DOC_ID)
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      callback(snap.data() as ClosureIndexDoc)
    } else {
      callback({
        currentValue: 34,
        status: "monitoring",
        lastUpdated: new Date().toISOString(),
        contributingSignals: [],
      })
    }
  })
}

export async function updateClosureIndex(value: number) {
  const ref = doc(db, COLLECTIONS.SYSTEM, CLOSURE_INDEX_DOC_ID)
  let status: NetworkStatus = "calm"
  if (value >= 70) status = "crisis"
  else if (value >= 40) status = "monitoring"

  await updateDoc(ref, {
    currentValue: value,
    status,
    lastUpdated: new Date().toISOString(),
  })
}

// 3. Capacity Listings
export function subscribeCapacityListings(callback: (listings: CapacityListingDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.LISTINGS)
  return onSnapshot(ref, (snap) => {
    const items: CapacityListingDoc[] = snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    })) as CapacityListingDoc[]
    callback(items)
  })
}

export async function proposeCapacityListing(params: {
  companyId: string
  companyName: string
  kind: CapacityKind
  amount: string
  window: string
  region?: string
  credits?: number
  createdBy: string
}) {
  const newListing: Omit<CapacityListingDoc, "id"> = {
    companyId: params.companyId,
    company: params.companyName,
    kind: params.kind,
    amount: params.amount,
    window: params.window,
    region: params.region || "Fujairah",
    credits: params.credits || 2500,
    status: "pending_approval",
    createdBy: params.createdBy,
    createdAt: new Date().toISOString(),
  }

  const res = await addDoc(collection(db, COLLECTIONS.LISTINGS), newListing)

  // Notify company
  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    companyId: params.companyId,
    kind: "approval",
    title: "Proposal submitted for admin review",
    detail: `Your ${params.kind} (${params.amount}) proposal has been sent to your company admin for approval.`,
    time: "Just now",
    unread: true,
    createdAt: new Date().toISOString(),
  })

  return res.id
}

export async function approveCapacityListing(listingId: string) {
  const ref = doc(db, COLLECTIONS.LISTINGS, listingId)
  await updateDoc(ref, { status: "live" })
}

// 4. Capacity Requests & Matching Engine
export function subscribeCompanyRequests(companyId: string, callback: (requests: CapacityRequestDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.REQUESTS)
  const q = companyId ? query(ref, where("companyId", "==", companyId)) : query(ref)
  return onSnapshot(q, (snap) => {
    const items: CapacityRequestDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as CapacityRequestDoc[]
    // Sort descending by createdAt
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    callback(items)
  })
}

export async function createCapacityRequest(params: {
  companyId: string
  companyName: string
  kind: CapacityKind
  amount: string
  timeframe: string
  createdBy: string
}) {
  const newRequest: Omit<CapacityRequestDoc, "id"> = {
    companyId: params.companyId,
    companyName: params.companyName,
    kind: params.kind,
    amount: params.amount,
    timeframe: params.timeframe,
    status: "pending_approval",
    createdBy: params.createdBy,
    createdAt: new Date().toISOString(),
  }

  const docRef = await addDoc(collection(db, COLLECTIONS.REQUESTS), newRequest)
  const reqId = docRef.id

  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    companyId: params.companyId,
    kind: "approval",
    title: "Capacity request submitted for admin review",
    detail: `Your request for ${params.kind} (${params.amount}) was submitted and requires company admin sign-off.`,
    time: "Just now",
    unread: true,
    createdAt: new Date().toISOString(),
  })

  return reqId
}

export async function runMatchingEngine(requestId: string, kind: CapacityKind, companyId: string, companyName: string) {
  try {
    const reqRef = doc(db, COLLECTIONS.REQUESTS, requestId)
    const reqSnap = await getDoc(reqRef)
    if (!reqSnap.exists()) return
    const reqData = reqSnap.data() as CapacityRequestDoc

    const listingsRef = collection(db, COLLECTIONS.LISTINGS)
    const qListings = query(listingsRef, where("status", "==", "live"))
    const snapListings = await getDocs(qListings)

    const candidates = snapListings.docs
      .map((d) => ({ id: d.id, ...d.data() }) as CapacityListingDoc)
      .filter((l) => l.companyId !== companyId)

    let bestCandidate: CapacityListingDoc | null = null
    let highestScore = 0

    for (const cand of candidates) {
      let score = 0
      if (cand.kind === kind) score += 60
      else continue

      if (cand.region && cand.region.toLowerCase() === (reqData.timeframe || "").toLowerCase()) {
        score += 15
      } else {
        score += 10
      }

      const reqNum = parseInt(reqData.amount) || 50000
      const candNum = parseInt(cand.amount) || 50000
      const ratio = Math.min(1.0, candNum / reqNum)
      score += Math.round(ratio * 20)
      score += 5

      if (score > highestScore) {
        highestScore = score
        bestCandidate = cand
      }
    }

    const confidenceScore = Math.min(98, Math.max(35, highestScore || 35))
    let confidenceTier: "high" | "medium" | "low" = "low"
    let matchStatus: MatchStatus = "Pending"

    if (confidenceScore >= 80) {
      confidenceTier = "high"
      matchStatus = "Auto-Matched"
    } else if (confidenceScore >= 40) {
      confidenceTier = "medium"
      matchStatus = "Needs Review"
    } else {
      confidenceTier = "low"
      matchStatus = "Pending"
    }

    if (bestCandidate && matchStatus === "Auto-Matched") {
      await updateDoc(reqRef, {
        status: "matched",
        matchedWith: bestCandidate.company,
        matchedListingId: bestCandidate.id,
        matchedCompanyId: bestCandidate.companyId,
      })

      const listingRef = doc(db, COLLECTIONS.LISTINGS, bestCandidate.id)
      await updateDoc(listingRef, { status: "matched" })

      await addDoc(collection(db, COLLECTIONS.MATCHES), {
        requestId,
        listingId: bestCandidate.id,
        requestingCompanyId: companyId,
        requestingCompany: companyName,
        providingCompanyId: bestCandidate.companyId,
        providingCompany: bestCandidate.company,
        resourceKind: kind,
        capacityAmount: reqData.amount,
        confidenceScore,
        confidenceTier,
        status: "Auto-Matched",
        createdAt: new Date().toISOString(),
        matchReason: `Automated high-confidence match (${confidenceScore}% score): exact capacity fit with ${bestCandidate.company}.`,
        timeframe: reqData.timeframe,
        region: bestCandidate.region || "Gulf Region",
      })

      await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
        companyId,
        kind: "match",
        title: `Auto-Matched with ${bestCandidate.company}`,
        detail: `High confidence match (${confidenceScore}%) achieved for ${kind} (${reqData.amount}).`,
        time: "Just now",
        unread: true,
        createdAt: new Date().toISOString(),
      })

      await logAuditEntry("Matching Engine", `Auto-Matched request R-${requestId.substring(0, 6)} ↔ ${bestCandidate.company} (${confidenceScore}% score)`, requestId)
    } else if (bestCandidate && matchStatus === "Needs Review") {
      await updateDoc(reqRef, {
        status: "needs_review",
        matchedWith: bestCandidate.company,
        matchedListingId: bestCandidate.id,
        matchedCompanyId: bestCandidate.companyId,
      })

      await addDoc(collection(db, COLLECTIONS.MATCHES), {
        requestId,
        listingId: bestCandidate.id,
        requestingCompanyId: companyId,
        requestingCompany: companyName,
        providingCompanyId: bestCandidate.companyId,
        providingCompany: bestCandidate.company,
        resourceKind: kind,
        capacityAmount: reqData.amount,
        confidenceScore,
        confidenceTier,
        status: "Needs Review",
        createdAt: new Date().toISOString(),
        matchReason: `Uncertain match (${confidenceScore}% score): candidate ${bestCandidate.company} requires Platform Admin approval.`,
        timeframe: reqData.timeframe,
        region: bestCandidate.region || "Gulf Region",
      })

      await logAuditEntry("Matching Engine", `Queued match R-${requestId.substring(0, 6)} for Platform Admin review (${confidenceScore}% score)`, requestId)
    } else {
      await addDoc(collection(db, COLLECTIONS.MATCHES), {
        requestId,
        requestingCompanyId: companyId,
        requestingCompany: companyName,
        resourceKind: kind,
        capacityAmount: reqData.amount,
        confidenceScore: 35,
        confidenceTier: "low",
        status: "Pending",
        createdAt: new Date().toISOString(),
        matchReason: "Searching pool: pending live capacity listing match.",
        timeframe: reqData.timeframe,
      })
    }
  } catch (err) {
    console.error("Matching engine error:", err)
  }
}

export function subscribeMatches(callback: (matches: MatchDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.MATCHES)
  return onSnapshot(ref, (snap) => {
    const items: MatchDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as MatchDoc[]
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    callback(items)
  })
}

export async function approveMatchByPlatformAdmin(matchId: string, actorName = "Platform admin") {
  const matchRef = doc(db, COLLECTIONS.MATCHES, matchId)
  const matchSnap = await getDoc(matchRef)
  if (!matchSnap.exists()) return
  const matchData = matchSnap.data() as MatchDoc

  await updateDoc(matchRef, {
    status: "Approved",
    updatedAt: new Date().toISOString(),
  })

  if (matchData.requestId) {
    const reqRef = doc(db, COLLECTIONS.REQUESTS, matchData.requestId)
    await updateDoc(reqRef, {
      status: "matched",
      matchedWith: matchData.providingCompany || "Network Pool",
    })
  }

  if (matchData.listingId) {
    const listRef = doc(db, COLLECTIONS.LISTINGS, matchData.listingId)
    await updateDoc(listRef, {
      status: "matched",
    })
  }

  await logAuditEntry(actorName, `Manually approved match M-${matchId.substring(0, 6)}: ${matchData.requestingCompany} ↔ ${matchData.providingCompany || "Network Pool"}`)

  if (matchData.requestingCompanyId) {
    await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
      companyId: matchData.requestingCompanyId,
      kind: "match",
      title: "Match Approved by Platform Admin",
      detail: `Your request for ${matchData.resourceKind} (${matchData.capacityAmount}) match with ${matchData.providingCompany || "partner"} was confirmed.`,
      time: "Just now",
      unread: true,
      createdAt: new Date().toISOString(),
    })
  }
}

export async function rejectMatchByPlatformAdmin(matchId: string, reason?: string, actorName = "Platform admin") {
  const matchRef = doc(db, COLLECTIONS.MATCHES, matchId)
  const matchSnap = await getDoc(matchRef)
  if (!matchSnap.exists()) return
  const matchData = matchSnap.data() as MatchDoc

  await updateDoc(matchRef, {
    status: "Rejected",
    matchReason: reason ? `Rejected by Platform Admin: ${reason}` : "Match declined during Platform Admin review.",
    updatedAt: new Date().toISOString(),
  })

  if (matchData.requestId) {
    const reqRef = doc(db, COLLECTIONS.REQUESTS, matchData.requestId)
    await updateDoc(reqRef, {
      status: "searching",
      matchedWith: "",
    })
  }

  await logAuditEntry(actorName, `Rejected match M-${matchId.substring(0, 6)}: ${matchData.requestingCompany}`)
}

export async function triggerGlobalMatchingSweep(actorName = "Platform admin") {
  const reqRef = collection(db, COLLECTIONS.REQUESTS)
  const q = query(reqRef, where("status", "==", "searching"))
  const snap = await getDocs(q)

  for (const docSnap of snap.docs) {
    const req = docSnap.data() as CapacityRequestDoc
    await runMatchingEngine(docSnap.id, req.kind, req.companyId, req.companyName)
  }

  await logAuditEntry(actorName, `Triggered global matching engine sweep across ${snap.docs.length} active requests.`)
}

// 5. Group Bookings
export function subscribeGroupBookings(callback: (bookings: GroupBookingDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.GROUP_BOOKINGS)
  return onSnapshot(ref, (snap) => {
    const items: GroupBookingDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as GroupBookingDoc[]
    callback(items)
  })
}

export async function joinGroupBooking(bookingId: string, companyId: string) {
  const bookingRef = doc(db, COLLECTIONS.GROUP_BOOKINGS, bookingId)
  const companyRef = doc(db, COLLECTIONS.COMPANIES, companyId)

  await runTransaction(db, async (transaction) => {
    const bookingSnap = await transaction.get(bookingRef)
    const companySnap = await transaction.get(companyRef)

    if (!bookingSnap.exists()) throw new Error("Group booking not found")
    if (!companySnap.exists()) throw new Error("Company profile not found")

    const booking = bookingSnap.data() as GroupBookingDoc
    const company = companySnap.data() as CompanyDoc

    const participants = booking.participants || []
    const isJoined = participants.includes(companyId)

    if (isJoined) {
      // Leave group booking
      const newParticipants = participants.filter((p) => p !== companyId)
      const newFilled = Math.max(0, booking.filled - 1)
      transaction.update(bookingRef, {
        participants: newParticipants,
        filled: newFilled,
        status: "open",
      })
      // Refund credits
      transaction.update(companyRef, {
        creditBalance: (company.creditBalance || 0) + booking.perSlotCredits,
      })
    } else {
      // Join group booking
      if (booking.filled >= booking.slots) throw new Error("This syndicate is fully booked")
      if ((company.creditBalance || 0) < booking.perSlotCredits) {
        throw new Error("Insufficient credit balance to reserve slot")
      }

      const newParticipants = [...participants, companyId]
      const newFilled = booking.filled + 1
      const isFull = newFilled >= booking.slots

      transaction.update(bookingRef, {
        participants: newParticipants,
        filled: newFilled,
        status: isFull ? "full" : "open",
      })
      transaction.update(companyRef, {
        creditBalance: company.creditBalance - booking.perSlotCredits,
      })
    }
  })

  // Add notification
  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    companyId: companyId,
    kind: "info",
    title: "Group booking updated",
    detail: `Your slot reservation status was updated for syndicate ${bookingId}.`,
    time: "Just now",
    unread: true,
    createdAt: new Date().toISOString(),
  })
}

// 6. Backup Deals
export function subscribeBackupDeals(companyId: string, callback: (deals: BackupDealDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.BACKUP_DEALS)
  return onSnapshot(ref, (snap) => {
    const items: BackupDealDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as BackupDealDoc[]
    const filtered = items.filter((d) => d.companyId === companyId || d.partnerCompanyId === companyId)
    callback(filtered)
  })
}

export async function signBackupDeal(dealId: string) {
  const ref = doc(db, COLLECTIONS.BACKUP_DEALS, dealId)
  await updateDoc(ref, {
    signed: true,
    signedAt: new Date().toISOString(),
  })
}

// 7. Notifications
export function subscribeNotifications(companyId: string, callback: (notifs: NotificationDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.NOTIFICATIONS)
  const q = query(ref, where("companyId", "==", companyId))
  return onSnapshot(q, (snap) => {
    const items: NotificationDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as NotificationDoc[]
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    callback(items)
  })
}

export async function markNotificationRead(notificationId: string) {
  const ref = doc(db, COLLECTIONS.NOTIFICATIONS, notificationId)
  await updateDoc(ref, { unread: false })
}

export async function updateUserProfileAndCompany(params: {
  companyId: string
  companyName: string
  industryType: string
  userName: string
  currentStockDays?: number
}) {
  const companyRef = doc(db, COLLECTIONS.COMPANIES, params.companyId)
  await updateDoc(companyRef, {
    name: params.companyName,
    industryType: params.industryType,
    ...(params.currentStockDays !== undefined ? { currentStockDays: params.currentStockDays } : {}),
  })
}

/* -------------------------------------------------------------------------- */
/* 8. Company Admin Functions                                                 */
/* -------------------------------------------------------------------------- */

export interface PendingApprovalItem {
  id: string
  collection: "listings" | "requests"
  type: "Commitment" | "Request"
  submittedBy: string
  submitterId?: string
  companyName?: string
  detail: string
  submitted: string
  createdAt: string
  kind: CapacityKind
  amount: string
  region?: string
  window?: string
  timeframe?: string
  credits?: number
  status: string
}

export function subscribeCompanyPendingApprovals(
  companyId: string,
  callback: (items: PendingApprovalItem[]) => void
): Unsubscribe {
  const listingsRef = collection(db, COLLECTIONS.LISTINGS)
  const qListings = query(listingsRef, where("companyId", "==", companyId), where("status", "==", "pending_approval"))

  const requestsRef = collection(db, COLLECTIONS.REQUESTS)
  const qRequests = query(requestsRef, where("companyId", "==", companyId), where("status", "==", "pending_approval"))

  let currentListings: PendingApprovalItem[] = []
  let currentRequests: PendingApprovalItem[] = []

  function emit() {
    const combined = [...currentListings, ...currentRequests]
    combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    callback(combined)
  }

  const unsub1 = onSnapshot(qListings, (snap) => {
    currentListings = snap.docs.map((d) => {
      const data = d.data() as CapacityListingDoc
      return {
        id: d.id,
        collection: "listings",
        type: "Commitment",
        submittedBy: data.createdBy || "Team member",
        submitterId: data.createdBy,
        companyName: data.company || "Company",
        detail: `List ${data.amount} (${data.kind}) into the pool`,
        submitted: "Pending Approval",
        createdAt: data.createdAt || new Date().toISOString(),
        kind: data.kind,
        amount: data.amount,
        region: data.region || "Fujairah",
        window: data.window || "Flexible",
        credits: data.credits || 2500,
        status: data.status,
      }
    })
    emit()
  })

  const unsub2 = onSnapshot(qRequests, (snap) => {
    currentRequests = snap.docs.map((d) => {
      const data = d.data() as CapacityRequestDoc
      return {
        id: d.id,
        collection: "requests",
        type: "Request",
        submittedBy: data.createdBy || "Team member",
        submitterId: data.createdBy,
        companyName: data.companyName || "Company",
        detail: `Request ${data.amount} (${data.kind}) — ${data.timeframe}`,
        submitted: "Pending Approval",
        createdAt: data.createdAt || new Date().toISOString(),
        kind: data.kind,
        amount: data.amount,
        timeframe: data.timeframe || "Immediate",
        status: data.status,
      }
    })
    emit()
  })

  return () => {
    unsub1()
    unsub2()
  }
}

export async function approveListingByAdmin(listingId: string, companyId: string) {
  const ref = doc(db, COLLECTIONS.LISTINGS, listingId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return
  const data = snap.data() as CapacityListingDoc

  await updateDoc(ref, { status: "live" })

  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    companyId,
    kind: "approval",
    title: "Commitment approved",
    detail: `Your listing for ${data.amount} (${data.kind}) is now live in the network pool.`,
    time: "Just now",
    unread: true,
    createdAt: new Date().toISOString(),
  })
}

export async function approveRequestByAdmin(requestId: string, companyId: string) {
  const ref = doc(db, COLLECTIONS.REQUESTS, requestId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return
  const data = snap.data() as CapacityRequestDoc

  await updateDoc(ref, { status: "searching" })

  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    companyId,
    kind: "approval",
    title: "Capacity request approved",
    detail: `Your request for ${data.amount} (${data.kind}) has been approved and is searching for network matches.`,
    time: "Just now",
    unread: true,
    createdAt: new Date().toISOString(),
  })

  await runMatchingEngine(requestId, data.kind, data.companyId, data.companyName)
}

export async function declineItemByAdmin(
  targetCollection: "listings" | "requests",
  itemId: string,
  companyId: string,
  reason?: string
) {
  const colName = targetCollection === "listings" ? COLLECTIONS.LISTINGS : COLLECTIONS.REQUESTS
  const ref = doc(db, colName, itemId)
  await updateDoc(ref, { status: "declined" })

  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    companyId,
    kind: "status",
    title: "Submission declined",
    detail: reason ? `Your submission was declined: ${reason}` : "Your submission was declined by your company admin.",
    time: "Just now",
    unread: true,
    createdAt: new Date().toISOString(),
  })
}

export function subscribeCompanyTeam(companyId: string, callback: (users: UserDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.USERS)
  const q = query(ref, where("companyId", "==", companyId))
  return onSnapshot(q, (snap) => {
    const items: UserDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as UserDoc[]
    items.sort((a, b) => (a.status === "active" ? -1 : 1))
    callback(items)
  })
}

export async function inviteTeamMember(params: {
  companyId: string
  name: string
  email: string
  role: "user" | "company-admin"
  title: string
}) {
  const newUser: Omit<UserDoc, "id"> = {
    companyId: params.companyId,
    name: params.name,
    email: params.email,
    role: params.role,
    title: params.title,
    status: "invited",
    lastLoginAt: "Invitation sent",
    createdAt: new Date().toISOString(),
  }
  await addDoc(collection(db, COLLECTIONS.USERS), newUser)
}

export function subscribeCreditTransactions(companyId: string, callback: (txs: CreditTransactionDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.CREDIT_TRANSACTIONS)
  const q = query(ref, where("companyId", "==", companyId))
  return onSnapshot(q, (snap) => {
    const items: CreditTransactionDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as CreditTransactionDoc[]
    items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    callback(items)
  })
}

export async function updateCompanySettings(params: {
  companyId: string
  name: string
  industryType: string
  primaryRegion: string
  currentStockDays: number
}) {
  const ref = doc(db, COLLECTIONS.COMPANIES, params.companyId)
  await updateDoc(ref, {
    name: params.name,
    industryType: params.industryType,
    primaryRegion: params.primaryRegion,
    currentStockDays: params.currentStockDays,
  })
}

/* -------------------------------------------------------------------------- */
/* 9. Platform Admin Functions                                                */
/* -------------------------------------------------------------------------- */

export function subscribePendingCompanies(callback: (companies: CompanyDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.COMPANIES)
  const q = query(ref, where("verificationStatus", "==", "pending"))
  return onSnapshot(q, (snap) => {
    const items: CompanyDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as CompanyDoc[]
    callback(items)
  })
}

export function subscribeAllCompanies(callback: (companies: CompanyDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.COMPANIES)
  return onSnapshot(ref, (snap) => {
    const items: CompanyDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as CompanyDoc[]
    callback(items)
  })
}

export async function approveCompanyMembership(companyId: string, companyName: string) {
  const ref = doc(db, COLLECTIONS.COMPANIES, companyId)
  await updateDoc(ref, {
    verificationStatus: "verified",
    verifiedAt: new Date().toISOString(),
  })

  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    companyId,
    kind: "approval",
    title: "Membership Verified",
    detail: "Your company platform membership has been approved. Network capacity pooling is unlocked.",
    time: "Just now",
    unread: true,
    createdAt: new Date().toISOString(),
  })

  await logAuditEntry("Platform admin", `Approved membership: ${companyName}`, companyId)
}

export async function rejectCompanyMembership(companyId: string, companyName: string, reason?: string) {
  const ref = doc(db, COLLECTIONS.COMPANIES, companyId)
  await updateDoc(ref, {
    verificationStatus: "rejected",
  })

  await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
    companyId,
    kind: "status",
    title: "Membership Application Status",
    detail: reason ? `Application declined: ${reason}` : "Your membership application was declined.",
    time: "Just now",
    unread: true,
    createdAt: new Date().toISOString(),
  })

  await logAuditEntry("Platform admin", `Declined membership: ${companyName}`, companyId)
}

export async function setNetworkPostureByAdmin(newStatus: NetworkStatus, actorName = "Platform admin") {
  const closureRef = doc(db, COLLECTIONS.SYSTEM, CLOSURE_INDEX_DOC_ID)
  const val = newStatus === "crisis" ? 91 : newStatus === "monitoring" ? 34 : 12

  await updateDoc(closureRef, {
    status: newStatus,
    currentValue: val,
    lastUpdated: new Date().toISOString(),
  })

  await logAuditEntry(actorName, `Set network posture to ${newStatus.toUpperCase()} (Index: ${val})`)
}

export async function confirmOrAssignMatch(params: {
  requestId: string
  listingId?: string
  actorName?: string
}) {
  const reqRef = doc(db, COLLECTIONS.REQUESTS, params.requestId)
  const reqSnap = await getDoc(reqRef)
  if (!reqSnap.exists()) return
  const reqData = reqSnap.data() as CapacityRequestDoc

  let matchedPartner = "Network Pool"
  let matchedListingId = params.listingId

  if (params.listingId) {
    const listRef = doc(db, COLLECTIONS.LISTINGS, params.listingId)
    const listSnap = await getDoc(listRef)
    if (listSnap.exists()) {
      const listData = listSnap.data() as CapacityListingDoc
      matchedPartner = listData.company
      await updateDoc(listRef, { status: "matched" })
    }
  }

  await updateDoc(reqRef, {
    status: "matched",
    matchedWith: matchedPartner,
    matchedListingId: matchedListingId || "",
  })

  await logAuditEntry(
    params.actorName || "Platform admin",
    `Matched request R-${params.requestId.substring(0, 6)} ↔ ${matchedPartner}`,
    params.requestId
  )
}

export function subscribeAuditLog(callback: (logs: AuditLogEntryDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.AUDIT_LOG)
  return onSnapshot(ref, (snap) => {
    const items: AuditLogEntryDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as AuditLogEntryDoc[]
    items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    callback(items)
  })
}

export function subscribeMembershipSnapshots(callback: (snaps: MembershipSnapshotDoc[]) => void): Unsubscribe {
  const ref = collection(db, COLLECTIONS.MEMBERSHIP_SNAPSHOTS)
  return onSnapshot(ref, (snap) => {
    const items: MembershipSnapshotDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as MembershipSnapshotDoc[]
    items.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
    callback(items)
  })
}



