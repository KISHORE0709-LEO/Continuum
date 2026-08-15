"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react"
import { AuthShell } from "@/components/auth/auth-shell"
import { StatusPill } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { industryTypes } from "@/lib/data"

export default function SignupPage() {
  const [submitted, setSubmitted] = useState(false)
  const [company, setCompany] = useState("")

  return (
    <AuthShell
      aside={
        <>
          <StatusPill status="calm" className="bg-sidebar-accent" />
          <div>
            <h2 className="text-balance text-3xl font-semibold leading-tight">
              We verify every company before it touches the pool.
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-sidebar-foreground/70">
              The network only works if members can trust who they&apos;re sharing capacity with. That
              trust is the product — so each applicant is reviewed by our team before going live.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-sidebar-foreground/80">
              {[
                "Real operators only — no brokers or speculators",
                "Exposure reviewed so matches make physical sense",
                "Your spare capacity is only ever pooled with peers",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sidebar-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-sidebar-foreground/50">Continuum — mutual capacity, banked in advance.</p>
        </>
      }
    >
      {submitted ? (
        <div>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-signal">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">
            {company || "Your company"} is pending verification
          </h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Thanks for applying. Our team is reviewing your exposure and capacity profile. You&apos;ll
            get access to the live pool the moment you&apos;re approved — usually within a business day.
          </p>
          <div className="mt-6 rounded-lg border border-border bg-secondary/60 p-4 text-sm text-muted-foreground">
            While you wait, you can explore the product with a demo account.
          </div>
          <Button render={<Link href="/login" />} className="mt-6 w-full" size="lg">
            Continue to log in
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Join the network</h1>
          <p className="mt-2 text-muted-foreground">
            Already a member?{" "}
            <Link href="/login" className="font-medium text-signal hover:underline">
              Log in
            </Link>
          </p>

          <form
            className="mt-8 space-y-5"
            onSubmit={(e) => {
              e.preventDefault()
              setSubmitted(true)
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="company">Company name</Label>
              <Input
                id="company"
                required
                placeholder="e.g. Cedar Bay Refining"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="industry">Industry type</Label>
              <Select required>
                <SelectTrigger id="industry">
                  <SelectValue placeholder="Select your industry" />
                </SelectTrigger>
                <SelectContent>
                  {industryTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact">Primary contact person</Label>
              <Input id="contact" required placeholder="Full name" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="exposure">Your exposure to the Strait</Label>
              <Textarea
                id="exposure"
                required
                rows={3}
                placeholder="e.g. 80% of feedstock transits Hormuz; roughly 18 days of stock on hand."
              />
              <p className="text-xs text-muted-foreground">
                This helps us match you to capacity that physically fits your operation.
              </p>
            </div>

            <Button type="submit" size="lg" className="w-full">
              Apply for membership
            </Button>
          </form>
        </div>
      )}
    </AuthShell>
  )
}
