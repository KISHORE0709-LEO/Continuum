"use client"

import { useEffect, useState } from "react"
import type { LucideIcon } from "lucide-react"
import { AlertTriangle, LogOut, Siren, ShieldOff, PanelLeft, Menu, X, ChevronLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Logo, StatusPill } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { NotificationDropdown } from "@/components/dashboard/notification-dropdown"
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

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

  const activeNavItem = nav.find((item) => item.id === active)

  return (
    <div className={cn("transition-register min-h-screen bg-background text-foreground flex flex-col lg:flex-row relative", inCrisis && "crisis")}>
      
      {/* Mobile & Desktop Backdrop overlay when sidebar is open */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-xs transition-opacity lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation Panel */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-border/80 bg-card/95 p-5 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-in-out",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Top Branding & Close Button */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Continuum home" className="flex items-center">
              <Logo />
            </Link>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              title="Close Sidebar"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* User Profile & Company Info Badge (Clickable for Editing) */}
          <div
            onClick={() => onSelect(session.role === "company-admin" ? "settings" : "profile")}
            className="rounded-xl border border-border/80 bg-secondary/50 p-3.5 shadow-xs space-y-2 cursor-pointer hover:border-teal-500/50 hover:bg-secondary/80 transition-all group"
            title="Click to edit profile"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-sm group-hover:scale-105 transition-transform">
                {initials(session.userName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-foreground group-hover:text-teal-600 transition-colors">{session.userName}</p>
                <p className="truncate text-[11px] text-muted-foreground">{session.companyName}</p>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[11px]">
              <span className="rounded-md bg-teal-500/10 px-2 py-0.5 font-semibold text-teal-700 dark:text-teal-400">
                {roleLabels[session.role]}
              </span>
              <span className="font-mono text-muted-foreground">{session.companyType}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 mb-2">
              Workspace Menu
            </p>
            {nav.map((item) => {
              const isActive = item.id === active
              const receded = inCrisis && !item.essential && !isActive
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelect(item.id)
                    // On small screens, close sidebar after selecting tab
                    if (window.innerWidth < 1024) {
                      setIsSidebarOpen(false)
                    }
                  }}
                  className={cn(
                    "w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200",
                    isActive
                      ? "bg-teal-600 text-white shadow-md shadow-teal-600/20 font-bold"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    receded && "opacity-40 hover:opacity-100",
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {inCrisis && item.essential && (
                      <Siren className="h-3.5 w-3.5 text-rose-300 animate-pulse" />
                    )}
                    {!!item.badge && !isActive && (
                      <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Bottom Panel: Telemetry & Controls */}
        <div className="space-y-4 pt-4 border-t border-border/80">
          {/* Strait Telemetry Card */}
          <div className="space-y-2 rounded-xl border border-border/80 bg-secondary/30 p-3 text-xs">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>Closure Index</span>
              <span className="font-semibold text-foreground">{closureIndex}%</span>
            </div>
            <div className="flex items-center justify-between">
              <StatusPill status={status} className="text-xs scale-90" />
              {inCrisis ? (
                <Button size="xs" variant="outline" onClick={exitCrisis} className="rounded-full text-[11px] h-6 px-2.5 border-crisis/40 text-crisis hover:bg-crisis/10">
                  <ShieldOff className="mr-1 h-3 w-3" />
                  Stand down
                </Button>
              ) : (
                <Button size="xs" variant="outline" onClick={enterCrisis} className="rounded-full text-[11px] h-6 px-2.5 border-border/80 bg-card/90 hover:bg-secondary">
                  <Siren className="mr-1 h-3 w-3 text-teal-600" />
                  Simulate
                </Button>
              )}
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-border/80 bg-card/80 py-2 text-xs font-semibold text-muted-foreground hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition-colors shadow-xs"
          >
            <LogOut className="h-4 w-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area & Top Header */}
      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out",
          isSidebarOpen ? "lg:pl-72" : "lg:pl-0",
        )}
      >
        {/* Top Header Bar with Toggle Button */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/80 bg-background/80 px-4 py-3.5 backdrop-blur-md md:px-8">
          {/* Left: Sidebar Toggle Button & Current Section Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="grid h-9 w-9 place-items-center rounded-xl border border-border/80 bg-card text-foreground shadow-xs hover:bg-secondary hover:text-teal-600 transition-colors"
              title={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-label="Toggle navigation sidebar"
            >
              {isSidebarOpen ? <PanelLeft className="h-5 w-5 text-teal-600" /> : <Menu className="h-5 w-5" />}
            </button>

            {!isSidebarOpen && (
              <Link href="/" aria-label="Continuum home" className="flex items-center mr-2">
                <Logo />
              </Link>
            )}

            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-foreground sm:text-lg">
                {activeNavItem?.label || "Dashboard"}
              </h1>
              <span className="hidden sm:inline-block rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                {session.companyName}
              </span>
            </div>
          </div>

          {/* Right: Quick Telemetry, Notification Dropdown, Status Pill & Theme Toggle */}
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-[11px] font-mono text-muted-foreground shadow-xs">
              Closure Index <span className="font-bold text-foreground">{closureIndex}%</span>
            </div>
            <StatusPill status={status} className="text-xs scale-90" />
            <NotificationDropdown />
            <ThemeToggle />
          </div>
        </header>

        {inCrisis && <CrisisBanner index={closureIndex} />}

        {/* Main Workspace Body */}
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  )
}

function CrisisBanner({ index }: { index: number }) {
  return (
    <div className="border-b border-crisis/40 bg-crisis/10 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-8">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-crisis text-crisis-foreground">
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-crisis">Crisis mode active — Strait closure detected</p>
          <p className="text-xs text-muted-foreground">
            The network has narrowed to the one action that matters for your role. Closure index {index}%. Stay calm — matches are already running.
          </p>
        </div>
      </div>
    </div>
  )
}

