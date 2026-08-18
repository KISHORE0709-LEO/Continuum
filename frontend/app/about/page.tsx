"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Globe,
  Mail,
  ArrowRight,
  Sparkles,
  Code2,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { MarketingHeader } from "@/components/marketing/marketing-header"
import { MarketingFooter } from "@/components/marketing/closing-cta"

/* Custom SVG Icons for social links */
function GithubIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

function TwitterIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
    </svg>
  )
}

function LinkedinInIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span className={`font-bold font-sans text-sm tracking-tighter flex items-center justify-center ${className}`}>
      in
    </span>
  )
}

export default function AboutPage() {
  const [copiedEmail, setCopiedEmail] = useState(false)

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("kishoremurali0726@gmail.com")
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2500)
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans">
      {/* Sticky Navigation Header */}
      <MarketingHeader />

      <main className="flex-1 py-12 md:py-20">
        <div className="mx-auto max-w-7xl px-6 space-y-16">

          {/* Section Heading */}
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-mono font-bold text-teal-700 dark:text-teal-300 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              MEET THE DEVELOPER
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              Meet the Developer
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg font-medium">
              The engineer behind Continuum
            </p>
          </div>

          {/* Developer Card (Styled with Continuum Website Theme: Teal glows, dark card, glassmorphic accents) */}
          <div className="mx-auto max-w-lg">
            <div className="relative overflow-hidden rounded-3xl border border-teal-500/30 bg-white/90 dark:bg-slate-900/90 p-8 sm:p-10 shadow-2xl shadow-teal-950/20 backdrop-blur-xl transition-all hover:border-teal-500/50">

              {/* Top Ambient Glow backdrop */}
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-72 rounded-full bg-teal-500/20 blur-3xl pointer-events-none" />

              {/* Circle Avatar containing 17.png image */}
              <div className="relative mx-auto h-48 w-48 sm:h-52 sm:w-52 overflow-hidden rounded-full border-4 border-teal-500 dark:border-teal-400 bg-sky-400/20 shadow-xl shadow-teal-500/20 transition-transform duration-300 hover:scale-105">
                <img
                  src="/17.png"
                  alt="M Kishore - Full Stack Developer"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              {/* Developer Name & Subtitle */}
              <div className="mt-8 text-center space-y-1.5">
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white uppercase">
                  M KISHORE
                </h2>
                <p className="text-xs font-bold tracking-[0.25em] text-teal-600 dark:text-teal-400 uppercase font-mono">
                  DEVELOPER
                </p>
              </div>

              {/* Row of Social Icons */}
              <div className="mt-8 flex items-center justify-center gap-3">

                {/* 1. GitHub */}
                <a
                  href="https://github.com/KISHORE0709-LEO"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub Profile"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-300 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white transition-all shadow-sm hover:scale-105"
                >
                  <GithubIcon className="h-5 w-5" />
                </a>

                {/* 2. LinkedIn */}
                <a
                  href="https://www.linkedin.com/in/m-kishore-417b8b193/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn Profile"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-300 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white transition-all shadow-sm hover:scale-105"
                >
                  <LinkedinInIcon className="h-5 w-5" />
                </a>

                {/* 3. Website */}
                <a
                  href="https://m-kishore-07.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Personal Website"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-300 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white transition-all shadow-sm hover:scale-105"
                >
                  <Globe className="h-5 w-5" />
                </a>

                {/* 4. Twitter / X */}
                <a
                  href="https://x.com/kishore_0709"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter X Profile"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-300 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white transition-all shadow-sm hover:scale-105"
                >
                  <TwitterIcon className="h-5 w-5" />
                </a>

                {/* 5. Email */}
                <button
                  onClick={handleCopyEmail}
                  title="Click to copy email address"
                  aria-label="Send Email"
                  className="grid h-11 w-11 place-items-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-300 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-500 dark:hover:text-white transition-all shadow-sm hover:scale-105 relative"
                >
                  <Mail className="h-5 w-5" />
                  {copiedEmail && (
                    <span className="absolute -top-10 left-1/2 -translate-x-1/2 rounded-lg bg-teal-600 text-white px-2.5 py-1 text-[10px] font-bold shadow-md animate-bounce whitespace-nowrap">
                      Email Copied!
                    </span>
                  )}
                </button>
              </div>

              {/* Bio Statement */}
              <p className="mt-8 text-center text-sm leading-relaxed text-slate-600 dark:text-slate-300 font-medium">
                Passionate about building resilient, high-performance web applications with Next.js, TypeScript, React, and modern cloud databases.
              </p>

              {/* Technical Stack Badges */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-mono font-semibold">
                <span className="rounded-lg border border-teal-500/30 bg-slate-100 dark:bg-slate-800 px-3 py-1 text-slate-800 dark:text-slate-200">
                  Next.js 16
                </span>
                <span className="rounded-lg border border-teal-500/30 bg-slate-100 dark:bg-slate-800 px-3 py-1 text-slate-800 dark:text-slate-200">
                  TypeScript
                </span>
                <span className="rounded-lg border border-teal-500/30 bg-slate-100 dark:bg-slate-800 px-3 py-1 text-slate-800 dark:text-slate-200">
                  Firebase Firestore
                </span>
                <span className="rounded-lg border border-teal-500/30 bg-slate-100 dark:bg-slate-800 px-3 py-1 text-slate-800 dark:text-slate-200">
                  TailwindCSS
                </span>
                <span className="rounded-lg border border-teal-500/30 bg-slate-100 dark:bg-slate-800 px-3 py-1 text-slate-800 dark:text-slate-200">
                  Node.js
                </span>
              </div>

            </div>
          </div>

          {/* ---------------- CTA Section ---------------- */}
          <div className="rounded-3xl border border-teal-500/30 bg-gradient-to-b from-slate-900 to-slate-950 p-8 sm:p-12 text-center text-white space-y-6 shadow-2xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl text-white">
              Ready to explore Continuum?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Experience the matching engine, company admin approvals, and real-time network intelligence.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button
                render={<Link href="/dashboard" />}
                size="lg"
                className="h-12 rounded-full bg-teal-600 px-8 text-sm font-bold text-white hover:bg-teal-500 shadow-lg shadow-teal-600/30 transition-all hover:scale-105"
              >
                Go to Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                render={<Link href="/signup" />}
                size="lg"
                variant="outline"
                className="h-12 rounded-full border-slate-700 text-white hover:bg-slate-800 px-8 text-sm font-bold"
              >
                Join Network
              </Button>
            </div>

            {/* Tagline */}
            <div className="pt-6 border-t border-slate-800 text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">
                Continuum — capacity resilience for the Strait of Hormuz
              </p>
              <p>A mutual capacity-sharing network. Prototype experience.</p>
            </div>
          </div>

        </div>
      </main>

      <MarketingFooter />
    </div>
  )
}
