# Continuum — Energy Supply Resilience Network

> **A mutual capacity-sharing network for energy supply resilience for companies dependent on oil & gas shipped through the Strait of Hormuz.**

![Continuum Architecture](https://img.shields.io/badge/Architecture-Web%20Standards%20(HTML5%2FCSS3%2FJS)-00e699)
![Status](https://img.shields.io/badge/Network%20Status-Peacetime%20%2F%20Crisis%20Active-ff9f1c)
![Compatibility](https://img.shields.io/badge/Compatibility-Windows%20%7C%20macOS%20%7C%20Linux-38bdf8)

---

## 📌 Executive Summary & Concept

Energy refiners, chemical manufacturers, utilities, and logistics operators transiting the **Strait of Hormuz** face extreme vulnerability to maritime chokepoint disruptions. If the Strait is ever compromised, open market spot capacity (supertankers, deepwater storage, bypass pipelines) vanishes in under 47 minutes, leading to catastrophic bidding wars and spot tariff spikes.

**Continuum** solves this through a pre-banked mutual capacity-sharing model:
1. **Peacetime Mutual Banking**: Member corporations pre-commit their *own spare* shipping, storage, and pipeline allocation into a shared pool ahead of time, earning **Resilience Credits (RC)** for liquidity.
2. **Instant AI Crisis Matching**: When a real crisis strikes, automated algorithms instantly match disrupted companies needing capacity with verified spare capacity held by network peers—executing swaps in minutes at pre-agreed peacetime credit rates rather than panic bidding on the open market.
3. **Dual Operating States**: The entire platform features a real-time state engine that shifts visually and operationally between calm, cooperative **Peacetime** (`#070a10` Obsidian/Emerald) and high-urgency **Crisis Mode** (`#0a0607` Tactical Charcoal/Crimson).

---

## 🛠️ System Architecture & Implementation Breakdown

Continuum is engineered using a clean, zero-dependency Web Standards architecture (HTML5, Vanilla CSS3 with Design Tokens, ES6 JavaScript Modules). It runs natively in any web browser on any operating system without requiring complex build tools or backend installations.

```
d:/Kishore/New_project/Continuum/
├── index.html                  # Main Single-Page Application (SPA) entry point
├── README.md                   # Comprehensive project documentation & guide
├── css/
│   └── styles.css              # Design system tokens, glassmorphism, Peacetime & Crisis themes
└── js/
    ├── app.js                  # Central State Manager, Router, Event Bus & Crisis Controller
    ├── data.js                 # Global domain datasets (Member companies, pool listings, audit logs)
    ├── components/
    │   ├── header.js           # Navigation bar, live Strait status indicator, role switcher, crisis toggle
    │   ├── landing.js          # Public landing screen, live stats, interactive Strait map, comparison matrix
    │   ├── auth.js             # Sign-up & Login modals, 4-point company verification guidance
    │   ├── companyUser.js      # Company User workspace (8 operational tabs)
    │   ├── companyAdmin.js     # Company Admin workspace (7 governance tabs & Crisis Confirmation)
    │   └── platformAdmin.js    # Platform Admin workspace (6 command tabs & Crisis Control)
    └── utils/
        ├── rehearsalEngine.js  # Fire-drill simulation engine (7-day, 30-day, 60-day disruption math)
        └── routeCalculator.js  # Comparative route finder math (Strait standard vs. Fujairah/Yanbu bypass)
```

---

## ✨ Key Platform Features & Role Workspaces

### 1. Landing / Public Experience (Peacetime Register)
- **Bold Hero Statement**: *"When the Strait of Hormuz closes, open market capacity vanishes in 47 minutes."*
- **Live Chokepoint Telemetry Map**: Dynamic interactive SVG map illustrating Persian Gulf & Gulf of Oman sea lanes, Habshan-Fujairah bypass pipeline path, and chokepoint AIS vessel density.
- **Live Network Stats**: Real-time metrics displaying 142 Member Companies, 18.45M Barrels Pooled Capacity, 4.25M Resilience Credits, and Strait Closure Index.
- **"Why Different" Matrix**: Comparison table contrasting *Traditional Spot Markets* vs. *Business Interruption Insurance* vs. *Continuum Mutual Capacity Network*.

### 2. Sign Up, Login & 4-Point Verification
- **Application Form**: Collects Company Name, Industry Type (Refiner, Petrochemical, Utility, Shipping Operator), Primary Contact, Strait Exposure Description, and Initial Capacity Estimate.
- **4-Point Verification Checklist**: Explains corporate entity verification, terminal/vessel audits, credit rating checks, and legal authorization required to maintain 100% pool liquidity trust.

### 3. Role-Based Navigation & Workspaces

#### 🏢 Company User Workspace (*Elena Rostova — Logistics Lead*)
- **Overview**: Personal credit reserve ($1,250,000 RC), active capacity commitments, pending request status.
- **Capacity Pool**: Browse peer listings (VLCC supertankers, Fujairah deepwater storage, Red Sea pipeline slots) and propose adding spare company capacity.
- **Request Capacity**: Submit physical capacity allocation requests into the AI matching engine.
- **Route Finder**: Interactive comparative tool evaluating direct Strait transit vs. Fujairah bypass vs. Yanbu Red Sea pipeline vs. Cape of Good Hope reroute.
- **Group Booking**: Join open syndicate bookings co-sharing 300k DWT VLCC shipments with regional refiner peers.
- **Backup Deals**: View pre-arranged conditional supply agreements with plain-language terms.
- **Crisis Rehearsal**: Fire-drill simulation tool! Test 7-day, 30-day, or 60-day disruption scenarios to calculate stock remaining, unmet deficit, net financial value saved, and pre-emptive action recommendations.
- **Notifications**: Filterable activity stream and Strait chokepoint alerts.

#### 👔 Company Admin Workspace (*Tariq Al-Mansoor — VP Supply Chain*)
- **Overview**: Executive summary, total committed capacity (1.2M bbl), earned credits ($3.4M RC), pending internal approvals, team activity.
- **Approvals Queue**: Review and approve/reject internal user commitments and requests before publishing network-wide.
- **Team Management**: User role permissions and team invitations.
- **Group Booking Management**: Create and lock in new syndicate shipping deals.
- **Backup Deals**: Formally approve and digitally sign conditional supply agreements.
- **Crisis Confirmation Center (HIGH PRIORITY TAB)**: In Crisis Mode, this becomes the primary focus of the UI, displaying matched capacity pairs with a **1-Click Emergency Swap Execution button**.
- **Reports**: Historical participation metrics, value preserved, downloadable audit reports.

#### 🛡️ Platform Admin Workspace (*Marcus Vance — Chief Operations Director*)
- **Network Health**: Global telemetry, member count, credit velocity, live signal stream.
- **Company Verification**: Review and approve/reject newly registered companies with 4-point verification checks.
- **Crisis Control Center**: Monitor 14 live telemetry signals (AIS, insurance premiums, naval alerts). Trigger network-wide Crisis Mode or override thresholds.
- **AI Matching Oversight**: Monitor automated AI matching pairs, match confidence scores (e.g. 98.4%), and terminal compatibility.
- **Audit Log**: Immutable ledger of all system transactions.
- **Platform Analytics**: Global capacity growth trends and crisis performance metrics.

---

## ⚡ The Crisis-Mode Metamorphosis (Signature Moment)

Clicking **`⚡ SIMULATE CRISIS MODE`** in the top navigation header bar triggers an instant real-time visual and operational shift:
- **CSS Theme Transition**: Smooth design system update from calm dark obsidian & emerald (`#070a10` / `#00e699`) to high-contrast tactical charcoal & emergency crimson/amber (`#0a0607` / `#ff3b5c`).
- **UI Simplification**: Non-essential tabs recede, and the highest-priority emergency action for each role becomes the dominant focus.
- **Company Admin Focus**: The **Crisis Confirmation Center** takes center stage with a prominent 1-click execution card for matched Fujairah bypass storage.

---

## 🚀 How to Run This Website on Any Laptop or Computer

Because Continuum is built using standard Web technologies, **it can be run on any Windows, macOS, or Linux computer using any method below**.

### Method 1: Direct Browser Launch (Easiest — No Terminal Required)
1. Open your File Explorer (Windows) or Finder (macOS).
2. Navigate to `D:\Kishore\New_project\Continuum` (or your project folder).
3. Double-click **`index.html`** to open it directly in Chrome, Edge, Firefox, or Safari.

---

### Method 2: Using Python (Recommended Terminal Method)
Python comes pre-installed on most macOS/Linux systems and is widely installed on Windows.

1. Open Terminal (macOS/Linux) or Command Prompt / PowerShell (Windows).
2. Navigate to the project directory:
   ```bash
   cd D:\Kishore\New_project\Continuum
   ```
3. Start Python's built-in lightweight HTTP server:
   - **On Windows / Python 3**:
     ```bash
     python -m http.server 8080
     ```
   - **On macOS / Linux**:
     ```bash
     python3 -m http.server 8080
     ```
4. Open your browser and go to:
   ```
   http://localhost:8080
   ```

---

### Method 3: Using Node.js / `npx` (For Web Developers)
If you have Node.js installed, you can launch a local server using `npx`:

1. Open your terminal in the project directory:
   ```bash
   cd D:\Kishore\New_project\Continuum
   ```
2. Run `serve` or `http-server`:
   ```bash
   npx serve .
   ```
   *or*
   ```bash
   npx http-server -p 8080
   ```
3. Open the URL shown in your terminal (usually `http://localhost:3000` or `http://localhost:8080`).

---

### Method 4: VS Code Live Server Extension
1. Open the `Continuum` folder in Visual Studio Code.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` in the sidebar and select **"Open with Live Server"**.

---

## 💻 Browser & OS Compatibility

- **Browsers Supported**: Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari, Brave, Opera.
- **Operating Systems**: Windows 10/11, macOS (Intel & Apple Silicon), Linux (Ubuntu, Fedora, Debian, Arch).
- **Responsive Layout**: Fully responsive across Desktop (1920px+), Laptop (1366px), and Mobile/Tablet screens.

---

## 📜 License & Copyright

© 2026 **Continuum Energy Resilience Network**. Developed for energy supply chain resilience, oil refiners, utilities, and logistics managers transiting the Strait of Hormuz.
