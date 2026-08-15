import Link from "next/link"
import { Logo } from "@/components/brand"
import { Button } from "@/components/ui/button"

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" aria-label="Continuum home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#how" className="transition-colors hover:text-foreground">
            How it works
          </a>
          <a href="#network" className="transition-colors hover:text-foreground">
            The network
          </a>
          <a href="#different" className="transition-colors hover:text-foreground">
            Why it&apos;s different
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Button render={<Link href="/login" />} variant="ghost" size="sm">
            Log in
          </Button>
          <Button render={<Link href="/signup" />} size="sm">
            Join the network
          </Button>
        </div>
      </div>
    </header>
  )
}
