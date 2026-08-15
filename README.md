# Continuum — Energy Supply Resilience Network

> **A mutual capacity-sharing network for energy supply resilience for companies dependent on oil & gas shipped through the Strait of Hormuz.**

![Next.js](https://img.shields.io/badge/Framework-Next.js%2016%20(App%20Router)-000000?style=for-the-badge&logo=nextdotjs)
![React](https://img.shields.io/badge/UI-React%2019-61DAFB?style=for-the-badge&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38BDF8?style=for-the-badge&logo=tailwindcss)
![TypeScript](https://img.shields.io/badge/Language-TypeScript%205.7-3178C6?style=for-the-badge&logo=typescript)
![Status](https://img.shields.io/badge/Network%20Status-Calm%20%7C%20Monitoring%20%7C%20Crisis-ff9f1c?style=for-the-badge)

---

## 📌 Executive Summary & Concept

Energy refiners, chemical manufacturers, utilities, and logistics operators transiting the **Strait of Hormuz** face extreme vulnerability to maritime chokepoint disruptions. If the Strait is ever compromised, open market spot capacity (supertankers, deepwater storage, bypass pipelines) vanishes in under 47 minutes, leading to catastrophic bidding wars and spot tariff spikes.

**Continuum** solves this through a pre-banked mutual capacity-sharing model:
1. **Peacetime Mutual Banking**: Member corporations pre-commit their *own spare* shipping, storage, and pipeline allocation into a shared pool ahead of time, earning **Resilience Credits (RC)** for liquidity.
2. **Automated AI Crisis Matching**: When a real crisis strikes, automated algorithms match disrupted companies needing capacity with verified spare capacity held by network peers—executing swaps in minutes at pre-agreed peacetime credit rates rather than panic bidding on the open market.
3. **Dual Operating States**: The entire platform features a real-time state engine that shifts visually and operationally between calm, cooperative **Peacetime** (`#070a10` Obsidian/Emerald) and high-urgency **Crisis Mode** (`#0a0607` Tactical Charcoal/Crimson).

---

## 🛠️ Tech Stack & System Architecture

Continuum is built as a full-stack, responsive web platform leveraging **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **TypeScript**, and **Shadcn UI** components.

### Technology Stack
- **Framework**: Next.js 16 (App Router, Server & Client Components)
- **UI & Components**: React 19, Shadcn UI / Radix Primitives, Lucide Icons, `@base-ui/react`
- **Styling**: Tailwind CSS v4, PostCSS, Custom CSS Variables & Glassmorphism Design Tokens
- **Type Safety**: TypeScript 5.7
- **State Management**: React Context (`AppStateProvider` in [`components/app-state.tsx`](file:///d:/Kishore/New_project/Continuum/components/app-state.tsx)) with `sessionStorage` persistence for user roles and real-time network states.

### Project Structure
```
Continuum/
├── app/                                  # Next.js App Router Pages & Layouts
│   ├── globals.css                       # Design system tokens, Tailwind directives & theme CSS
│   ├── layout.tsx                        # Root layout wrapping AppStateProvider & UI providers
│   ├── page.tsx                          # Public Marketing Landing Page
│   ├── login/page.tsx                    # Role-based Login portal (User, Company Admin, Platform Admin)
│   ├── signup/page.tsx                   # Corporate Onboarding & 4-Point Verification Checklist
│   └── dashboard/page.tsx                # Dynamic Dashboard Router (Renders role-specific workspace)
├── components/                           # Modular React Components
│   ├── app-state.tsx                     # Global App State Context (Auth session, Crisis state, Index)
│   ├── brand.tsx                         # Continuum Brand Logo & Badge components
│   ├── auth/
│   │   └── auth-shell.tsx                # Responsive Layout Shell for Auth screens
│   ├── marketing/                        # Public Landing Page Components
│   │   ├── marketing-header.tsx          # Public Navigation Bar & Status Telemetry
│   │   ├── hero.tsx                      # Hero banner with value proposition & quick CTAs
│   │   ├── how-it-works.tsx              # 3-Step Process (Pre-commit, Earn Credits, Crisis Swap)
│   │   ├── network-stats.tsx             # Real-time network statistics counter
│   │   ├── why-different.tsx             # Interactive Comparison Matrix vs. Spot Markets & Insurance
│   │   └── closing-cta.tsx               # Footer CTA & Links
│   ├── dashboard/                        # Workspace Dashboards
│   │   ├── dashboard-shell.tsx           # Shared Header bar, Navigation tabs, Status Indicator & Crisis Switcher
│   │   ├── ui.tsx                        # Reusable dashboard widgets (Stat cards, Status badges)
│   │   ├── user/                         # Company User Workspace & Tabs
│   │   │   ├── user-dashboard.tsx        # Container for User view
│   │   │   └── tabs.tsx                  # 8 Operational Tabs (Pool, Request, Route Finder, Group Bookings, etc.)
│   │   ├── company-admin/                # Company Admin Workspace & Tabs
│   │   │   ├── company-admin-dashboard.tsx # Container for Admin view
│   │   │   └── tabs.tsx                  # 7 Governance Tabs (Approvals, Team, Crisis Center, Reports)
│   │   └── platform/                     # Platform Admin Workspace & Tabs
│   │       ├── platform-dashboard.tsx    # Container for Platform Admin view
│   │       └── tabs.tsx                  # 6 Command Center Tabs (Verification, Crisis Control, AI Oversight)
│   └── ui/                               # Reusable Design System UI Elements
│       ├── avatar.tsx, badge.tsx, button.tsx, card.tsx, input.tsx, label.tsx
│       ├── progress.tsx, select.tsx, separator.tsx, tabs.tsx, textarea.tsx
├── lib/
│   ├── data.ts                           # Global domain data models, types & mock dataset
│   └── utils.ts                          # Tailwind class utility helpers (clsx, tailwind-merge)
├── public/                               # Static media, icons, and placeholder assets
├── index.html                            # Standalone static prototype entry point
├── css/styles.css                        # Standalone CSS styles
└── js/                                   # Standalone static JavaScript modules
```

---

## ✨ Role-Based Workspaces & Key Features

Continuum provides targeted, role-based command centers designed for energy supply chain stakeholders:

### 1. 🌐 Public Landing & Corporate Onboarding
- **Live Strait Telemetry**: Strait Closure Index monitoring (Calm: 12, Monitoring: 34, Crisis: 91).
- **Network Social Proof**: Real-time stats showcasing 412 Member Companies, 38.6M Barrels Pooled Capacity, and 1.28M Resilience Credits in circulation.
- **Comparison Matrix**: Contrasts traditional open spot markets, business interruption insurance, and Continuum's mutual capacity sharing.
- **4-Point Corporate Verification**: Rigorous corporate entity verification, terminal & vessel audits, credit checks, and legal authorization required for onboarding.

### 2. 🏢 Company User Workspace (*Logistics & Supply Leads*)
- **Capacity Pool**: Search, filter, and browse peer listings across VLCC berths, Sohar deepwater storage, and Habshan-Fujairah pipeline allocations. Propose new capacity commitments.
- **Request Capacity**: Submit physical capacity requests into the automated matching engine.
- **Route Finder**: Evaluate comparative transportation options during chokepoint closures:
  - *Habshan → Fujairah Pipeline* (+3–5 days, +18% cost)
  - *Red Sea SUMED Transit* (+6–9 days, +27% cost)
  - *Cape of Good Hope Reroute* (+18–24 days, +55% cost)
- **Group Bookings**: Co-share 2.0M bbl VLCC supertanker shipments and storage syndicates with regional peers.
- **Backup Deals**: View pre-signed conditional supply agreements ready for crisis activation.
- **Crisis Rehearsal Engine**: Fire-drill simulation tool testing 7-day, 30-day, and 90-day closure scenarios with coverage analysis and stockpile recommendations.
- **Notifications**: Activity stream and Strait chokepoint risk alerts.

### 3. 👔 Company Admin Workspace (*VP Supply Chain & Executives*)
- **Executive Summary**: Monitor total committed capacity (1.2M bbl), earned resilience credits ($3.4M RC), and team activities.
- **Approvals Queue**: Review and approve/reject internal user commitments and capacity requests before network broadcast.
- **Team Management**: User role assignment and invitation management.
- **Group Booking Creation**: Create and lock in new syndicate shipping and storage deals.
- **Legal Signing**: Digitally sign and authorize backup supply agreements.
- **Crisis Confirmation Center**: Dedicated high-priority emergency tab featuring **1-Click Emergency Swap Execution**.
- **Reports & Analytics**: Historical participation metrics, value preserved, and downloadable audit logs.

### 4. 🛡️ Platform Admin Workspace (*Network Governance & Crisis Operations*)
- **Global Network Health**: Telemetry feeds, membership velocity, credit distribution, and live network log stream.
- **Verification Engine**: Review applicant credentials against 4-point compliance criteria.
- **Crisis Control Center**: Monitor 14 live telemetry signals (AIS vessel tracking, insurance spot rates, naval advisories). Trigger network-wide Crisis Mode or override index thresholds.
- **AI Matching Oversight**: Monitor matching confidence scores (94%+), inspect requester/supplier pairings, and resolve unmatched requests.
- **Audit Ledger**: Immutable audit log tracking all network allocations, approvals, and state changes.

---

## ⚡ Crisis-Mode Metamorphosis

Clicking **`⚡ SIMULATE CRISIS MODE`** or triggering the Crisis state in the navigation header bar initiates an immediate, platform-wide transformation:

1. **Theme Shift**: Seamless transition from peaceful dark obsidian & emerald tokens (`#070a10` / `#00e699`) to tactical charcoal & emergency crimson/amber (`#0a0607` / `#ff3b5c`).
2. **Focus Streamlining**: Non-critical dashboard views recede, placing the highest-urgency operational task for each role front and center.
3. **Emergency Execution**: In Company Admin view, the **Crisis Confirmation Center** takes top priority with a prominent 1-click execution card to claim matched Fujairah bypass capacity.

---

## 🚀 Getting Started & How to Run

### Option 1: Running the Next.js App (Requires Node.js)

`npm` and `pnpm` are package managers bundled with **Node.js**. If you get `npm: The term 'npm' is not recognized`, you need to install Node.js first.

1. **Install Node.js**:
   - Download & run the installer from **[nodejs.org](https://nodejs.org/)** (LTS version recommended).
   - Reopen your terminal/PowerShell window after installation.

2. **Install dependencies & start server**:
   ```bash
   npm install
   npm run dev
   ```

3. **Open in browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

---

### Option 2: Running Standalone / Without Node.js (Easiest — No Install Needed)

If you don't have Node.js installed yet, you can run the application immediately using any of these methods:

#### Method A: Double-Click `index.html`
1. Open File Explorer to `D:\Kishore\New_project\Continuum`
2. Double-click **`index.html`** to launch it directly in Chrome, Edge, or Firefox.

#### Method B: Using Python (Built-in Web Server)
Run this command in PowerShell:
```powershell
python -m http.server 8080
```
Then open [http://localhost:8080](http://localhost:8080) in your browser.

---

## 📜 Available NPM Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `next dev` | Starts the Next.js development server with Hot Module Replacement (HMR) |
| `build` | `next build` | Compiles and optimizes the Next.js application for production |
| `start` | `next start` | Runs the compiled Next.js production server |
| `lint` | `eslint .` | Runs ESLint to check for code quality and style compliance |

---

## 💻 Browser & System Compatibility

- **Browsers**: Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari, Brave, Opera.
- **Operating Systems**: Windows 10/11, macOS (Intel & Apple Silicon), Linux.
- **Responsive Layout**: Fully responsive across Mobile, Tablet, Laptop (1366px), and Ultra-wide Desktop (1920px+).

---

## 📜 License & Copyright

© 2026 **Continuum Energy Resilience Network**. All rights reserved. Developed for energy supply chain resilience, oil refiners, utilities, and logistics managers transiting the Strait of Hormuz.

