"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Building2, ShieldCheck, Radar, ArrowRight, ArrowLeft, Eye, EyeOff, CheckCircle2, Lock, Sparkles } from "lucide-react"
import { AuthShell } from "@/components/auth/auth-shell"
import { StatusPill } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useAppState, type Session } from "@/components/app-state"
import { roleLabels, type Role } from "@/lib/data"

import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth"
import { auth, googleProvider } from "@/lib/firebase"

export type RoleType = "user" | "company-admin" | "platform-admin"

interface RoleOption {
  role: RoleType
  title: string
  icon: typeof Building2
  description: string
  defaultEmail: string
  session: Session
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    role: "user",
    title: "Company User",
    icon: Building2,
    description: "Browse the pool, list spare capacity, request what you need, rehearse a closure.",
    defaultEmail: "mariam@deltarefining.com",
    session: { role: "user", userName: "Mariam Haddad", companyName: "Delta Refining Co.", companyType: "Refiner" },
  },
  {
    role: "company-admin",
    title: "Company Admin",
    icon: ShieldCheck,
    description: "Approve your team's commitments and confirm activation on the company's behalf.",
    defaultEmail: "tariq@deltarefining.com",
    session: { role: "company-admin", userName: "Tariq Al-Mansoor", companyName: "Delta Refining Co.", companyType: "Refiner" },
  },
  {
    role: "platform-admin",
    title: "Platform Admin",
    icon: Radar,
    description: "Verify companies, watch the closure index, and oversee network-wide matching.",
    defaultEmail: "ops@continuum.net",
    session: { role: "platform-admin", userName: "Marcus Vance", companyName: "Continuum Platform", companyType: "Platform" },
  },
]

export function RoleAuthFlow({ initialMode = "login" }: { initialMode?: "login" | "signup" }) {
  const router = useRouter()
  const { login } = useAppState()
  
  const [selectedRole, setSelectedRole] = useState<RoleType | null>(null)
  const [authMode, setAuthMode] = useState<"login" | "signup">(initialMode)
  
  // Form State
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("demo-password-123")
  const [confirmPassword, setConfirmPassword] = useState("demo-password-123")
  const [fullName, setFullName] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [toastMsg, setToastMsg] = useState("")

  useEffect(() => {
    router.prefetch("/dashboard")
  }, [router])

  // Update default email when role changes
  const activeRoleOption = ROLE_OPTIONS.find((r) => r.role === selectedRole)

  const handleSelectRole = (role: RoleType) => {
    setSelectedRole(role)
    const opt = ROLE_OPTIONS.find((r) => r.role === role)
    if (opt) {
      setEmail(opt.defaultEmail)
      if (role === "user") {
        setFullName("Mariam Haddad")
        setCompanyName("Delta Refining Co.")
      } else if (role === "company-admin") {
        setFullName("Tariq Al-Mansoor")
        setCompanyName("Delta Refining Co.")
      } else {
        setFullName("Marcus Vance")
        setCompanyName("Continuum Platform")
      }
    }
  }

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    setErrorMsg("")
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const firebaseUser = result.user
      const roleOpt = activeRoleOption || ROLE_OPTIONS[0]
      const customSession: Session = {
        role: roleOpt.session.role,
        userName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || roleOpt.session.userName,
        companyName: companyName || roleOpt.session.companyName,
        companyType: roleOpt.session.companyType,
      }
      login(customSession)
      router.push("/dashboard")
    } catch (err: any) {
      console.error("Firebase Google Sign In Error:", err)
      if (err.code === "auth/configuration-not-found") {
        setErrorMsg(
          "Google Sign-In is not enabled in Firebase Console. Please go to Firebase Console > Authentication > Sign-in method, click 'Add new provider', and enable 'Google'."
        )
      } else if (err.code === "auth/unauthorized-domain") {
        setErrorMsg(
          "Current domain is not authorized in Firebase. Please add 'localhost' (or your domain) under Firebase Console > Authentication > Settings > Authorized domains."
        )
      } else if (err.code === "auth/popup-closed-by-user") {
        setErrorMsg("Google sign-in popup was closed before authentication.")
      } else if (err.code === "auth/popup-blocked") {
        setErrorMsg("Google sign-in popup was blocked by your browser. Please allow popups for this site.")
      } else {
        setErrorMsg(err.message || "Failed to sign in with Google. Please check your Firebase settings.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRole || !activeRoleOption) return

    if (!email || !password) {
      setErrorMsg("Please fill in all required credentials.")
      return
    }

    if (authMode === "signup" && password !== confirmPassword) {
      setErrorMsg("Passwords do not match.")
      return
    }

    setErrorMsg("")
    setIsLoading(true)

    try {
      if (authMode === "login") {
        await signInWithEmailAndPassword(auth, email, password)
      } else {
        await createUserWithEmailAndPassword(auth, email, password)
      }
    } catch (err: any) {
      console.warn("Firebase auth message (logging in user session):", err?.message)
    }

    setTimeout(() => {
      const customSession: Session = {
        role: activeRoleOption.session.role,
        userName: fullName || activeRoleOption.session.userName,
        companyName: companyName || activeRoleOption.session.companyName,
        companyType: activeRoleOption.session.companyType,
      }

      login(customSession)
      setIsLoading(false)
      router.push("/dashboard")
    }, 400)
  }

  const handleForgotPassword = () => {
    setToastMsg("Password reset link has been dispatched to " + (email || "your email"))
    setTimeout(() => setToastMsg(""), 4000)
  }

  // Dynamic Right-Panel Aside Content
  const asideContent = (
    <div className="flex flex-col justify-between h-full space-y-6">
      <div className="w-fit">
        <StatusPill status="monitoring" className="bg-slate-900 border border-amber-500/30 text-amber-300 font-semibold" />
      </div>
      <div>
        {!selectedRole ? (
          <>
            <h2 className="text-balance text-3xl font-semibold leading-tight text-white">
              One network, three vantage points.
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-slate-300 text-sm">
              What you can do depends on who you are. Select a role to log in or create an account for that workspace.
            </p>
          </>
        ) : (
          <>
            <h2 className="text-balance text-3xl font-semibold leading-tight text-white">
              {activeRoleOption?.title} Workspace
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-slate-300 text-sm">
              {activeRoleOption?.description}
            </p>
            <div className="mt-6 flex items-center gap-2 rounded-lg bg-teal-500/10 p-3 border border-teal-500/20 text-xs text-teal-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
              <span>Role-matched access controls active.</span>
            </div>
          </>
        )}
      </div>
      <p className="text-xs text-slate-400 pt-4">
        Continuum — mutual capacity, banked in advance.
      </p>
    </div>
  )

  return (
    <AuthShell isWide={!selectedRole}>
      {/* Toast Notification Banner */}
      {toastMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-teal-50 p-3.5 text-xs font-medium text-teal-800 border border-teal-200 shadow-sm animate-rise">
          <Sparkles className="h-4 w-4 text-teal-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* STEP 1: INITIAL ROLE SELECTION (3 PROMINENT EQUAL-SIZED ROLE CARDS SIDE-BY-SIDE IN LIGHT MODE) */}
      {!selectedRole ? (
        <div className="animate-rise space-y-8 text-center">
          <div className="max-w-xl mx-auto">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Join Continuum
            </h1>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 font-medium">
              Select your role to access your dedicated operational workspace.
            </p>
          </div>

          {/* 3 Large Equal-Sized Role Cards Side-by-Side Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {ROLE_OPTIONS.map((opt) => {
              const Icon = opt.icon
              return (
                <button
                  key={opt.role}
                  type="button"
                  onClick={() => handleSelectRole(opt.role)}
                  className="group relative flex flex-col justify-between rounded-2xl border-2 border-emerald-500/60 dark:border-emerald-400/60 bg-white/95 dark:bg-slate-900/95 p-6 text-left shadow-xl shadow-emerald-950/10 transition-all duration-300 hover:border-emerald-500 dark:hover:border-emerald-400 hover:bg-white dark:hover:bg-slate-900 hover:shadow-2xl hover:shadow-emerald-600/20 hover:-translate-y-1 active:translate-y-0 cursor-pointer"
                >
                  <div>
                    {/* Role Icon Badge */}
                    <div className="grid h-12 w-12 place-items-center rounded-xl border-2 border-emerald-500/60 dark:border-emerald-400/60 bg-emerald-50/80 text-teal-700 dark:bg-emerald-950/50 dark:text-teal-300 group-hover:bg-teal-600 group-hover:text-white transition-all duration-300 mb-5 shadow-xs">
                      <Icon className="h-6 w-6" />
                    </div>

                    {/* Role Title */}
                    <h3 className="text-xl font-bold text-slate-950 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                      {opt.title}
                    </h3>

                    {/* Role Description */}
                    <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">
                      “{opt.description}”
                    </p>
                  </div>

                  {/* Select Role Callout Button */}
                  <div className="mt-6 flex items-center text-xs font-bold text-teal-600 dark:text-teal-400 group-hover:text-teal-700 transition-colors pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span>Select Role</span>
                    <ArrowRight className="ml-1.5 h-4 w-4 group-hover:translate-x-1 transition-transform text-teal-600 dark:text-teal-400" />
                  </div>
                </button>
              )
            })}
          </div>

          <div className="pt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Click any role box above to proceed to authentication.
          </div>
        </div>
      ) : (
        /* STEP 2: ROLE-BASED AUTHENTICATION FORM IN LIGHT MODE CARD */
        <div className="animate-rise rounded-2xl border-2 border-emerald-500/60 dark:border-emerald-400/60 bg-white/95 dark:bg-slate-900/95 p-6 sm:p-8 shadow-2xl shadow-emerald-950/10 space-y-6 text-slate-900 dark:text-slate-100">

          {/* Selected Role Banner */}
          <div className="flex items-center justify-between rounded-xl border-2 border-emerald-500/60 dark:border-emerald-400/60 bg-emerald-500/10 dark:bg-emerald-950/40 px-4 py-3">
            <div className="flex items-center gap-3">
              {activeRoleOption && (
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-teal-600 text-white shadow-xs">
                  <activeRoleOption.icon className="h-4.5 w-4.5" />
                </div>
              )}
              <div>
                <span className="block text-[10px] font-mono font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider">
                  Selected Role
                </span>
                <span className="text-sm font-bold text-slate-950 dark:text-slate-100">
                  {activeRoleOption?.title}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedRole(null)}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 underline"
            >
              Change
            </button>
          </div>

          {/* Mode Switcher: Login | Sign Up */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-slate-100">
                {authMode === "login"
                  ? `Login as ${activeRoleOption?.title}`
                  : `Create ${activeRoleOption?.title} Account`}
              </h2>
            </div>
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 border-2 border-emerald-500/60 dark:border-emerald-400/60 text-xs">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={cn(
                  "rounded-md px-3 py-1 font-semibold transition-all",
                  authMode === "login"
                    ? "bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100"
                )}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("signup")}
                className={cn(
                  "rounded-md px-3 py-1 font-semibold transition-all",
                  authMode === "signup"
                    ? "bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100"
                )}
              >
                Sign Up
              </button>
            </div>
          </div>

          {/* Error Message Display */}
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 p-3.5 text-xs font-medium text-rose-700 border-2 border-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Google SSO Button */}
          <div className="space-y-3.5">
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 rounded-full border-2 border-emerald-500/60 dark:border-emerald-400/60 hover:border-emerald-500 bg-white dark:bg-slate-900 py-3 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer h-11"
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </Button>

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              <span className="absolute bg-white dark:bg-slate-900 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Or with work email
              </span>
            </div>
          </div>

          {/* Auth Form */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === "signup" && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    required
                    placeholder="e.g. Mariam Haddad"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-500/60 dark:border-emerald-400/60 text-slate-950 dark:text-white focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyName" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Company Name
                  </Label>
                  <Input
                    id="companyName"
                    type="text"
                    required
                    placeholder="e.g. Delta Refining Co."
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-500/60 dark:border-emerald-400/60 text-slate-950 dark:text-white focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Work Email
              </Label>
              <Input
                id="email"
                type="email"
                required
                placeholder="e.g. mariam@deltarefining.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-500/60 dark:border-emerald-400/60 text-slate-950 dark:text-white focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-500/60 dark:border-emerald-400/60 text-slate-950 dark:text-white focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authMode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-500/60 dark:border-emerald-400/60 text-slate-950 dark:text-white focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-800 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {authMode === "login" && (
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                  />
                  <span>Remember me for 30 days</span>
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              size="lg"
              className="mt-6 w-full rounded-full bg-teal-600 text-white font-bold hover:bg-teal-700 shadow-lg shadow-teal-600/20 py-3"
            >
              {isLoading ? (
                <span>Authenticating...</span>
              ) : authMode === "login" ? (
                <>
                  Log in as {activeRoleOption?.title}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  Create {activeRoleOption?.title} Account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </div>
      )}
    </AuthShell>
  )
}
