"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Building2, ShieldHalf, Radar, ArrowRight } from "lucide-react"
import { AuthShell } from "@/components/auth/auth-shell"
import { StatusPill } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useAppState, type Session } from "@/components/app-state"
import { roleLabels, type Role } from "@/lib/data"

const roleCards: {
  role: Role
  icon: typeof Building2
  blurb: string
  session: Session
}[] = [
  {
    role: "user",
    icon: Building2,
    blurb: "Browse the pool, list spare capacity, request what you need, rehearse a closure.",
    session: { role: "user", userName: "Mariam Haddad", companyName: "Delta Refining Co.", companyType: "Refiner" },
  },
  {
    role: "company-admin",
    icon: ShieldHalf,
    blurb: "Approve your team's commitments and confirm activation on the company's behalf.",
    session: { role: "company-admin", userName: "Lucas Fernandes", companyName: "Delta Refining Co.", companyType: "Refiner" },
  },
  {
    role: "platform-admin",
    icon: Radar,
    blurb: "Verify companies, watch the closure index, and oversee network-wide matching.",
    session: { role: "platform-admin", userName: "Operations Team", companyName: "Continuum", companyType: "Platform" },
  },
]

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAppState()
  const [selected, setSelected] = useState<Role>("user")

  const active = roleCards.find((r) => r.role === selected)!

  function handleLogin() {
    login(active.session)
    router.push("/dashboard")
  }

  return (
    <AuthShell
      aside={
        <>
          <StatusPill status="monitoring" className="bg-sidebar-accent" />
          <div>
            <h2 className="text-balance text-3xl font-semibold leading-tight">
              One network, three vantage points.
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-sidebar-foreground/70">
              What you can do depends on who you are. Continuum lands every role on a purpose-built
              dashboard — and narrows all of them to a single action the moment a crisis hits.
            </p>
          </div>
          <p className="text-xs text-sidebar-foreground/50">
            Demo experience — pick any role to explore. No password required.
          </p>
        </>
      }
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Log in to Continuum</h1>
        <p className="mt-2 text-muted-foreground">
          New here?{" "}
          <Link href="/signup" className="font-medium text-signal hover:underline">
            Join the network
          </Link>
        </p>

        <div className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Work email</Label>
            <Input id="email" type="email" defaultValue="ops@deltarefining.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" defaultValue="demo-access" />
          </div>
        </div>

        <div className="mt-7">
          <p className="text-sm font-medium">Your role</p>
          <p className="text-xs text-muted-foreground">Auto-detected from your account — switch to explore.</p>
          <div className="mt-3 space-y-2.5">
            {roleCards.map((r) => {
              const isActive = r.role === selected
              return (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => setSelected(r.role)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors",
                    isActive
                      ? "border-signal bg-accent ring-1 ring-signal"
                      : "border-border bg-card hover:border-signal/50",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-md",
                      isActive ? "bg-signal text-signal-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <r.icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{roleLabels[r.role]}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{r.blurb}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <Button size="lg" className="mt-7 w-full" onClick={handleLogin}>
          Log in as {roleLabels[selected].toLowerCase()}
          <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </AuthShell>
  )
}
