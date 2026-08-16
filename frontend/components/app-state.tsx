"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { NetworkStatus, Role, CompanyDoc } from "@/lib/data"
import {
  seedFirestoreIfEmpty,
  subscribeClosureIndex,
  updateClosureIndex,
  subscribeCompany,
  DEFAULT_COMPANY_ID,
  DEFAULT_COMPANY_NAME,
} from "@/lib/services"

export interface Session {
  role: Role
  userName: string
  companyName: string
  companyType: string
  companyId?: string
}

interface AppState {
  session: Session | null
  company: CompanyDoc | null
  status: NetworkStatus
  closureIndex: number
  ready: boolean
  login: (session: Session) => void
  logout: () => void
  updateProfile: (data: { userName?: string; companyName?: string; companyType?: string }) => void
  setStatus: (status: NetworkStatus) => void
  setClosureIndexValue: (val: number) => Promise<void>
  enterCrisis: () => void
  exitCrisis: () => void
}

const AppStateContext = createContext<AppState | null>(null)

const SESSION_KEY = "continuum.session"

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [company, setCompany] = useState<CompanyDoc | null>(null)
  const [status, setStatusState] = useState<NetworkStatus>("monitoring")
  const [closureIndex, setClosureIndexState] = useState<number>(34)
  const [ready, setReady] = useState<boolean>(false)

  useEffect(() => {
    // 1. Trigger auto-seeder if empty
    seedFirestoreIfEmpty()

    // 2. Load stored session or default session
    try {
      const rawSession = sessionStorage.getItem(SESSION_KEY)
      if (rawSession) {
        const parsed = JSON.parse(rawSession)
        setSession(parsed)
      } else {
        // Default dev session
        const defaultSession: Session = {
          role: "user",
          userName: "Mariam Haddad",
          companyName: DEFAULT_COMPANY_NAME,
          companyType: "Refiner",
          companyId: DEFAULT_COMPANY_ID,
        }
        setSession(defaultSession)
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(defaultSession))
      }
    } catch {
      /* ignore */
    }
    setReady(true)
  }, [])

  // 3. Real-time Closure Index subscription
  useEffect(() => {
    const unsub = subscribeClosureIndex((data) => {
      setClosureIndexState(data.currentValue)
      setStatusState(data.status)
    })
    return () => unsub()
  }, [])

  // 4. Real-time Company subscription
  useEffect(() => {
    const compId = session?.companyId || DEFAULT_COMPANY_ID
    const unsub = subscribeCompany(compId, (comp) => {
      if (comp) {
        setCompany(comp)
      }
    })
    return () => unsub()
  }, [session?.companyId])

  const login = useCallback((next: Session) => {
    const updated = { ...next, companyId: next.companyId || DEFAULT_COMPANY_ID }
    setSession(updated)
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated))
    } catch {
      /* ignore */
    }
  }, [])

  const updateProfile = useCallback(
    (data: { userName?: string; companyName?: string; companyType?: string }) => {
      setSession((prev) => {
        if (!prev) return prev
        const updated: Session = {
          ...prev,
          userName: data.userName !== undefined ? data.userName : prev.userName,
          companyName: data.companyName !== undefined ? data.companyName : prev.companyName,
          companyType: data.companyType !== undefined ? data.companyType : prev.companyType,
        }
        try {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated))
        } catch {
          /* ignore */
        }
        return updated
      })
    },
    []
  )

  const logout = useCallback(() => {
    setSession(null)
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const setStatus = useCallback((next: NetworkStatus) => {
    const val = next === "crisis" ? 91 : next === "monitoring" ? 34 : 12
    updateClosureIndex(val)
  }, [])

  const setClosureIndexValue = useCallback(async (val: number) => {
    await updateClosureIndex(val)
  }, [])

  const enterCrisis = useCallback(() => setStatus("crisis"), [setStatus])
  const exitCrisis = useCallback(() => setStatus("monitoring"), [setStatus])

  const value = useMemo<AppState>(
    () => ({
      session,
      company,
      status,
      closureIndex,
      ready,
      login,
      logout,
      updateProfile,
      setStatus,
      setClosureIndexValue,
      enterCrisis,
      exitCrisis,
    }),
    [session, company, status, closureIndex, ready, login, logout, updateProfile, setStatus, setClosureIndexValue, enterCrisis, exitCrisis],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider")
  return ctx
}
