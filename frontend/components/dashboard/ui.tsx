import { cn } from "@/lib/utils"

export function PageHeading({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({
  label,
  value,
  suffix,
  hint,
  tone = "default",
}: {
  label: string
  value: string | number
  suffix?: string
  hint?: string
  tone?: "default" | "signal" | "crisis"
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div
        className={cn(
          "mt-2 font-mono text-2xl font-semibold tracking-tight md:text-3xl",
          tone === "signal" && "text-signal",
          tone === "crisis" && "text-crisis",
        )}
      >
        {value}
        {suffix && <span className="ml-1 text-base font-normal text-muted-foreground">{suffix}</span>}
      </div>
      {hint && <div className="mt-1.5 text-xs text-muted-foreground">{hint}</div>}
    </div>
  )
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("rounded-xl border border-border bg-card", className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            {title && <h2 className="font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}

const toneMap = {
  neutral: "bg-muted text-muted-foreground",
  signal: "bg-accent text-signal",
  caution: "bg-caution/20 text-caution-foreground",
  crisis: "bg-crisis/15 text-crisis",
  success: "bg-accent text-signal",
} as const

export function Tag({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode
  tone?: keyof typeof toneMap
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        toneMap[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function CreditValue({ amount, className }: { amount: number; className?: string }) {
  return (
    <span className={cn("font-mono tabular-nums", className)}>
      {amount.toLocaleString()} <span className="text-xs text-muted-foreground">cr</span>
    </span>
  )
}

export function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-secondary/40 p-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  )
}
