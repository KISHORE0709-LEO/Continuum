"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem("continuum.theme") as "light" | "dark" | null
      if (stored) {
        setTheme(stored)
        if (stored === "dark") {
          document.documentElement.classList.add("dark")
        } else {
          document.documentElement.classList.remove("dark")
        }
      } else {
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
        const defaultTheme = prefersDark ? "dark" : "light"
        setTheme(defaultTheme)
        if (prefersDark) {
          document.documentElement.classList.add("dark")
        }
      }
    } catch {
      /* ignore SSR / storage errors */
    }
  }, [])

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light"
    setTheme(next)
    try {
      localStorage.setItem("continuum.theme", next)
    } catch {
      /* ignore */
    }
    if (next === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }

  if (!mounted) {
    return (
      <div className={`h-9 w-9 rounded-full border border-border/80 bg-card ${className}`} />
    )
  }

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/80 bg-card text-foreground shadow-xs transition-all duration-200 hover:bg-secondary hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-ring active:scale-95 cursor-pointer ${className}`}
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {theme === "dark" ? (
        <Sun className="h-4 w-4 text-amber-400 transition-transform duration-300 rotate-0 hover:rotate-45" />
      ) : (
        <Moon className="h-4 w-4 text-slate-700 dark:text-slate-200 transition-transform duration-300 hover:-rotate-12" />
      )}
    </button>
  )
}
