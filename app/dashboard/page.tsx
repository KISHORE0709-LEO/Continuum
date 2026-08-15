"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppState } from "@/components/app-state"
import { UserDashboard } from "@/components/dashboard/user/user-dashboard"
import { CompanyAdminDashboard } from "@/components/dashboard/company-admin/company-admin-dashboard"
import { PlatformAdminDashboard } from "@/components/dashboard/platform/platform-dashboard"

export default function DashboardPage() {
  const router = useRouter()
  const { session, ready } = useAppState()

  useEffect(() => {
    if (ready && !session) router.replace("/login")
  }, [ready, session, router])

  if (!ready || !session) {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
        Loading your dashboard…
      </div>
    )
  }

  if (session.role === "user") return <UserDashboard />
  if (session.role === "company-admin") return <CompanyAdminDashboard />
  return <PlatformAdminDashboard />
}
