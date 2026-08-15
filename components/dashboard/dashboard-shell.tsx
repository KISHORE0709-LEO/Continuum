"use client"

import type { LucideIcon } from "lucide-react"
import { AlertTriangle, LogOut, Siren, ShieldOff } from "lucide-react"
import { useRouter } from "next/navigation"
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

  if (!session) return null

  function handleLogout() {
    logout()
    router.push("/")
  }

  const activeItem = nav.find((n) => n.id === active)

  return (
    <div className={cn("transition-register min-h-screen bg-background text-foreground", inCrisis && "crisis")}>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
          <div className="flex h-16 items-center border-b border-sidebar-border px-5">
            <Logo />
          </div>
          <div className="px-4 py-3">
            <div className="rounded-lg bg-sidebar-accent px-3 py-2.5">
              <div className="truncate text-sm font-medium text-sidebar-accent-foreground">
                {session.companyName}
              </div>
              <div className="text-xs text-sidebar-foreground/60">{roleLabels[session.role]}</div>
            </div>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
            {nav.map((item) => {
              const isActive = item.id === active
              const receded = inCrisis && !item.essential && !isActive
              return (
                <button
                  key={item.id}
                  onClick={() => onSelect(item.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-all",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    receded && "opacity-40 hover:opacity-100",
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {inCrisis && item.essential && (
                    <Siren className="h-3.5 w-3.5 text-sidebar-primary-foreground" />
                  )}
                  {!!item.badge && !isActive && (
                    <span className="rounded-full bg-signal px-1.5 py-0.5 text-[10px] font-semibold text-signal-foreground">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
          <div className="border-t border-sidebar-border p-3">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Topbar */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md md:px-8">
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold md:text-base">{activeItem?.label}</div>
              <div className="text-xs text-muted-foreground">Closure index {closureIndex}</div>
            </div>

            <StatusPill status={status} className="hidden sm:inline-flex" />

            {inCrisis ? (
              <Button size="sm" variant="outline" onClick={exitCrisis}>
                <ShieldOff className="mr-1 h-4 w-4" />
                Stand down
              </Button>
            ) : (
              <Button size="sm" variant="outline" onClick={enterCrisis}>
                <Siren className="mr-1 h-4 w-4" />
                Simulate crisis
              </Button>
            )}

            <div className="hidden items-center gap-2 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials(session.userName)}
              </span>
            </div>
          </header>

          {/* Mobile nav */}
          <div className="flex gap-1 overflow-x-auto border-b border-border bg-card px-3 py-2 md:hidden">
            {nav.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  item.id === active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            ))}
          </div>

          {inCrisis && <CrisisBanner index={closureIndex} />}

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
    </div>
  )
}

function CrisisBanner({ index }: { index: number }) {
  return (
    <div className="border-b border-crisis/40 bg-crisis/10">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:px-8">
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
