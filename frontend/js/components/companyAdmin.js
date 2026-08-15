/* 
  CONTINUUM — Company Admin Dashboard Component (7 Tabs)
*/

window.CompanyAdminComponent = {
  activeTab: 'overview', // 'overview' | 'approvals' | 'team' | 'group' | 'backup' | 'crisisConfirmation' | 'reports'

  setTab(tabKey) {
    this.activeTab = tabKey;
    window.App.render();
  },

  approveProposal(id) {
    window.ContinuumData.companyAdminApprovals = window.ContinuumData.companyAdminApprovals.filter(a => a.id !== id);
    window.App.showToast('Proposal approved! Live in Continuum capacity pool.', 'success');
    window.App.render();
  },

  rejectProposal(id) {
    window.ContinuumData.companyAdminApprovals = window.ContinuumData.companyAdminApprovals.filter(a => a.id !== id);
    window.App.showToast('Proposal rejected.', 'warning');
    window.App.render();
  },

  confirmEmergencySwap(matchId) {
    const match = window.ContinuumData.crisisMatches.find(m => m.id === matchId);
    if (match) {
      match.status = 'EXECUTED_AND_LOCKED';
      window.App.showToast('🚨 EMERGENCY SWAP EXECUTED! Tanker slot locked & dispatch instructions sent.', 'success');
      window.App.render();
    }
  },

  signBackupDeal(dealId) {
    const deal = window.ContinuumData.backupDeals.find(d => d.id === dealId);
    if (deal) {
      deal.status = 'SIGNED & ACTIVE';
      deal.approvedBy = window.ContinuumData.users.companyAdmin.name;
      window.App.showToast('Backup agreement formally executed & digitally signed.', 'success');
      window.App.render();
    }
  },

  render(state) {
    const admin = state.users.companyAdmin;
    const isCrisis = state.isCrisisMode;
    const pendingApprovalsCount = state.companyAdminApprovals.length;
    const activeTab = isCrisis ? 'crisisConfirmation' : this.activeTab;

    // In Crisis Mode, Crisis Confirmation becomes the DOMINANT, UNMISSABLE TAB!
    const tabs = isCrisis ? [
      { id: 'crisisConfirmation', label: '🚨 CRISIS CONFIRMATION CENTER (PRIORITY 1)', priority: true },
      { id: 'overview', label: 'Overview' },
      { id: 'approvals', label: `Approvals (${pendingApprovalsCount})` },
      { id: 'backup', label: 'Backup Deals' }
    ] : [
      { id: 'overview', label: 'Overview' },
      { id: 'approvals', label: `Approvals (${pendingApprovalsCount})` },
      { id: 'team', label: 'Team Management' },
      { id: 'group', label: 'Group Booking Mgmt' },
      { id: 'backup', label: 'Backup Deals' },
      { id: 'crisisConfirmation', label: 'Crisis Confirmation' },
      { id: 'reports', label: 'Governance Reports' }
    ];

    return `
      <div class="container">
        <!-- Crisis Mode Transformation Banner for Admin -->
        ${isCrisis ? `
          <div class="alert-banner crisis" style="border-width: 2px;">
            <div>
              <div style="font-weight: 800; font-size: 1.2rem; color: #fff;">🚨 STRAIT CLOSURE DETECTED — EMERGENCY MATCH CONFIRMATION REQUIRED</div>
              <div style="font-size: 0.88rem; opacity: 0.95; margin-top: 4px;">
                Network entered Crisis Mode. AI matching engine paired Aramco’s crude deficit with Reliance’s Fujairah bypass berth. Confirm below to execute physical transfer.
              </div>
            </div>
            <button class="btn btn-lg btn-primary" onclick="window.CompanyAdminComponent.setTab('crisisConfirmation')">
              Execute Match Now
            </button>
          </div>
        ` : ''}

        <!-- Admin Executive Header -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
          <div>
            <h1 style="font-size: 1.8rem;">${admin.companyName} — Executive Admin Portal</h1>
            <p style="color: var(--text-muted); font-size: 0.88rem;">Authorized Signatory: <strong>${admin.name}</strong> (${admin.roleTitle})</p>
          </div>
          <div class="card" style="padding: 12px 20px;">
            <div class="metric-label">Earned Resilience Credits</div>
            <div class="mono" style="font-size: 1.4rem; font-weight: 800; color: var(--accent-primary);">
              ${admin.creditBalance.toLocaleString()} RC
            </div>
          </div>
        </div>

        <!-- Navigation Tabs -->
        <div class="nav-tabs">
          ${tabs.map(t => `
            <button class="tab-btn ${activeTab === t.id ? 'active' : ''} ${t.priority ? 'crisis-priority' : ''}" onclick="window.CompanyAdminComponent.setTab('${t.id}')">
              ${t.label}
            </button>
          `).join('')}
        </div>

        <!-- Tab Content -->
        <div style="margin-top: 24px;">
          ${this.renderTabContent(activeTab, state)}
        </div>
      </div>
    `;
  },

  renderTabContent(tab, state) {
    const approvals = state.companyAdminApprovals;
    const matches = state.crisisMatches;
    const isCrisis = state.isCrisisMode;

    switch(tab) {
      case 'overview':
        return `
          <div class="grid-metrics">
            <div class="metric-card">
              <div class="metric-label">Total Committed Capacity</div>
              <div class="metric-value">1.2M <span style="font-size: 0.9rem;">bbl</span></div>
              <div class="metric-subtext positive">Pre-banked in Continuum Network</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Pending Internal Approvals</div>
              <div class="metric-value" style="color: ${approvals.length > 0 ? 'var(--status-warning)' : 'var(--text-main)'};">
                ${approvals.length}
              </div>
              <div class="metric-subtext">User proposals awaiting sign-off</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Signed Backup Agreements</div>
              <div class="metric-value">1</div>
              <div class="metric-subtext positive">Yanbu Red Sea Contract Active</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Crisis Readiness Rating</div>
              <div class="metric-value" style="color: var(--accent-primary);">98.4%</div>
              <div class="metric-subtext positive">Fully Audited & Liquidity Ready</div>
            </div>
          </div>

          <div class="card">
            <h3 class="card-title" style="margin-bottom: 16px;">Team Operational Activity Log</h3>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action Description</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="mono">Today, 14:20</td>
                    <td>Elena Rostova (Logistics Lead)</td>
                    <td>Proposed pre-committing 100,000 bbl VLCC compartment</td>
                    <td><span class="badge badge-warning">AWAITING ADMIN SIGN-OFF</span></td>
                  </tr>
                  <tr>
                    <td class="mono">Yesterday, 09:15</td>
                    <td>Elena Rostova (Logistics Lead)</td>
                    <td>Ran 30-Day Strait Closure Fire-Drill Rehearsal</td>
                    <td><span class="badge badge-calm">COMPLETED</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        `;

      case 'approvals':
        return `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 1.4rem;">Internal Company Approvals Queue</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem;">As Company Admin, you must authorize commitments and requests before they publish to the live Continuum network.</p>
          </div>

          ${approvals.length === 0 ? `
            <div class="card" style="text-align: center; padding: 40px;">
              <div style="font-size: 2.5rem; margin-bottom: 10px;">✅</div>
              <h3>No Pending Approvals</h3>
              <p style="color: var(--text-muted); font-size: 0.88rem;">All internal user commitments and requests have been reviewed.</p>
            </div>
          ` : `
            <div style="display: flex; flex-direction: column; gap: 16px;">
              ${approvals.map(app => `
                <div class="card" style="display: flex; align-items: center; justify-content: space-between; gap: 20px;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
                      <span class="badge ${app.type === 'PROPOSAL' ? 'badge-calm' : 'badge-warning'}">${app.type}</span>
                      <strong style="font-size: 1.1rem;">${app.title}</strong>
                    </div>
                    <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 4px;">
                      Submitted by: <strong>${app.submittedBy}</strong> | ${app.submittedAt}
                    </div>
                    <div style="font-size: 0.82rem; color: var(--text-subtle);">${app.details}</div>
                  </div>

                  <div style="display: flex; align-items: center; gap: 10px;">
                    <button class="btn btn-sm btn-secondary" onclick="window.CompanyAdminComponent.rejectProposal('${app.id}')">Reject</button>
                    <button class="btn btn-sm btn-primary" onclick="window.CompanyAdminComponent.approveProposal('${app.id}')">Approve & Publish</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        `;

      case 'team':
        return `
          <div class="card">
            <div class="card-header">
              <h2 style="font-size: 1.4rem;">Company User Access Management</h2>
              <button class="btn btn-sm btn-primary" onclick="window.App.showToast('Invite sent to new logistics team member.', 'info')">+ Invite Team Member</button>
            </div>

            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role Title</th>
                    <th>Permissions</th>
                    <th>Last Active</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Tariq Al-Mansoor</strong> (You)</td>
                    <td>VP Global Supply Chain</td>
                    <td>Full Admin (Approval & Signature Authority)</td>
                    <td class="mono">Now</td>
                    <td><span class="badge badge-calm">ACTIVE ADMIN</span></td>
                  </tr>
                  <tr>
                    <td><strong>Elena Rostova</strong></td>
                    <td>Logistics Operations Lead</td>
                    <td>Company User (Submit proposals & requests)</td>
                    <td class="mono">10 mins ago</td>
                    <td><span class="badge badge-calm">ACTIVE USER</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        `;

      case 'group':
        return `
          <div class="card">
            <div class="card-header">
              <div>
                <h2 style="font-size: 1.4rem;">Group Booking Syndicate Management</h2>
                <p style="color: var(--text-muted); font-size: 0.85rem;">Create, lock in, or manage syndicate shipments co-funded with peer refiners.</p>
              </div>
              <button class="btn btn-primary" onclick="window.App.showToast('Syndicate creation wizard launched.', 'info')">+ Create New Syndicate</button>
            </div>

            <div style="display: flex; flex-direction: column; gap: 16px; margin-top: 16px;">
              ${state.groupBookings.map(gb => `
                <div style="background: var(--bg-surface-2); border: var(--border-glass); padding: 16px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                  <div>
                    <h4 style="font-size: 1.05rem;">${gb.title}</h4>
                    <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 4px;">
                      Route: ${gb.route} | Partners: ${gb.participants.join(', ')}
                    </div>
                  </div>
                  <button class="btn btn-sm btn-outline" onclick="window.App.showToast('Syndicate terms locked.', 'success')">Manage Syndicate</button>
                </div>
              `).join('')}
            </div>
          </div>
        `;

      case 'backup':
        return `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 1.4rem;">Pre-Arranged Backup Agreements</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem;">Formally approve and sign conditional supply agreements for your company.</p>
          </div>

          <div style="display: flex; flex-direction: column; gap: 16px;">
            ${state.backupDeals.map(bd => `
              <div class="card" style="display: flex; align-items: center; justify-content: space-between; gap: 20px;">
                <div>
                  <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
                    <h3 style="font-size: 1.1rem;">${bd.title}</h3>
                    <span class="badge ${bd.status.includes('SIGNED') ? 'badge-calm' : 'badge-warning'}">${bd.status}</span>
                  </div>
                  <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 4px;">
                    Counterparty: <strong>${bd.counterparty}</strong> | Volume: <strong>${bd.guaranteedCapacity}</strong>
                  </div>
                  <div style="font-size: 0.8rem; color: var(--text-subtle);">
                    Trigger: <em>"${bd.triggerCondition}"</em>
                  </div>
                </div>

                ${bd.status.includes('SIGNED') ? `
                  <button class="btn btn-sm btn-secondary" disabled>✓ Executed by ${bd.approvedBy}</button>
                ` : `
                  <button class="btn btn-sm btn-primary" onclick="window.CompanyAdminComponent.signBackupDeal('${bd.id}')">Formally Sign Agreement</button>
                `}
              </div>
            `).join('')}
          </div>
        `;

      case 'crisisConfirmation':
        return `
          <!-- CENTER OF CRISIS MODE EXPERIENCE -->
          <div class="card" style="border: 2px solid var(--accent-primary); background: var(--bg-surface-1);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
              <div>
                <span class="badge badge-crisis" style="margin-bottom: 8px;">EMERGENCY MATCH ACTION CENTER</span>
                <h2 style="font-size: 1.6rem; color: #fff;">Automated AI Emergency Match Ready</h2>
              </div>
              <div class="mono" style="font-size: 1.1rem; color: var(--status-warning);">
                Index Threshold: 94% Shut
              </div>
            </div>

            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 24px;">
              Continuum's matching engine paired Aramco's crude deficit with verified spare deepwater storage outside the Strait chokepoint. <strong>Single-click confirmation executes physical transfer.</strong>
            </p>

            ${matches.map(m => `
              <div style="background: var(--bg-surface-2); border: var(--border-medium); padding: 24px; border-radius: var(--radius-lg); margin-bottom: 20px;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
                  <div>
                    <div style="font-size: 0.78rem; color: var(--text-subtle); text-transform: uppercase;">Matched Counterparty</div>
                    <div style="font-size: 1.1rem; font-weight: 700; color: #fff;">${m.matchedWith}</div>
                  </div>
                  <div>
                    <div style="font-size: 0.78rem; color: var(--text-subtle); text-transform: uppercase;">Matched Capacity Asset</div>
                    <div style="font-size: 1.1rem; font-weight: 700; color: var(--accent-primary);">${m.capacityType}</div>
                  </div>
                  <div>
                    <div style="font-size: 0.78rem; color: var(--text-subtle); text-transform: uppercase;">Transfer Volume</div>
                    <div class="mono" style="font-size: 1.2rem; font-weight: 800; color: #fff;">${m.volume}</div>
                  </div>
                  <div>
                    <div style="font-size: 0.78rem; color: var(--text-subtle); text-transform: uppercase;">Pre-Agreed Credit Cost</div>
                    <div class="mono" style="font-size: 1.2rem; font-weight: 800; color: var(--accent-primary);">${m.creditCost.toLocaleString()} RC</div>
                  </div>
                </div>

                <div style="border-top: 1px solid var(--border-subtle); padding-top: 16px; display: flex; align-items: center; justify-content: space-between;">
                  <div style="font-size: 0.82rem; color: var(--text-muted);">
                    Status: <strong style="color: ${m.status === 'EXECUTED_AND_LOCKED' ? 'var(--status-calm)' : 'var(--status-warning)'};">${m.status}</strong>
                  </div>

                  ${m.status === 'EXECUTED_AND_LOCKED' ? `
                    <button class="btn btn-lg btn-secondary" disabled>✓ EMERGENCY SWAP CONFIRMED & LOCKED</button>
                  ` : `
                    <button class="btn btn-lg btn-primary" onclick="window.CompanyAdminComponent.confirmEmergencySwap('${m.id}')">
                      ⚡ CONFIRM EMERGENCY SWAP EXECUTION (1-CLICK)
                    </button>
                  `}
                </div>
              </div>
            `).join('')}
          </div>
        `;

      case 'reports':
        return `
          <div class="card">
            <h2 style="font-size: 1.4rem; margin-bottom: 8px;">Historical Participation & Governance Reports</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 24px;">Summary of Aramco's mutual capacity banking, credits accumulated, and value preserved over time.</p>

            <div class="grid-metrics">
              <div class="metric-card">
                <div class="metric-label">Total Swaps Executed</div>
                <div class="metric-value">4</div>
                <div class="metric-subtext positive">1.4M Barrels Safeguarded</div>
              </div>

              <div class="metric-card">
                <div class="metric-label">Net Value Preserved</div>
                <div class="metric-value" style="color: var(--accent-primary);">$14.2M</div>
                <div class="metric-subtext positive">Saved vs Spot Tariffs</div>
              </div>
            </div>

            <button class="btn btn-secondary" style="margin-top: 16px;" onclick="window.App.showToast('Resilience Audit PDF generated.', 'success')">
              📥 Download Full Resilience Audit Report (PDF)
            </button>
          </div>
        `;
    }
  }
};
