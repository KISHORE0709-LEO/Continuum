"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Logo } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"

export function MarketingHeader() {
  const router = useRouter()

  useEffect(() => {
    router.prefetch("/login")
    router.prefetch("/signup")
  }, [router])

  return (
    <header className="sticky top-0 z-50 w-full border-none border-b-0 bg-transparent px-6 py-4 shadow-none outline-none backdrop-blur-xs sm:px-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Left: Logo (Outside Capsule) */}
        <Link href="/" aria-label="Continuum home" className="flex shrink-0 items-center">
          <Logo />
        </Link>

        {/* Center Capsule: ONLY Navigation Links with Green Border */}
        <nav className="hidden items-center gap-1.5 rounded-full border-2 border-emerald-500/60 dark:border-emerald-400/60 bg-white/90 dark:bg-slate-900/90 px-5 py-2 shadow-lg shadow-emerald-950/10 backdrop-blur-xl transition-all md:flex">
          <Link
            href="/#how"
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            How it works
          </Link>
          <Link
            href="/#network"
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            The network
          </Link>
          <Link
            href="/#different"
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-all hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            Why it&apos;s different
          </Link>
          <Link
            href="/about"
            className="rounded-full bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 transition-all hover:bg-emerald-500/20"
          >
            About
          </Link>
        </nav>

        {/* Right: Theme Toggle & Authentication Buttons */}
        <div className="flex shrink-0 items-center gap-2.5">
          <ThemeToggle />
          <Button
            render={<Link href="/signup" />}
            size="sm"
            className="h-10.5 rounded-full bg-teal-600 text-white hover:bg-teal-500 px-6 text-xs font-bold shadow-md shadow-teal-600/20 transition-all hover:scale-[1.02] flex items-center justify-center"
          >
            Join the network
          </Button>
        </div>
      </div>
    </header>
  )
}
