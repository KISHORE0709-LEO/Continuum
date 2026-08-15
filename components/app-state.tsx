"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { NetworkStatus, Role } from "@/lib/data"

export interface Session {
  role: Role
  userName: string
  companyName: string
  companyType: string
}

interface AppState {
  session: Session | null
  status: NetworkStatus
  closureIndex: number
  ready: boolean
  login: (session: Session) => void
  logout: () => void
  setStatus: (status: NetworkStatus) => void
  enterCrisis: () => void
  exitCrisis: () => void
}

const AppStateContext = createContext<AppState | null>(null)

const SESSION_KEY = "continuum.session"
const STATUS_KEY = "continuum.status"

// Closure index reading per status — the automatic monitor.
const indexForStatus: Record<NetworkStatus, number> = {
  calm: 12,
  monitoring: 34,
  crisis: 91,
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatusState] = useState<NetworkStatus>("monitoring")
  const [ready, setReady] = useState(false)

  // Restore ephemeral session on mount (survives refresh, not a data store).
  useEffect(() => {
    try {
      const rawSession = sessionStorage.getItem(SESSION_KEY)
      if (rawSession) setSession(JSON.parse(rawSession))
      const rawStatus = sessionStorage.getItem(STATUS_KEY) as NetworkStatus | null
      if (rawStatus) setStatusState(rawStatus)
    } catch {
      /* ignore */
    }
    setReady(true)
  }, [])

  const login = useCallback((next: Session) => {
    setSession(next)
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }, [])

  const logout = useCallback(() => {
    setSession(null)
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const setStatus = useCallback((next: NetworkStatus) => {
    setStatusState(next)
    try {
      sessionStorage.setItem(STATUS_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  const enterCrisis = useCallback(() => setStatus("crisis"), [setStatus])
  const exitCrisis = useCallback(() => setStatus("monitoring"), [setStatus])

  const value = useMemo<AppState>(
    () => ({
      session,
      status,
      closureIndex: indexForStatus[status],
      ready,
      login,
      logout,
      setStatus,
      enterCrisis,
      exitCrisis,
    }),
    [session, status, ready, login, logout, setStatus, enterCrisis, exitCrisis],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider")
  return ctx
}
