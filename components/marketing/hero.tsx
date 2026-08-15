"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatusPill } from "@/components/brand"
import { useAppState } from "@/components/app-state"

export function Hero() {
  const { status } = useAppState()

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/hero-strait.png"
          alt="Oil tankers moving through a narrow maritime strait at dusk"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-transparent" />
      </div>

      <div className="mx-auto max-w-6xl px-6 pb-20 pt-20 md:pb-28 md:pt-28">
        <div className="max-w-2xl animate-rise">
          <StatusPill status={status} />
          <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            When the Strait of Hormuz closes, the scramble has already been lost.
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            One fifth of the world&apos;s oil moves through a channel narrower than most cities. If it
            shuts, tankers, storage and pipeline access vanish in hours — and everyone bids against
            everyone. Continuum lets member companies bank their spare capacity together{" "}
            <span className="text-foreground">now</span>, and get matched to it{" "}
            <span className="text-foreground">instantly</span> when it matters.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button render={<Link href="/signup" />} size="lg">
              Join the network
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
            <Button render={<Link href="/login" />} size="lg" variant="outline">
              Log in
            </Button>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            Mutual capacity, banked in advance. Not insurance. Not a spot market.
          </p>
        </div>
      </div>
    </section>
  )
}
