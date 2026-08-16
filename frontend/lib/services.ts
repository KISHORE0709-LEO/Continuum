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
  ClosureIndexDoc,
  CapacityListingDoc,
  CapacityRequestDoc,
  GroupBookingDoc,
  BackupDealDoc,
  NotificationDoc,
  CapacityKind,
  NetworkStatus,
} from "./data"

/* Collection Names */
const COLLECTIONS = {
  COMPANIES: "companies",
  LISTINGS: "capacityListings",
  REQUESTS: "capacityRequests",
  GROUP_BOOKINGS: "groupBookings",
  BACKUP_DEALS: "backupDeals",
  NOTIFICATIONS: "notifications",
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
  } catch (err) {
    console.warn("Auto-seeding error (non-fatal):", err)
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
  const q = query(ref, where("companyId", "==", companyId))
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
    status: "searching",
    createdBy: params.createdBy,
    createdAt: new Date().toISOString(),
  }

  const docRef = await addDoc(collection(db, COLLECTIONS.REQUESTS), newRequest)
  const reqId = docRef.id

  // Run automated matching logic
  await runMatchingEngine(reqId, params.kind, params.companyId, params.companyName)

  return reqId
}

export async function runMatchingEngine(requestId: string, kind: CapacityKind, companyId: string, companyName: string) {
  try {
    // Find live listings in pool matching the requested capacity kind from OTHER companies
    const listingsRef = collection(db, COLLECTIONS.LISTINGS)
    const q = query(listingsRef, where("kind", "==", kind), where("status", "==", "live"))
    const snap = await getDocs(q)

    const candidates = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as CapacityListingDoc)
      .filter((l) => l.companyId !== companyId)

    if (candidates.length > 0) {
      const matchedListing = candidates[0]

      // Match found: update request and listing
      const reqRef = doc(db, COLLECTIONS.REQUESTS, requestId)
      await updateDoc(reqRef, {
        status: "matched",
        matchedWith: matchedListing.company,
        matchedListingId: matchedListing.id,
        matchedCompanyId: matchedListing.companyId,
      })

      const listingRef = doc(db, COLLECTIONS.LISTINGS, matchedListing.id)
      await updateDoc(listingRef, {
        status: "matched",
      })

      // Notify requester
      await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
        companyId: companyId,
        kind: "match",
        title: `Request matched with ${matchedListing.company}`,
        detail: `Your request for ${kind} matched live pool capacity from ${matchedListing.company}.`,
        time: "Just now",
        unread: true,
        createdAt: new Date().toISOString(),
      })

      // Notify supplier
      await addDoc(collection(db, COLLECTIONS.NOTIFICATIONS), {
        companyId: matchedListing.companyId,
        kind: "match",
        title: `Capacity matched with ${companyName}`,
        detail: `Your banked ${matchedListing.kind} (${matchedListing.amount}) was matched to ${companyName}.`,
        time: "Just now",
        unread: true,
        createdAt: new Date().toISOString(),
      })
    }
  } catch (err) {
    console.error("Matching engine error:", err)
  }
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

