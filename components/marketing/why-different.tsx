import { Check, X } from "lucide-react"

const contrasts = [
  {
    not: "Not insurance",
    body: "You don't get a payout after the damage is done. You get the physical capacity — a berth, a tank, a pipeline slot — the moment you need it.",
  },
  {
    not: "Not a spot market",
    body: "There's no bidding war when the crisis hits. Matches are pre-arranged from capacity already committed, so price and access are settled in advance.",
  },
  {
    not: "Not a trading platform",
    body: "Capacity isn't a speculative asset here. It's banked mutually between operators who may need to lean on each other — cooperation, not arbitrage.",
  },
]

export function WhyDifferent() {
  return (
    <section id="different" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="grid gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-signal">Why it&apos;s different</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight md:text-4xl">
            Mutual capacity, banked in advance.
          </h2>
          <p className="mt-5 text-pretty leading-relaxed text-muted-foreground">
            Every other answer to a Strait closure kicks in after the fact and costs a fortune.
            Continuum is a standing agreement between operators to hold the line for one another —
            settled while everyone is calm, so no one has to negotiate while everyone is panicking.
          </p>
          <div className="mt-8 rounded-xl border border-signal/30 bg-accent p-6">
            <div className="flex items-center gap-2 text-signal">
              <Check className="h-4 w-4" />
              <span className="text-sm font-semibold">What it is</span>
            </div>
            <p className="mt-2 leading-relaxed text-foreground">
              A cooperative pool where members pre-commit spare capacity, earn credits, and draw on
              the pool through instant, automatic matching if the Strait is ever blocked.
            </p>
          </div>
        </div>

        <div className="grid content-start gap-4">
          {contrasts.map((c) => (
            <div key={c.not} className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-muted">
                  <X className="h-3.5 w-3.5" />
                </span>
                <span className="font-semibold text-foreground">{c.not}</span>
              </div>
              <p className="mt-3 leading-relaxed text-muted-foreground">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
