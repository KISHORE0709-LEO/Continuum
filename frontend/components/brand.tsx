import { cn } from "@/lib/utils"
import type { NetworkStatus } from "@/lib/data"

export function Logo({ className, showWord = true }: { className?: string; showWord?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="relative grid h-7 w-7 place-items-center rounded-md bg-signal text-signal-foreground"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M1.5 10.5c2.2 0 2.2-5 4.3-5s2.2 5 4.3 5 2.2-5 4.3-5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWord && <span className="text-[15px] font-semibold tracking-tight">Continuum</span>}
    </span>
  )
}

const statusConfig: Record<
  NetworkStatus,
  { label: string; dot: string; text: string; ring: string }
> = {
  calm: {
    label: "Strait: Calm",
    dot: "bg-signal",
    text: "text-signal",
    ring: "ring-signal/20",
  },
  monitoring: {
    label: "Strait: Monitoring",
    dot: "bg-amber-400",
    text: "text-amber-400",
    ring: "ring-amber-500/30",
  },
  crisis: {
    label: "Strait: Active closure",
    dot: "bg-crisis",
    text: "text-crisis",
    ring: "ring-crisis/30",
  },
}

export function StatusPill({
  status,
  className,
}: {
  status: NetworkStatus
  className?: string
}) {
  const c = statusConfig[status] || statusConfig.monitoring
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium ring-1 ring-inset transition-register",
        c.ring,
        c.text,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", c.dot, status !== "calm" && "animate-status-pulse")} />
      {c.label}
    </span>
  )
}
