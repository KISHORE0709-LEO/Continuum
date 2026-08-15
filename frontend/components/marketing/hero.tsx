"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import Spline from "@splinetool/react-spline"
import { ArrowRight, ShieldCheck, Radar, Ship } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MarketingHeader } from "@/components/marketing/marketing-header"

function DynamicHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animId: number
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600)

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth
      height = canvas.height = canvas.parentElement?.clientHeight || 600
    }

    window.addEventListener("resize", handleResize)

    // Particle Node Network
    const nodeCount = 45
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7,
      radius: Math.random() * 2 + 1,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      // Move & render nodes
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i]
        n.x += n.vx
        n.y += n.vy

        if (n.x < 0 || n.x > width) n.vx *= -1
        if (n.y < 0 || n.y > height) n.vy *= -1

        // Render Node
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2)
        ctx.fillStyle = "rgba(13, 148, 136, 0.55)"
        ctx.fill()

        // Connect Nodes
        for (let j = i + 1; j < nodeCount; j++) {
          const n2 = nodes[j]
          const dx = n.x - n2.x
          const dy = n.y - n2.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < 130) {
            ctx.beginPath()
            ctx.moveTo(n.x, n.y)
            ctx.lineTo(n2.x, n2.y)
            ctx.strokeStyle = `rgba(13, 148, 136, ${0.18 * (1 - dist / 130)})`
            ctx.lineWidth = 0.8
            ctx.stroke()
          }
        }
      }

      animId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      window.removeEventListener("resize", handleResize)
      cancelAnimationFrame(animId)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 z-0 h-full w-full pointer-events-none opacity-70" />
}

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/80 to-background pb-16 text-slate-900 md:pb-24">
      {/* Top Navbar Section */}
      <MarketingHeader />

      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        {/* Dynamic Canvas Physics Mesh */}
        <DynamicHeroCanvas />

        {/* Animated Moving Vector Grid Pattern */}
        <div className="animate-moving-grid absolute inset-[-80px] opacity-[0.22] text-teal-600/40">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="hero-dynamic-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="currentColor" strokeWidth="0.75" />
                <circle cx="40" cy="40" r="1.5" fill="currentColor" className="text-teal-600/60" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-dynamic-grid)" />
          </svg>
        </div>

        {/* Glowing Ambient Light Orbs */}
        <div className="animate-radar-pulse absolute -top-32 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b from-teal-500/12 via-cyan-500/8 to-transparent blur-3xl" />
        <div className="animate-pulse absolute -right-20 top-1/3 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="animate-pulse absolute -left-20 bottom-10 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-6 pt-4 sm:pt-8 md:pt-10">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Main Hero Copy */}
          <div className="animate-rise lg:col-span-6 z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-600/30 bg-teal-50/90 px-4 py-1.5 backdrop-blur-md shadow-xs text-xs font-mono font-bold text-teal-800">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600" />
              </span>
              CONTINUUM NETWORK ACTIVE
            </div>

            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl md:text-6xl">
              Turn spare capacity into shared resilience.
            </h1>

            <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
              Continuum connects companies with the resources they need to stay prepared for disruption. Pool spare capacity, build trusted connections, and activate alternative supply options when it matters most.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                render={<Link href="/signup" />}
                size="lg"
                className="h-12 rounded-full bg-teal-600 px-7 text-sm font-bold text-white hover:bg-teal-700 shadow-md shadow-teal-600/20 transition-all hover:scale-[1.02]"
              >
                Join the network
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                render={<Link href="/login" />}
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-slate-300 bg-white/90 px-7 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-950 backdrop-blur-md shadow-xs transition-all"
              >
                Log in
              </Button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 text-xs text-slate-500 font-semibold">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-teal-600" /> Banked in peacetime
              </span>
              <span className="flex items-center gap-1.5">
                <Radar className="h-4 w-4 text-teal-600" /> Automated matching
              </span>
              <span className="flex items-center gap-1.5">
                <Ship className="h-4 w-4 text-slate-500" /> Verified operators
              </span>
            </div>
          </div>

          {/* Seamless Borderless Spline 3D Robot Scene Shifted Right (Proportional Height) */}
          <div className="animate-rise lg:col-span-6 relative h-[460px] sm:h-[520px] lg:h-[580px] w-full flex items-center justify-end lg:translate-x-8 xl:translate-x-12 scale-100 sm:scale-105 lg:scale-110 transition-all duration-300">
            <Spline
              scene="https://prod.spline.design/rU2-Ks0SC0T5od9B/scene.splinecode"
              className="h-full w-full"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
