import { MarketingHeader } from "@/components/marketing/marketing-header"
import { Hero } from "@/components/marketing/hero"
import { HowItWorks } from "@/components/marketing/how-it-works"
import { NetworkStats } from "@/components/marketing/network-stats"
import { WhyDifferent } from "@/components/marketing/why-different"
import { ClosingCta, MarketingFooter } from "@/components/marketing/closing-cta"

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <MarketingHeader />
      <main>
        <Hero />
        <HowItWorks />
        <NetworkStats />
        <WhyDifferent />
        <ClosingCta />
      </main>
      <MarketingFooter />
    </div>
  )
}
