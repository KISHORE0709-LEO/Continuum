"use client"

import Link from "next/link"
import {
  UserCheck,
  PiggyBank,
  Layers,
  Radar,
  Siren,
  Zap,
  ArrowRightLeft,
  RefreshCw,
  Play,
  ArrowRight,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { MarketingHeader } from "@/components/marketing/marketing-header"
import { MarketingFooter } from "@/components/marketing/closing-cta"

const steps = [
  {
    num: "01",
    title: "Join and get verified",
    body: "A company applies with its basic details and how exposed it is to the Strait. Continuum verifies each applicant before they can access the network — so every member is a real business with real exposure, not just anyone.",
    icon: UserCheck,
    tone: "teal",
  },
  {
    num: "02",
    title: "Bank your spare capacity",
    body: "Once verified, a company lists whatever spare shipping, storage, or pipeline capacity it isn't currently using — an extra tanker slot, unused storage room, buffer pipeline allocation. In return, it earns resilience credits.",
    icon: PiggyBank,
    tone: "amber",
  },
  {
    num: "03",
    title: "The pool grows",
    body: "As more companies bank their spare capacity, a shared pool builds up — a real, standing reserve of logistics capacity that exists whether or not a crisis ever happens.",
    icon: Layers,
    tone: "emerald",
  },
  {
    num: "04",
    title: "The network watches the Strait, always",
    body: "In the background, a monitoring system continuously tracks real signals — shipping traffic, insurance premiums, government advisories — to know the moment the Strait is actually at risk.",
    icon: Radar,
    tone: "cyan",
  },
  {
    num: "05",
    title: "If the Strait closes, requests go out",
    body: "A member that suddenly needs capacity submits a request — what it needs, how much, how soon.",
    icon: Siren,
    tone: "amber",
  },
  {
    num: "06",
    title: "Matching happens automatically",
    body: "The system instantly pairs that request with spare capacity already sitting in the pool — no negotiation, no broker calls, no bidding war, because the terms were already agreed in advance.",
    icon: Zap,
    tone: "teal",
  },
  {
    num: "07",
    title: "Capacity moves, credits settle",
    body: "The match is confirmed, capacity is redirected to where it's needed, and credits are automatically deducted from the requester and credited to the company that supplied it.",
    icon: ArrowRightLeft,
    tone: "emerald",
  },
  {
    num: "08",
    title: "The network resets and keeps going",
    body: "Once things stabilize, the pool keeps running in the background — ready for the next disruption, whenever it comes.",
    icon: RefreshCw,
    tone: "cyan",
  },
]

const toneMap: Record<string, { badgeBg: string; text: string; border: string }> = {
  teal: {
    badgeBg: "bg-teal-500/10 dark:bg-teal-500/20",
    text: "text-teal-600 dark:text-teal-400",
    border: "border-teal-500/30",
  },
  amber: {
    badgeBg: "bg-amber-500/10 dark:bg-amber-500/20",
    text: "text-amber-600 dark:text-amber-400",
    border: "border-amber-500/30",
  },
  emerald: {
    badgeBg: "bg-emerald-500/10 dark:bg-emerald-500/20",
    text: "text-emerald-600 dark:text-emerald-400",
    border: "border-emerald-500/30",
  },
  cyan: {
    badgeBg: "bg-cyan-500/10 dark:bg-cyan-500/20",
    text: "text-cyan-600 dark:text-cyan-400",
    border: "border-cyan-500/30",
  },
}

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans">
      {/* Navigation Header */}
      <MarketingHeader />

      <main className="flex-1 py-12 md:py-20">
        <div className="mx-auto max-w-5xl px-6 space-y-16">
          
          {/* Page Title & Intro Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-mono font-bold text-teal-700 dark:text-teal-300 shadow-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              OPERATIONAL WORKFLOW & ARCHITECTURE
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl text-slate-950 dark:text-white leading-[1.15]">
              How the network works
            </h1>

            <p className="text-lg md:text-xl font-semibold text-teal-600 dark:text-teal-400">
              Step-by-step from peacetime reserve to emergency activation
            </p>

            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Continuum turns idle logistics buffer into guaranteed crisis coverage. Here is how companies pool resources and unlock automated matching.
            </p>
          </div>

          {/* Video Section (Above the step-by-step content) */}
          <div className="relative rounded-3xl border-2 border-teal-500/40 bg-card p-4 sm:p-6 shadow-2xl shadow-teal-950/20 backdrop-blur-xl overflow-hidden space-y-4">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 px-1">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-600 text-white">
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Continuum Platform Demonstration Video</h3>
                  <p className="text-[11px] text-muted-foreground">Complete walkthrough of peacetime banking, automated matching, and crisis activation.</p>
                </div>
              </div>
              <span className="rounded-full bg-teal-500/10 px-3 py-1 text-[11px] font-mono font-bold text-teal-600 dark:text-teal-400">
                1080p HD Walkthrough
              </span>
            </div>

            {/* HTML Video Player */}
            <div className="relative w-full rounded-2xl overflow-hidden bg-black shadow-inner">
              <video
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video rounded-2xl"
              >
                <source src="/2026-08-17 18-26-16.mp4" type="video/mp4" />
                Your browser does not support video playback. You can download the video directly at /2026-08-17 18-26-16.mp4.
              </video>
            </div>
          </div>

          {/* Vertical Winding Timeline Container */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-20 pt-4">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isEven = index % 2 === 0
              const tone = toneMap[step.tone] || toneMap.teal
              const isLast = index === steps.length - 1

              return (
                <div key={step.num} className="contents">
                  {/* Step Card */}
                  <div
                    className={`relative flex flex-col justify-between ${
                      isEven ? "md:col-start-1" : "md:col-start-2"
                    }`}
                  >
                    <div className="relative rounded-3xl border-2 border-border/80 bg-card/95 p-7 md:p-8 shadow-xl backdrop-blur-sm transition-all duration-300 hover:border-teal-500/50 hover:shadow-2xl group">
                      {/* Top Bar: Icon Badge on Left & Step Number Badge on Right */}
                      <div className="flex items-center justify-between border-b border-border/60 pb-5 mb-5">
                        <div
                          className={`h-12 w-12 rounded-2xl border ${tone.border} ${tone.badgeBg} ${tone.text} flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:scale-110`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>

                        <span className="h-8 px-3.5 rounded-full bg-foreground text-background font-mono text-xs font-bold flex items-center justify-center shadow-sm tracking-wider">
                          {step.num}
                        </span>
                      </div>

                      {/* Content */}
                      <div>
                        <h3 className="text-xl font-bold tracking-tight text-foreground group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                          {step.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground text-pretty">
                          {step.body}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Connecting Curved Arrow Block Between Steps */}
                  {!isLast && (
                    <div className="col-span-1 md:col-span-2 relative h-24 md:h-28 my-1">
                      {/* Desktop S-Curve (Alternating Left -> Right -> Left) */}
                      <div className="hidden md:block w-full h-full">
                        <svg
                          className="w-full h-full overflow-visible text-teal-500/70 dark:text-teal-400/60 drop-shadow-[0_0_8px_rgba(20,184,166,0.3)]"
                          viewBox="0 0 400 120"
                          preserveAspectRatio="none"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d={
                              isEven
                                ? "M 130 0 C 130 65, 270 65, 270 102"
                                : "M 270 0 C 270 65, 130 65, 130 102"
                            }
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeDasharray="6 8"
                            strokeLinecap="round"
                          />
                          {/* Outer Glow Halo Ring */}
                          <circle
                            cx={isEven ? 270 : 130}
                            cy={102}
                            r="7"
                            className="fill-teal-500/20 dark:fill-teal-400/20 animate-pulse"
                          />
                          {/* Sleek Arrowhead */}
                          <path
                            d={
                              isEven
                                ? "M 264 94 L 270 104 L 276 94 L 270 97 Z"
                                : "M 124 94 L 130 104 L 136 94 L 130 97 Z"
                            }
                            className="fill-teal-600 dark:fill-teal-400"
                          />
                        </svg>
                      </div>

                      {/* Mobile Straight Vertical Connector */}
                      <div className="md:hidden w-full h-full">
                        <svg
                          className="w-full h-full overflow-visible text-teal-500/70 dark:text-teal-400/60 drop-shadow-[0_0_8px_rgba(20,184,166,0.3)]"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M 50 0 L 50 86"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeDasharray="6 8"
                            strokeLinecap="round"
                          />
                          <circle
                            cx={50}
                            cy={86}
                            r="7"
                            className="fill-teal-500/20 dark:fill-teal-400/20 animate-pulse"
                          />
                          <path
                            d="M 44 78 L 50 88 L 56 78 L 50 81 Z"
                            className="fill-teal-600 dark:fill-teal-400"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Call To Action Banner */}
          <div className="rounded-3xl border border-teal-500/30 bg-gradient-to-b from-slate-900 to-slate-950 p-8 sm:p-12 text-center text-white space-y-6 shadow-2xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl text-white">
              Ready to experience Continuum in action?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Explore the matching engine, test capacity requests, and experience automated crisis resilience.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button
                render={<Link href="/signup" />}
                size="lg"
                className="h-12 rounded-full bg-teal-600 px-8 text-sm font-bold text-white hover:bg-teal-500 shadow-lg shadow-teal-600/30 transition-all hover:scale-105"
              >
                Join the network
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                render={<Link href="/dashboard" />}
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-slate-700 text-white hover:bg-slate-800 px-8 text-sm font-bold"
              >
                Open Dashboard
              </Button>
            </div>
          </div>

        </div>
      </main>

      <MarketingFooter />
    </div>
  )
}
