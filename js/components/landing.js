/* 
  CONTINUUM — Landing / Intro Screen Component
*/

window.LandingComponent = {
  render(state) {
    const stats = state.networkStats;
    const isCrisis = state.isCrisisMode;

    return `
      <div class="container">
        <!-- Hero Section -->
        <section class="hero-section">
          <div class="hero-pill">
            <span class="status-dot ${isCrisis ? 'crisis' : 'calm'}"></span>
            ${isCrisis ? 'CRISIS SIMULATION ACTIVE — STRAIT CHOKEPOINT ALERT' : 'STRAIT OF HORMUZ TELEMETRY: CALM (MONITORING 14 SIGNALS)'}
          </div>

          <h1 class="hero-title">
            When the Strait of Hormuz closes, open market capacity vanishes in <span class="text-gradient">47 minutes</span>.
          </h1>

          <p class="hero-subtitle">
            Waiting until crisis strikes means fighting over non-existent tankers and skyrocketing spot tariffs. 
            <strong>Continuum</strong> is the world’s mutual capacity-sharing network. Pre-commit spare shipping, storage, and pipeline allocation ahead of time — and receive instant AI matching when you need it most.
          </p>

          <div class="hero-actions">
            <button class="btn btn-lg btn-primary" onclick="window.AuthModal.open('signup')">
              Join the Network
            </button>
            <button class="btn btn-lg btn-secondary" onclick="window.AuthModal.open('login')">
              Log In to Portal
            </button>
            <button class="btn btn-lg btn-outline" onclick="window.App.switchRole('companyUser')">
              Explore Live Demo
            </button>
          </div>
        </section>

        <!-- Live Network Stats Bar -->
        <section class="grid-metrics" style="margin-top: 40px;">
          <div class="metric-card">
            <div class="metric-label">Member Energy Corporations</div>
            <div class="metric-value">${stats.memberCompanies}</div>
            <div class="metric-subtext positive">Global Refiners, Utilities & Importers</div>
          </div>

          <div class="metric-card">
            <div class="metric-label">Total Pooled Capacity</div>
            <div class="metric-value">18.45M <span style="font-size: 1rem;">bbl</span></div>
            <div class="metric-subtext positive">Tankers, Underground Tanks & Pipelines</div>
          </div>

          <div class="metric-card">
            <div class="metric-label">Resilience Credits Circulating</div>
            <div class="metric-value">4,250,000 <span style="font-size: 1rem;">RC</span></div>
            <div class="metric-subtext">Pre-Banked Liquidity Tokens</div>
          </div>

          <div class="metric-card">
            <div class="metric-label">Strait Closure Index</div>
            <div class="metric-value" style="color: ${isCrisis ? 'var(--status-danger)' : 'var(--status-calm)'};">
              ${stats.straitClosureIndex}%
            </div>
            <div class="metric-subtext">${isCrisis ? '🚨 Emergency Activation Active' : '🟢 Normal Flow (17.8M bbl/day)'}</div>
          </div>
        </section>

        <!-- Interactive Strait Map Telemetry Card -->
        <section class="map-canvas-card">
          <svg width="100%" height="100%" viewBox="0 0 1000 380" preserveAspectRatio="xMidYMid slice" style="position: absolute; top: 0; left: 0;">
            <!-- Dark Water Map Background -->
            <rect width="1000" height="380" fill="#090f1a"/>
            
            <!-- Coastline paths (Persian Gulf & Gulf of Oman) -->
            <path d="M 50,40 Q 200,80 350,90 T 550,110 Q 620,130 680,190 T 780,240 T 950,290 L 950,0 L 50,0 Z" fill="#131b2c" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
            <path d="M 50,380 L 150,290 Q 300,320 480,280 T 630,220 Q 720,240 820,310 L 950,380 Z" fill="#131b2c" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
            
            <!-- Shipping Lanes (Dotted SVG paths) -->
            <path d="M 120,180 C 300,190 550,170 650,205 C 720,225 880,310 940,320" fill="none" stroke="${isCrisis ? '#ff3b5c' : '#00e699'}" stroke-width="2" stroke-dasharray="6,6"/>

            <!-- Fujairah Bypass Pipeline Path -->
            <path d="M 420,260 L 660,245" fill="none" stroke="#00b4d8" stroke-width="3"/>
            <text x="540" y="240" fill="#00b4d8" font-size="11" font-family="var(--font-mono)" text-anchor="middle">Habshan-Fujairah Bypass Pipeline</text>

            <!-- Chokepoint Pulse Circle -->
            <circle cx="650" cy="205" r="${isCrisis ? '22' : '14'}" fill="${isCrisis ? 'rgba(255, 59, 92, 0.3)' : 'rgba(0, 230, 153, 0.15)'}" stroke="${isCrisis ? '#ff3b5c' : '#00e699'}" stroke-width="2">
              <animate attributeName="r" values="${isCrisis ? '16;28;16' : '10;18;10'}" dur="2s" repeatCount="indefinite"/>
            </circle>
            
            <!-- Key Location Markers -->
            <g transform="translate(300, 140)">
              <circle r="4" fill="#fff"/>
              <text x="10" y="4" fill="#94a3b8" font-size="11" font-weight="600">Ras Tanura Port</text>
            </g>

            <g transform="translate(650, 205)">
              <circle r="5" fill="${isCrisis ? '#ff3b5c' : '#00e699'}"/>
              <text x="-50" y="-14" fill="${isCrisis ? '#ff3b5c' : '#00e699'}" font-size="12" font-weight="800">STRAIT OF HORMUZ</text>
            </g>

            <g transform="translate(670, 255)">
              <circle r="4" fill="#00b4d8"/>
              <text x="10" y="4" fill="#00b4d8" font-size="11" font-weight="600">Fujairah Terminal (Bypass)</text>
            </g>
          </svg>

          <div class="map-overlay-info">
            <div style="font-weight: 700; color: #fff; margin-bottom: 4px;">LIVE CHOKEPOINT TELEMETRY</div>
            <div style="color: var(--text-muted);">AIS Vessel Count: <span class="mono" style="color: #fff;">184 Vessels</span></div>
            <div style="color: var(--text-muted);">Insurance War Risk: <span class="mono" style="color: #fff;">${isCrisis ? 'SPIKED (+850%)' : 'Normal ($0.04/DWT)'}</span></div>
            <div style="color: var(--text-muted);">Continuum Bypass Ready: <span class="mono" style="color: var(--accent-primary);">18.45M Barrels</span></div>
          </div>
        </section>

        <!-- How It Works Section -->
        <section style="margin: 60px 0;">
          <div style="text-align: center; margin-bottom: 40px;">
            <h2 style="font-size: 2rem; margin-bottom: 12px;">Mutual Capacity, Banked in Advance</h2>
            <p style="color: var(--text-muted); max-width: 650px; margin: 0 auto;">
              Continuum converts idle shipping compartments, tank farm buffers, and pipeline slots into a pooled resilience safety net.
            </p>
          </div>

          <div class="grid-metrics" style="grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));">
            <div class="card">
              <div style="font-size: 2.2rem; margin-bottom: 12px;">1️⃣</div>
              <h3 style="font-size: 1.1rem; margin-bottom: 8px;">Pre-Commit Spare Capacity</h3>
              <p style="font-size: 0.88rem; color: var(--text-muted);">
                During peacetime, refiners & importers list unutilized tanker compartments or storage tanks into the mutual pool.
              </p>
            </div>

            <div class="card">
              <div style="font-size: 2.2rem; margin-bottom: 12px;">2️⃣</div>
              <h3 style="font-size: 1.1rem; margin-bottom: 8px;">Earn Resilience Credits</h3>
              <p style="font-size: 0.88rem; color: var(--text-muted);">
                Every metric ton pre-committed earns Resilience Credits (RC). Bank credits to guarantee priority matching rights when crisis strikes.
              </p>
            </div>

            <div class="card">
              <div style="font-size: 2.2rem; margin-bottom: 12px;">3️⃣</div>
              <h3 style="font-size: 1.1rem; margin-bottom: 8px;">Automated AI Match in Seconds</h3>
              <p style="font-size: 0.88rem; color: var(--text-muted);">
                When the Strait Closure Index triggers, Continuum’s automated matching pairs disrupted energy flows with nearest verified spare capacity.
              </p>
            </div>

            <div class="card">
              <div style="font-size: 2.2rem; margin-bottom: 12px;">4️⃣</div>
              <h3 style="font-size: 1.1rem; margin-bottom: 8px;">Zero Bidding Wars</h3>
              <p style="font-size: 0.88rem; color: var(--text-muted);">
                Swap capacity at pre-agreed peacetime credit rates. Bypass open spot market price gouging and panic bidding.
              </p>
            </div>
          </div>
        </section>

        <!-- Why Continuum is Different Matrix -->
        <section class="card" style="margin: 60px 0; padding: 32px;">
          <h2 style="font-size: 1.6rem; margin-bottom: 8px;">Why Continuum is Different</h2>
          <p style="color: var(--text-muted); margin-bottom: 24px;">
            Continuum is not an insurance policy, not a spot trading desk, and not just another tracking dashboard. It is a mutual banking pool for real physical energy logistics.
          </p>

          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Traditional Spot Markets</th>
                  <th>Business Interruption Insurance</th>
                  <th style="color: var(--accent-primary);">Continuum Mutual Network</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Crisis Capacity Availability</strong></td>
                  <td style="color: var(--status-danger);">Vanish in minutes / Zero guarantee</td>
                  <td>Cash payout only (No physical asset)</td>
                  <td style="color: var(--accent-primary); font-weight: 700;">Pre-Banked Physical Asset Swap</td>
                </tr>
                <tr>
                  <td><strong>Pricing During Blockade</strong></td>
                  <td style="color: var(--status-danger);">+300% to +800% Spot Surge</td>
                  <td>No price protection on open market</td>
                  <td style="color: var(--accent-primary); font-weight: 700;">Fixed Pre-Agreed Credit Rates</td>
                </tr>
                <tr>
                  <td><strong>Time to Execution</strong></td>
                  <td>Days of negotiation & legal review</td>
                  <td>Months of claims processing</td>
                  <td style="color: var(--accent-primary); font-weight: 700;">Automated Matching in Minutes</td>
                </tr>
                <tr>
                  <td><strong>Peacetime Benefit</strong></td>
                  <td>Zero return on idle assets</td>
                  <td>Fixed recurring premium cost</td>
                  <td style="color: var(--accent-primary); font-weight: 700;">Earn Resilience Credits on Spare Space</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- CTA Callout -->
        <section style="text-align: center; background: var(--bg-surface-2); border: var(--border-glass); border-radius: var(--radius-xl); padding: 48px 24px; margin-bottom: 40px;">
          <h2 style="font-size: 2rem; margin-bottom: 12px;">Prepare Your Energy Logistics Before the Chokepoint Shuts</h2>
          <p style="color: var(--text-muted); max-width: 600px; margin: 0 auto 28px;">
            Join 142 verified energy corporations protecting 18.4M barrels of supply chain throughput.
          </p>
          <button class="btn btn-lg btn-primary" onclick="window.AuthModal.open('signup')">
            Register Your Company
          </button>
        </section>
      </div>
    `;
  }
};
