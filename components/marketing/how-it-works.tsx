import { PiggyBank, Radar, Zap } from "lucide-react"

const steps = [
  {
    icon: PiggyBank,
    title: "Bank spare capacity",
    body: "In calm times, commit the tanker slots, storage or pipeline allocation you aren't fully using. You earn resilience credits for every unit you make available to the pool.",
  },
  {
    icon: Radar,
    title: "The network watches the Strait",
    body: "An automatic monitor reads shipping, insurance and news signals continuously. Members go about business as usual while the index sits quietly in the background.",
  },
  {
    icon: Zap,
    title: "Get matched in minutes",
    body: "The moment a real disruption crosses the threshold, companies that need capacity are matched to companies that have it — swapped in minutes, not fought over for weeks.",
  },
]

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl px-6 py-20 md:py-28">
      <div className="max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-widest text-signal">How the network works</p>
        <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight md:text-4xl">
          Share what&apos;s spare now. Draw on it the instant you can&apos;t.
        </h2>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map((step, i) => (
          <div
            key={step.title}
            className="relative rounded-xl border border-border bg-card p-7"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-signal">
                <step.icon className="h-5 w-5" />
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
