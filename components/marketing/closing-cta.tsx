import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/brand"

export function ClosingCta() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-8">
      <div className="overflow-hidden rounded-2xl bg-sidebar px-8 py-14 text-sidebar-foreground md:px-14 md:py-20">
        <div className="max-w-2xl">
          <h2 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
            The best time to join was before the last close call. The next best time is today.
          </h2>
          <p className="mt-4 max-w-xl text-pretty leading-relaxed text-sidebar-foreground/70">
            Membership is verified, one company at a time. Bank your spare capacity while the water
            is calm, and be matched in minutes if it isn&apos;t.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button render={<Link href="/signup" />} size="lg" variant="secondary">
              Join the network
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
            <Button
              render={<Link href="/login" />}
              size="lg"
              variant="outline"
              className="border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              Log in
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function MarketingFooter() {
  return (
    <footer className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-col items-start justify-between gap-4 border-t border-border pt-8 text-sm text-muted-foreground md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="text-muted-foreground/70">— capacity resilience for the Strait of Hormuz</span>
        </div>
        <p className="text-muted-foreground/70">A mutual capacity-sharing network. Prototype experience.</p>
      </div>
    </footer>
  )
}
