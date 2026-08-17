"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Logo } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

export function MarketingHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const [activeHash, setActiveHash] = useState("")

  useEffect(() => {
    router.prefetch("/login")
    router.prefetch("/signup")
    router.prefetch("/about")
    router.prefetch("/how-it-works")
  }, [router])

  useEffect(() => {
    if (typeof window !== "undefined") {
      setActiveHash(window.location.hash)
      const handleHash = () => setActiveHash(window.location.hash)
      window.addEventListener("hashchange", handleHash)
      return () => window.removeEventListener("hashchange", handleHash)
    }
  }, [])

  const isHomeActive = pathname === "/" && (!activeHash || activeHash === "" || activeHash === "#")
  const isAboutActive = pathname === "/about"
  const isHowActive = pathname === "/how-it-works"
  const isNetworkActive = pathname === "/" && activeHash === "#network"
  const isDifferentActive = pathname === "/" && activeHash === "#different"

  const linkBaseClass = "rounded-full px-4 py-1.5 text-xs transition-all"
  const inactiveClass =
    "font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
  const activeClass =
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold hover:bg-emerald-500/20"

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
            href="/"
            className={cn(linkBaseClass, isHomeActive ? activeClass : inactiveClass)}
          >
            Home
          </Link>
          <Link
            href="/how-it-works"
            className={cn(linkBaseClass, isHowActive ? activeClass : inactiveClass)}
          >
            How it works
          </Link>
          <Link
            href="/#network"
            className={cn(linkBaseClass, isNetworkActive ? activeClass : inactiveClass)}
          >
            The network
          </Link>
          <Link
            href="/#different"
            className={cn(linkBaseClass, isDifferentActive ? activeClass : inactiveClass)}
          >
            Why it&apos;s different
          </Link>
          <Link
            href="/about"
            className={cn(linkBaseClass, isAboutActive ? activeClass : inactiveClass)}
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
