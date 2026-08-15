"use client"

import { useEffect, useState } from "react"
import type { LucideIcon } from "lucide-react"
import { AlertTriangle, LogOut, Siren, ShieldOff } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Logo, StatusPill } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAppState } from "@/components/app-state"
import { roleLabels } from "@/lib/data"

export interface NavItem {
  id: string
  label: string
  icon: LucideIcon
  essential?: boolean
  badge?: number
}

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function DashboardShell({
  nav,
  active,
  onSelect,
  children,
}: {
  nav: NavItem[]
  active: string
  onSelect: (id: string) => void
  children: React.ReactNode
}) {
  const router = useRouter()
  const { session, status, closureIndex, logout, enterCrisis, exitCrisis } = useAppState()
  const inCrisis = status === "crisis"
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || !session) {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
        Loading your dashboard...
      </div>
    )
  }

  function handleLogout() {
    logout()
    router.push("/")
  }

  return (
    <div className={cn("transition-register min-h-screen bg-background text-foreground pb-12", inCrisis && "crisis")}>
      {/* Dashboard Transparent Top Header Bar (Matching Home Page Seamless Borderless Style) */}
      <header className="sticky top-0 z-50 w-full border-none border-b-0 bg-transparent px-6 pt-5 pb-3 shadow-none outline-none backdrop-blur-xs sm:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          {/* Left: Logo + Company & Role Badge (Outside Capsule) */}
          <div className="flex shrink-0 items-center gap-3">
            <Link href="/" aria-label="Continuum home" className="flex items-center">
              <Logo />
            </Link>
            <div className="hidden items-center gap-1.5 rounded-full border border-border/80 bg-card/90 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-sm backdrop-blur-md sm:flex">
              <span className="truncate max-w-[130px] font-semibold">{session.companyName}</span>
              <span className="text-muted-foreground/50">•</span>
              <span className="text-[11px] text-muted-foreground">{roleLabels[session.role]}</span>
            </div>
          </div>

          {/* Center Capsule: ONLY Role Navigation Tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto rounded-full border border-border/80 bg-card/95 px-3 py-1.5 shadow-xl backdrop-blur-xl no-scrollbar">
            {nav.map((item) => {
              const isActive = item.id === active
              const receded = inCrisis && !item.essential && !isActive
              return (
                <button
                  key={item.id}
                  onClick={() => onSelect(item.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap",
                    isActive
                      ? "bg-signal text-signal-foreground shadow-md shadow-signal/20 scale-[1.02]"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    receded && "opacity-40 hover:opacity-100",
                  )}
                >
                  <item.icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {inCrisis && item.essential && (
                    <Siren className="h-3 w-3 text-signal-foreground animate-pulse" />
                  )}
                  {!!item.badge && !isActive && (
                    <span className="rounded-full bg-signal px-1.5 py-0.2 text-[10px] font-semibold text-signal-foreground">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right: Status, Index, Crisis Simulation & Logout (Outside Capsule) */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-[11px] font-mono text-muted-foreground shadow-sm backdrop-blur-md">
              Closure Index <span className="font-semibold text-foreground">{closureIndex}</span>
            </div>

            <StatusPill status={status} className="hidden md:inline-flex text-xs scale-90" />

            {inCrisis ? (
              <Button size="xs" variant="outline" onClick={exitCrisis} className="rounded-full text-xs h-7 px-3 border-crisis/40 text-crisis hover:bg-crisis/10 shadow-sm">
                <ShieldOff className="mr-1 h-3.5 w-3.5" />
                Stand down
              </Button>
            ) : (
              <Button size="xs" variant="outline" onClick={enterCrisis} className="rounded-full text-xs h-7 px-3 border-border/80 bg-card/90 hover:bg-secondary shadow-sm">
                <Siren className="mr-1 h-3.5 w-3.5 text-signal" />
                Simulate crisis
              </Button>
            )}

            <div className="flex items-center gap-1.5 border-l border-border/80 pl-2">
              <span
                className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground shadow-sm"
                title={`${session.userName} (${session.companyName})`}
              >
                {initials(session.userName)}
              </span>
              <button
                onClick={handleLogout}
                title="Log out"
                className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {inCrisis && <CrisisBanner index={closureIndex} />}

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  )
}

function CrisisBanner({ index }: { index: number }) {
  return (
    <div className="mt-4 border-y border-crisis/40 bg-crisis/10 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-8">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-crisis text-crisis-foreground">
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-crisis">Crisis mode active — Strait closure detected</p>
          <p className="text-xs text-muted-foreground">
            The network has narrowed to the one action that matters for your role. Closure index {index}. Stay calm — matches are already running.
          </p>
        </div>
      </div>
    </div>
  )
}
