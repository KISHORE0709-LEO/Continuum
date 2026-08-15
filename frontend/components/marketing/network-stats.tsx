"use client"

import { StatusPill } from "@/components/brand"
import { useAppState } from "@/components/app-state"
import { networkStats } from "@/lib/data"

const stats = [
  { label: "Member companies", value: networkStats.memberCompanies.toLocaleString(), suffix: "" },
  { label: "Pooled capacity", value: networkStats.pooledCapacityMbbl.toFixed(1), suffix: "M bbl-eq" },
  { label: "Resilience credits in circulation", value: (networkStats.creditsInCirculation / 1_000_000).toFixed(2), suffix: "M" },
  { label: "Aggregate 30-day coverage", value: String(networkStats.resilienceLevel), suffix: "%" },
]

export function NetworkStats() {
  const { status, closureIndex } = useAppState()

  return (
    <section id="network" className="border-y border-border bg-secondary/50">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-lg">
            <h2 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
              A network that&apos;s only as strong as what its members bank.
            </h2>
            <p className="mt-2 text-muted-foreground">
              Live readings from across the pool. Credibility comes from participation, not promises.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusPill status={status} />
            <span className="rounded-full bg-card px-3 py-1 font-mono text-xs text-muted-foreground ring-1 ring-inset ring-border">
              Closure index {closureIndex}
            </span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-card p-6">
              <div className="font-mono text-3xl font-semibold tracking-tight md:text-4xl">
                {s.value}
                <span className="ml-1 text-base font-normal text-muted-foreground">{s.suffix}</span>
              </div>
              <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
