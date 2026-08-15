/* 
  CONTINUUM — Company User Dashboard Component (8 Tabs)
*/

window.CompanyUserComponent = {
  activeTab: 'overview', // 'overview' | 'pool' | 'request' | 'route' | 'group' | 'backup' | 'rehearsal' | 'notifications'

  // Form State for Route Finder & Rehearsal
  routeOrigin: 'ras_tanura',
  routeDest: 'rotterdam',
  selectedScenario: 'scen_30day',

  setTab(tabKey) {
    this.activeTab = tabKey;
    window.App.render();
  },

  handleProposeCapacitySubmit(e) {
    e.preventDefault();
    const form = e.target;
    const type = form.type.value;
    const amount = form.amount.value;
    const location = form.location.value;

    window.ContinuumData.companyAdminApprovals.unshift({
      id: `app_${Date.now()}`,
      type: 'PROPOSAL',
      submittedBy: window.ContinuumData.users.companyUser.name,
      title: `Pre-Commit ${amount} (${type}) at ${location}`,
      details: 'Submitted for Company Admin approval before going live in Continuum Pool.',
      submittedAt: 'Just now'
    });

    window.App.showToast('Capacity proposal submitted to Company Admin (Tariq Al-Mansoor) for approval.', 'success');
    form.reset();
    this.setTab('overview');
  },

  handleRequestCapacitySubmit(e) {
    e.preventDefault();
    const form = e.target;
    const type = form.type.value;
    const amount = form.amount.value;
    const location = form.location.value;

    window.ContinuumData.capacityRequests.unshift({
      id: `req_${Date.now()}`,
      requestorCompany: window.ContinuumData.users.companyUser.companyName,
      requestorUser: window.ContinuumData.users.companyUser.name,
      type,
      requiredAmount: amount,
      locationNeeded: location,
      targetWindow: form.window.value,
      maxCreditBudget: parseInt(form.budget.value, 10),
      status: 'AWAITING_COMPANY_ADMIN'
    });

    window.ContinuumData.companyAdminApprovals.unshift({
      id: `app_${Date.now()}`,
      type: 'REQUEST',
      submittedBy: window.ContinuumData.users.companyUser.name,
      title: `Capacity Request: ${amount} ${type}`,
      details: `Target location: ${location}. Required window: ${form.window.value}`,
      submittedAt: 'Just now'
    });

    window.App.showToast('Capacity request sent to Company Admin for authorization.', 'success');
    form.reset();
    this.setTab('overview');
  },

  render(state) {
    const user = state.users.companyUser;
    const isCrisis = state.isCrisisMode;
    const activeTab = this.activeTab;

    // Crisis mode simplification check:
    // In Crisis Mode, non-essential tabs recede!
    const tabs = isCrisis ? [
      { id: 'overview', label: '🚨 Crisis Overview', priority: true },
      { id: 'request', label: '⚡ Urgent Capacity Request', priority: true },
      { id: 'route', label: '🗺️ Emergency Route Finder' },
      { id: 'rehearsal', label: '🔥 Rehearsal & Impact' }
    ] : [
      { id: 'overview', label: 'Overview' },
      { id: 'pool', label: 'Capacity Pool' },
      { id: 'request', label: 'Request Capacity' },
      { id: 'route', label: 'Route Finder' },
      { id: 'group', label: 'Group Booking' },
      { id: 'backup', label: 'Backup Deals' },
      { id: 'rehearsal', label: 'Crisis Rehearsal' },
      { id: 'notifications', label: 'Notifications' }
    ];

    return `
      <div class="container">
        <!-- Crisis Mode Alert Banner -->
        ${isCrisis ? `
          <div class="alert-banner crisis">
            <div>
              <div style="font-weight: 800; font-size: 1.1rem;">🚨 STRAIT CLOSURE CRISIS MODE IS ACTIVE</div>
              <div style="font-size: 0.85rem; opacity: 0.9;">
                Chokepoint transit halted. Continuum AI matching engine is operating at emergency priority. Your non-essential tabs recede so you can execute urgent capacity matches.
              </div>
            </div>
            <button class="btn btn-sm btn-primary" onclick="window.CompanyUserComponent.setTab('request')">Request Emergency Allocation</button>
          </div>
        ` : ''}

        <!-- Header Profile Summary -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
          <div>
            <h1 style="font-size: 1.8rem;">${user.companyName} Workspace</h1>
            <p style="color: var(--text-muted); font-size: 0.88rem;">Operator: <strong>${user.name}</strong> (${user.roleTitle})</p>
          </div>
          <div class="card" style="padding: 12px 20px; display: flex; align-items: center; gap: 16px;">
            <div>
              <div class="metric-label">Credit Balance</div>
              <div class="mono" style="font-size: 1.3rem; font-weight: 800; color: var(--accent-primary);">
                ${user.creditBalance.toLocaleString()} RC
              </div>
            </div>
            <button class="btn btn-sm btn-secondary" onclick="window.CompanyUserComponent.setTab('pool')">+ Earn Credits</button>
          </div>
        </div>

        <!-- Navigation Tabs -->
        <div class="nav-tabs">
          ${tabs.map(t => `
            <button class="tab-btn ${activeTab === t.id ? 'active' : ''} ${t.priority ? 'crisis-priority' : ''}" onclick="window.CompanyUserComponent.setTab('${t.id}')">
              ${t.label}
            </button>
          `).join('')}
        </div>

        <!-- Tab Content Views -->
        <div style="margin-top: 24px;">
          ${this.renderTabContent(activeTab, state)}
        </div>
      </div>
    `;
  },

  renderTabContent(tab, state) {
    const user = state.users.companyUser;
    const pool = state.capacityPool;

    switch(tab) {
      case 'overview':
        return `
          <div class="grid-metrics">
            <div class="metric-card">
              <div class="metric-label">Company Credit Reserve</div>
              <div class="metric-value" style="color: var(--accent-primary);">${user.creditBalance.toLocaleString()} <span style="font-size: 0.9rem;">RC</span></div>
              <div class="metric-subtext positive">Liquid Resilience Balance</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Active Capacity Listings</div>
              <div class="metric-value">1</div>
              <div class="metric-subtext">300,000 bbl VLCC Compartment</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Pending Requests</div>
              <div class="metric-value">1</div>
              <div class="metric-subtext warning">Awaiting Admin Sign-off</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Network Strait Status</div>
              <div class="metric-value" style="color: ${state.isCrisisMode ? 'var(--status-danger)' : 'var(--status-calm)'};">
                ${state.isCrisisMode ? 'CRISIS' : 'PEACETIME'}
              </div>
              <div class="metric-subtext">${state.isCrisisMode ? 'AI Matching Priority High' : 'Normal Operations'}</div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px;">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Active Company Capacity Commitments</h3>
                <button class="btn btn-sm btn-primary" onclick="window.CompanyUserComponent.setTab('pool')">+ Propose New Capacity</button>
              </div>
              <div class="table-container">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Listing ID</th>
                      <th>Type</th>
                      <th>Volume</th>
                      <th>Location</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="mono">CAP-101</td>
                      <td>VLCC Supertanker</td>
                      <td>300,000 bbl</td>
                      <td>Ras Tanura → Ningbo</td>
                      <td><span class="badge badge-calm">LIVE IN POOL</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="card">
              <h3 class="card-title" style="margin-bottom: 16px;">Quick Action Tools</h3>
              <div style="display: flex; flex-direction: column; gap: 12px;">
                <button class="btn btn-secondary" style="justify-content: flex-start;" onclick="window.CompanyUserComponent.setTab('route')">
                  🗺️ Open Strait Route Finder
                </button>
                <button class="btn btn-secondary" style="justify-content: flex-start;" onclick="window.CompanyUserComponent.setTab('rehearsal')">
                  🔥 Run Crisis Fire-Drill Rehearsal
                </button>
                <button class="btn btn-secondary" style="justify-content: flex-start;" onclick="window.CompanyUserComponent.setTab('group')">
                  🤝 Join Open Shipping Syndicate
                </button>
              </div>
            </div>
          </div>
        `;

      case 'pool':
        return `
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
            <div>
              <h2 style="font-size: 1.4rem;">Browse Mutual Capacity Pool</h2>
              <p style="color: var(--text-muted); font-size: 0.85rem;">Pre-committed spare shipping, storage, and pipeline slots shared by member companies.</p>
            </div>
            <button class="btn btn-primary" onclick="document.getElementById('proposeFormCard').scrollIntoView({ behavior: 'smooth' });">
              + Propose Spare Capacity
            </button>
          </div>

          <div class="table-container card" style="margin-bottom: 32px;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Available Volume</th>
                  <th>Owner Member</th>
                  <th>Available Window</th>
                  <th>Credit Cost</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${pool.map(item => `
                  <tr>
                    <td><strong>${item.category}</strong><br/><span style="font-size: 0.75rem; color: var(--text-muted);">${item.type}</span></td>
                    <td>${item.location}</td>
                    <td class="mono" style="font-weight: 700;">${item.amount}</td>
                    <td>${item.ownerCompany}</td>
                    <td style="font-size: 0.82rem;">${item.availableWindow}</td>
                    <td class="mono" style="color: var(--accent-primary); font-weight: 700;">${item.creditCost.toLocaleString()} RC</td>
                    <td>
                      <button class="btn btn-sm btn-outline" onclick="window.App.showToast('Reservation intent logged. Sent to admin for booking approval.', 'info')">
                        Reserve Slot
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Proposal Form Card -->
          <div class="card" id="proposeFormCard" style="max-width: 700px; margin: 0 auto;">
            <h3 class="card-title" style="margin-bottom: 8px;">Propose Adding Spare Company Capacity to Pool</h3>
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 20px;">
              Proposals are submitted to your Company Admin (Tariq Al-Mansoor) for verification before publishing.
            </p>

            <form onsubmit="window.CompanyUserComponent.handleProposeCapacitySubmit(event)">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div class="form-group">
                  <label class="form-label">Capacity Type</label>
                  <select class="form-select" name="type" required>
                    <option value="Tanker Slot">Tanker Compartment Slot</option>
                    <option value="Storage Tank">Underground Terminal Storage</option>
                    <option value="Pipeline Allocation">Overland Pipeline Allocation</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Volume / Amount</label>
                  <input class="form-input" name="amount" placeholder="e.g. 150,000 Barrels" required />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Location / Terminal</label>
                <input class="form-input" name="location" placeholder="e.g. Fujairah Tank Farm B" required />
              </div>

              <div style="display: flex; justify-content: flex-end; gap: 12px; margin-top: 10px;">
                <button type="submit" class="btn btn-primary">Submit Proposal to Company Admin</button>
              </div>
            </form>
          </div>
        `;

      case 'request':
        return `
          <div class="card" style="max-width: 650px; margin: 0 auto;">
            <h2 style="font-size: 1.4rem; margin-bottom: 8px;">Submit Capacity Allocation Request</h2>
            <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 24px;">
              Describe your company's physical supply requirement. Continuum AI matching engine will scan member pool for immediate pairing.
            </p>

            <form onsubmit="window.CompanyUserComponent.handleRequestCapacitySubmit(event)">
              <div class="form-group">
                <label class="form-label">Required Asset Type</label>
                <select class="form-select" name="type">
                  <option value="Storage Tank">Strategic Storage Tank (Bypass Location)</option>
                  <option value="Tanker Slot">Tanker Cargo Slot</option>
                  <option value="Pipeline Allocation">Red Sea Pipeline Capacity</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Required Volume</label>
                <input class="form-input" name="amount" placeholder="e.g. 200,000 Barrels Crude" required />
              </div>

              <div class="form-group">
                <label class="form-label">Target Location / Corridor</label>
                <input class="form-input" name="location" placeholder="e.g. Yanbu Port / Red Sea Terminal" required />
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div class="form-group">
                  <label class="form-label">Required Window</label>
                  <input class="form-input" name="window" placeholder="e.g. Next 10 Days" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Max Credit Budget (RC)</label>
                  <input class="form-input" name="budget" type="number" value="35000" required />
                </div>
              </div>

              <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 10px;">
                Submit Request to Matching System
              </button>
            </form>
          </div>
        `;

      case 'route':
        const routes = window.RouteCalculator.calculateRoutes(this.routeOrigin, this.routeDest);
        return `
          <div class="card" style="margin-bottom: 24px;">
            <h2 style="font-size: 1.4rem; margin-bottom: 8px;">Comparative Strait Route Finder</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 20px;">
              Evaluate alternative supply transit routes in plain comparative terms if the Strait chokepoint is compromised.
            </p>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
              <div class="form-group">
                <label class="form-label">Origin Export Terminal</label>
                <select class="form-select" onchange="window.CompanyUserComponent.routeOrigin = this.value; window.App.render();">
                  ${window.RouteCalculator.ports.slice(0,4).map(p => `
                    <option value="${p.id}" ${this.routeOrigin === p.id ? 'selected' : ''}>${p.name}</option>
                  `).join('')}
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Destination Import Hub</label>
                <select class="form-select" onchange="window.CompanyUserComponent.routeDest = this.value; window.App.render();">
                  ${window.RouteCalculator.ports.slice(4).map(p => `
                    <option value="${p.id}" ${this.routeDest === p.id ? 'selected' : ''}>${p.name}</option>
                  `).join('')}
                </select>
              </div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
            ${routes.map(r => `
              <div class="card" style="border-top: 4px solid ${r.straitTransited ? 'var(--status-danger)' : 'var(--accent-primary)'};">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                  <span class="badge ${r.riskBadgeClass}">${r.riskLevel}</span>
                  <span class="mono" style="font-weight: 700; font-size: 1.1rem; color: #fff;">${r.costPerBarrel}</span>
                </div>

                <h3 style="font-size: 1.1rem; margin-bottom: 8px;">${r.name}</h3>
                <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 16px;">${r.description}</p>

                <div style="background: var(--bg-surface-2); padding: 12px; border-radius: var(--radius-md); font-size: 0.8rem; display: flex; flex-direction: column; gap: 6px;">
                  <div><strong>Transit Duration:</strong> <span class="mono">${r.transitDays} Days</span></div>
                  <div><strong>War Risk Insurance:</strong> ${r.insuranceSurcharge}</div>
                  <div style="color: var(--accent-primary); font-weight: 600; margin-top: 4px;">⚖️ Tradeoff: ${r.tradeoffSummary}</div>
                </div>
              </div>
            `).join('')}
          </div>
        `;

      case 'group':
        return `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 1.4rem;">Open Group-Booking Syndicates</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem;">Split large VLCC shipments or strategic tank farm bookings with member peer refiners to lower individual freight overhead.</p>
          </div>

          <div class="grid-metrics" style="grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));">
            ${state.groupBookings.map(gb => `
              <div class="card">
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                  <span class="badge badge-calm">${gb.status} SYNDICATE</span>
                  <span class="mono" style="color: var(--accent-primary); font-weight: 700;">${gb.slotsFilled}/${gb.totalSlots} Slots Filled</span>
                </div>

                <h3 style="font-size: 1.1rem; margin-bottom: 6px;">${gb.title}</h3>
                <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 14px;">Route: <strong>${gb.route}</strong></div>

                <div style="background: var(--bg-surface-2); padding: 12px; border-radius: var(--radius-md); font-size: 0.8rem; margin-bottom: 16px;">
                  <div><strong>Syndicate Partners:</strong> ${gb.participants.join(', ')}</div>
                  <div><strong>Target Departure:</strong> ${gb.departureWindow}</div>
                  <div><strong>Cost per Slot:</strong> <span class="mono" style="color: #fff;">${gb.costPerSlotCredits.toLocaleString()} RC</span></div>
                </div>

                <button class="btn btn-primary" style="width: 100%;" onclick="window.App.showToast('Syndicate join request submitted to Company Admin.', 'success')">
                  Request to Join Syndicate Slot
                </button>
              </div>
            `).join('')}
          </div>
        `;

      case 'backup':
        return `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 1.4rem;">Pre-Arranged Backup Agreements</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem;">Condition-triggered supply agreements pre-arranged with partner companies — automatically activated if the Strait closes.</p>
          </div>

          <div style="display: flex; flex-direction: column; gap: 16px;">
            ${state.backupDeals.map(bd => `
              <div class="card" style="display: flex; align-items: center; justify-content: space-between; gap: 20px;">
                <div>
                  <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
                    <h3 style="font-size: 1.1rem;">${bd.title}</h3>
                    <span class="badge ${bd.status.includes('SIGNED') ? 'badge-calm' : 'badge-warning'}">${bd.status}</span>
                  </div>
                  <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">
                    Counterparty: <strong>${bd.counterparty}</strong> | Guaranteed Volume: <strong>${bd.guaranteedCapacity}</strong>
                  </div>
                  <div style="font-size: 0.8rem; color: var(--text-subtle);">
                    Trigger Clause: <em>"${bd.triggerCondition}"</em> | Rate Terms: <em>"${bd.rateTerms}"</em>
                  </div>
                </div>

                <button class="btn btn-secondary" onclick="window.App.showToast('Plain language contract terms verified.', 'info')">
                  View Full Terms
                </button>
              </div>
            `).join('')}
          </div>
        `;

      case 'rehearsal':
        const rehearsalRes = window.RehearsalEngine.runSimulation(this.selectedScenario);
        return `
          <div class="card" style="margin-bottom: 24px; border-left: 4px solid var(--accent-primary);">
            <h2 style="font-size: 1.4rem; margin-bottom: 6px;">🔥 Fire-Drill Crisis Rehearsal Simulator</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 20px;">
              Select a disruption scenario to test your company’s supply chain resilience. Framed as an operational fire-drill, not a scare tactic.
            </p>

            <div class="form-group" style="max-width: 500px;">
              <label class="form-label">Select Rehearsal Disruption Scenario</label>
              <select class="form-select" onchange="window.CompanyUserComponent.selectedScenario = this.value; window.App.render();">
                ${window.RehearsalEngine.scenarios.map(s => `
                  <option value="${s.id}" ${this.selectedScenario === s.id ? 'selected' : ''}>${s.name}</option>
                `).join('')}
              </select>
            </div>
          </div>

          <!-- Rehearsal Results Card -->
          <div class="grid-metrics">
            <div class="metric-card">
              <div class="metric-label">Reserve Stock Remaining (Without Pool)</div>
              <div class="metric-value" style="color: ${rehearsalRes.isStockExhausted ? 'var(--status-danger)' : 'var(--status-calm)'};">
                ${rehearsalRes.daysOfStockRemainingWithoutPool} <span style="font-size: 0.9rem;">Days</span>
              </div>
              <div class="metric-subtext ${rehearsalRes.isStockExhausted ? 'negative' : 'positive'}">
                ${rehearsalRes.isStockExhausted ? '⚠️ Forced Refinery Shutdown' : 'Buffer Maintained'}
              </div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Unmet Supply Deficit</div>
              <div class="metric-value">${(rehearsalRes.unmetDeficitBarrels / 1000).toFixed(0)}k <span style="font-size: 0.9rem;">bbl</span></div>
              <div class="metric-subtext">Exposure volume during ${rehearsalRes.durationDays}-day window</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Net Financial Value Preserved</div>
              <div class="metric-value" style="color: var(--accent-primary);">$${(rehearsalRes.netValuePreserved / 1000000).toFixed(2)}M</div>
              <div class="metric-subtext positive">Saved vs Open Spot Gouging</div>
            </div>
          </div>

          <!-- Fire-Drill Recommendations -->
          <div class="card" style="margin-top: 20px;">
            <h3 class="card-title" style="margin-bottom: 16px;">Recommended Pre-Emptive Actions</h3>
            <div style="display: flex; flex-direction: column; gap: 12px;">
              ${rehearsalRes.actionRecommendations.map(rec => `
                <div style="display: flex; align-items: center; justify-content: space-between; background: var(--bg-surface-2); padding: 14px 18px; border-radius: var(--radius-md);">
                  <div>
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 4px;">
                      <span class="badge ${rec.priority === 'CRITICAL' ? 'badge-crisis' : 'badge-warning'}">${rec.priority}</span>
                      <strong style="font-size: 0.95rem;">${rec.title}</strong>
                    </div>
                    <div style="font-size: 0.82rem; color: var(--text-muted);">${rec.reason}</div>
                  </div>
                  <button class="btn btn-sm btn-primary" onclick="window.App.showToast('Fire-drill action queued for admin authorization.', 'info')">
                    Execute Pre-Emptive Action
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        `;

      case 'notifications':
        return `
          <div class="card">
            <h2 style="font-size: 1.4rem; margin-bottom: 16px;">Activity & Notification Stream</h2>
            <div style="display: flex; flex-direction: column; gap: 12px;">
              ${state.notifications.map(n => `
                <div style="padding: 14px; border-bottom: 1px solid var(--border-subtle); display: flex; align-items: justify; justify-content: space-between;">
                  <div>
                    <strong style="font-size: 0.95rem; color: #fff;">${n.title}</strong>
                    <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">${n.body}</p>
                  </div>
                  <span class="mono" style="font-size: 0.75rem; color: var(--text-subtle);">${n.timestamp}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `;
    }
  }
};
