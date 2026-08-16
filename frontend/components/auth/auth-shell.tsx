import Link from "next/link"
import { Logo } from "@/components/brand"
import { ThemeToggle } from "@/components/theme-toggle"

export function AuthShell({
  children,
  isWide = false,
}: {
  children: React.ReactNode
  aside?: React.ReactNode
  isWide?: boolean
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50/80 to-background dark:from-slate-950 dark:via-slate-900 dark:to-background flex flex-col justify-between p-6 sm:p-10 text-slate-900 dark:text-slate-100 overflow-hidden relative">
      {/* Dynamic Animated Moving Vector Grid Background (Light & Dark Mode) */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="animate-moving-grid absolute inset-[-80px] opacity-[0.25] text-teal-600/30 dark:text-teal-400/20">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="auth-light-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="currentColor" strokeWidth="0.75" />
                <circle cx="40" cy="40" r="1.5" fill="currentColor" className="text-teal-600/50" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#auth-light-grid)" />
          </svg>
        </div>
        <div className="animate-radar-pulse absolute -top-32 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-b from-teal-500/10 via-cyan-500/5 to-transparent blur-3xl" />
      </div>

      {/* Top Bar Logo & Theme Toggle */}
      <header className="mx-auto w-full max-w-6xl flex items-center justify-between pb-6">
        <Link href="/" aria-label="Continuum home" className="flex items-center">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>

      {/* Main Centered Content Wrapper */}
      <main className="mx-auto w-full flex-1 flex items-center justify-center py-6">
        <div className={`w-full ${isWide ? "max-w-4xl" : "max-w-xl"} transition-all duration-300 animate-rise`}>
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="mx-auto w-full max-w-6xl pt-6 text-center text-xs text-slate-500">
        Continuum Energy Resilience Network &copy; 2026 — Mutual Capacity Banking System
      </footer>
    </div>
  )
}
