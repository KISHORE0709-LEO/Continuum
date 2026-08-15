"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Logo } from "@/components/brand"
import { Button } from "@/components/ui/button"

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

        {/* Center Capsule: ONLY Navigation Links */}
        <nav className="hidden items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-4 py-2 shadow-lg shadow-slate-900/5 backdrop-blur-xl transition-all md:flex">
          <a
            href="#how"
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-950"
          >
            How it works
          </a>
          <a
            href="#network"
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-950"
          >
            The network
          </a>
          <a
            href="#different"
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-950"
          >
            Why it&apos;s different
          </a>
        </nav>

        {/* Right: Authentication Buttons (Outside Capsule) */}
        <div className="flex shrink-0 items-center gap-2.5">
          <Button
            render={<Link href="/login" />}
            variant="ghost"
            size="sm"
            className="rounded-full border border-slate-200 bg-white/90 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950 backdrop-blur-md shadow-xs"
          >
            Log in
          </Button>
          <Button
            render={<Link href="/signup" />}
            size="sm"
            className="rounded-full bg-teal-600 text-white hover:bg-teal-500 px-5 text-xs font-bold shadow-md shadow-teal-600/20 transition-all hover:scale-[1.02]"
          >
            Join the network
          </Button>
        </div>
      </div>
    </header>
  )
}
