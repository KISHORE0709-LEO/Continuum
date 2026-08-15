/* 
  CONTINUUM — Platform Admin Dashboard Component (6 Tabs)
*/

window.PlatformAdminComponent = {
  activeTab: 'health', // 'health' | 'verification' | 'control' | 'matching' | 'audit' | 'reports'

  setTab(tabKey) {
    this.activeTab = tabKey;
    window.App.render();
  },

  approveVerification(id) {
    window.ContinuumData.pendingCompanyVerifications = window.ContinuumData.pendingCompanyVerifications.filter(v => v.id !== id);
    window.ContinuumData.networkStats.memberCompanies += 1;
    window.App.showToast('Company passed 4-point audit and admitted to Continuum Network!', 'success');
    window.App.render();
  },

  rejectVerification(id) {
    window.ContinuumData.pendingCompanyVerifications = window.ContinuumData.pendingCompanyVerifications.filter(v => v.id !== id);
    window.App.showToast('Company registration rejected due to incomplete documentation.', 'warning');
    window.App.render();
  },

  render(state) {
    const admin = state.users.platformAdmin;
    const isCrisis = state.isCrisisMode;
    const pendingVerificationsCount = state.pendingCompanyVerifications.length;
    const activeTab = this.activeTab;

    const tabs = [
      { id: 'health', label: 'Network Health' },
      { id: 'verification', label: `Company Verification (${pendingVerificationsCount})` },
      { id: 'control', label: isCrisis ? '🚨 CRISIS CONTROL (ACTIVE)' : 'Crisis Control Center', priority: isCrisis },
      { id: 'matching', label: 'AI Matching Oversight' },
      { id: 'audit', label: 'Audit Log' },
      { id: 'reports', label: 'Platform Analytics' }
    ];

    return `
      <div class="container">
        <!-- Platform Controller Header -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
          <div>
            <h1 style="font-size: 1.8rem;">Continuum Global Command Operations</h1>
            <p style="color: var(--text-muted); font-size: 0.88rem;">Operator: <strong>${admin.name}</strong> (${admin.roleTitle})</p>
          </div>

          <div style="display: flex; align-items: center; gap: 12px;">
            <button class="btn btn-sm ${isCrisis ? 'btn-danger' : 'btn-outline'}" onclick="window.App.toggleCrisisMode()">
              ${isCrisis ? '🚨 OVERRIDE: REVERT TO PEACETIME' : '⚠️ TRIGGER NETWORK-WIDE CRISIS MODE'}
            </button>
          </div>
        </div>

        <!-- Navigation Tabs -->
        <div class="nav-tabs">
          ${tabs.map(t => `
            <button class="tab-btn ${activeTab === t.id ? 'active' : ''} ${t.priority ? 'crisis-priority' : ''}" onclick="window.PlatformAdminComponent.setTab('${t.id}')">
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
    const stats = state.networkStats;
    const verifications = state.pendingCompanyVerifications;
    const isCrisis = state.isCrisisMode;

    switch(tab) {
      case 'health':
        return `
          <div class="grid-metrics">
            <div class="metric-card">
              <div class="metric-label">Total Member Corporations</div>
              <div class="metric-value">${stats.memberCompanies}</div>
              <div class="metric-subtext positive">Global Energy Refiners & Importers</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Pooled Physical Capacity</div>
              <div class="metric-value">18.45M <span style="font-size: 0.9rem;">bbl</span></div>
              <div class="metric-subtext positive">Tankers, Storage & Pipelines</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Resilience Credits Circulating</div>
              <div class="metric-value" style="color: var(--accent-primary);">4.25M <span style="font-size: 0.9rem;">RC</span></div>
              <div class="metric-subtext">Liquidity Velocity: High</div>
            </div>

            <div class="metric-card">
              <div class="metric-label">Strait Closure Index</div>
              <div class="metric-value" style="color: ${isCrisis ? 'var(--status-danger)' : 'var(--status-calm)'};">
                ${isCrisis ? '94%' : '14%'}
              </div>
              <div class="metric-subtext">${isCrisis ? '🚨 Emergency State' : '🟢 Peacetime Monitoring'}</div>
            </div>
          </div>

          <div class="card">
            <h3 class="card-title" style="margin-bottom: 16px;">Live Strait Telemetry Stream</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
              <div style="background: var(--bg-surface-2); padding: 14px; border-radius: var(--radius-md);">
                <div style="font-size: 0.78rem; color: var(--text-subtle);">AIS VESSEL DENSITY</div>
                <div style="font-weight: 700; margin-top: 4px; color: #fff;">${stats.telemetrySignals.chokePointAIS}</div>
              </div>

              <div style="background: var(--bg-surface-2); padding: 14px; border-radius: var(--radius-md);">
                <div style="font-size: 0.78rem; color: var(--text-subtle);">WAR RISK INSURANCE</div>
                <div style="font-weight: 700; margin-top: 4px; color: #fff;">${isCrisis ? 'SPIKED ($0.85/DWT)' : stats.telemetrySignals.insurancePremium}</div>
              </div>

              <div style="background: var(--bg-surface-2); padding: 14px; border-radius: var(--radius-md);">
                <div style="font-size: 0.78rem; color: var(--text-subtle);">NAVAL DEFENSE ALERT</div>
                <div style="font-weight: 700; margin-top: 4px; color: #fff;">${isCrisis ? 'DEFCON 1 (CHOKEPOINT BLOCKED)' : stats.telemetrySignals.navalAlertLevel}</div>
              </div>

              <div style="background: var(--bg-surface-2); padding: 14px; border-radius: var(--radius-md);">
                <div style="font-size: 0.78rem; color: var(--text-subtle);">CRUDE FLOW RATE</div>
                <div style="font-weight: 700; margin-top: 4px; color: #fff;">${isCrisis ? 'HALTED (0 bbl/day)' : stats.telemetrySignals.crudeFlowRate}</div>
              </div>
            </div>
          </div>
        `;

      case 'verification':
        return `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 1.4rem;">Company Verification Queue</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem;">Perform 4-point verification check on new company applications to safeguard pool liquidity trust.</p>
          </div>

          ${verifications.length === 0 ? `
            <div class="card" style="text-align: center; padding: 40px;">
              <div style="font-size: 2.5rem; margin-bottom: 10px;">✅</div>
              <h3>All Companies Verified</h3>
              <p style="color: var(--text-muted); font-size: 0.88rem;">No pending company applications in queue.</p>
            </div>
          ` : `
            <div style="display: flex; flex-direction: column; gap: 16px;">
              ${verifications.map(ver => `
                <div class="card">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                    <div>
                      <h3 style="font-size: 1.2rem; margin-bottom: 4px;">${ver.companyName}</h3>
                      <div style="font-size: 0.85rem; color: var(--text-muted);">
                        Industry: <strong>${ver.industry}</strong> | Contact: <strong>${ver.contactPerson}</strong>
                      </div>
                    </div>
                    <span class="badge badge-warning">${ver.status}</span>
                  </div>

                  <p style="font-size: 0.85rem; color: var(--text-muted); background: var(--bg-surface-2); padding: 12px; border-radius: var(--radius-md); margin-bottom: 16px;">
                    <strong>Exposure Statement:</strong> ${ver.straitExposure}
                  </p>

                  <div style="font-size: 0.8rem; color: var(--text-subtle); margin-bottom: 16px;">
                    Uploaded Audit Documents: ${ver.auditDocuments.map(d => `<span style="text-decoration: underline; color: var(--accent-primary); margin-right: 8px;">📄 ${d}</span>`).join('')}
                  </div>

                  <div style="display: flex; justify-content: flex-end; gap: 12px;">
                    <button class="btn btn-sm btn-secondary" onclick="window.PlatformAdminComponent.rejectVerification('${ver.id}')">Reject Application</button>
                    <button class="btn btn-sm btn-primary" onclick="window.PlatformAdminComponent.approveVerification('${ver.id}')">Approve & Admit to Network</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        `;

      case 'control':
        return `
          <div class="card" style="border: 2px solid ${isCrisis ? 'var(--status-danger)' : 'var(--accent-primary)'};">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
              <div>
                <span class="badge ${isCrisis ? 'badge-crisis' : 'badge-calm'}">NETWORK CRISIS CONTROL CENTER</span>
                <h2 style="font-size: 1.5rem; margin-top: 6px;">Strait Closure Index Monitor & Manual Override</h2>
              </div>
              <div class="mono" style="font-size: 1.8rem; font-weight: 800; color: ${isCrisis ? 'var(--status-danger)' : 'var(--status-calm)'};">
                ${isCrisis ? 'INDEX: 94% (CRISIS ACTIVE)' : 'INDEX: 14% (NORMAL)'}
              </div>
            </div>

            <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 24px;">
              The platform continuously monitors AIS satellite telemetry, hull insurance risk rates, and Gulf naval communications. When the index crosses 70%, Crisis Mode triggers automatically across all 142 member dashboards.
            </p>

            <div style="background: var(--bg-surface-2); padding: 20px; border-radius: var(--radius-md); margin-bottom: 24px;">
              <h4 style="font-size: 1rem; margin-bottom: 12px;">Manual System Override Controls</h4>
              <div style="display: flex; align-items: center; gap: 16px;">
                <button class="btn btn-lg ${isCrisis ? 'btn-secondary' : 'btn-danger'}" onclick="window.App.toggleCrisisMode()">
                  ${isCrisis ? 'Revert Whole Network to Peacetime Mode' : '⚡ FORCE ACTIVATE NETWORK CRISIS MODE NOW'}
                </button>
                <div style="font-size: 0.8rem; color: var(--text-subtle);">
                  Requires Platform Admin authorization key. Immediately transforms all member dashboards.
                </div>
              </div>
            </div>
          </div>
        `;

      case 'matching':
        return `
          <div class="card">
            <h2 style="font-size: 1.4rem; margin-bottom: 8px;">Automated AI Matching Engine Oversight</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 20px;">
              Monitor real-time AI matching pairs matching disrupted company demand with verified spare capacity pool.
            </p>

            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Match ID</th>
                    <th>Demand Requestor</th>
                    <th>Matched Pool Supplier</th>
                    <th>Asset Type</th>
                    <th>AI Confidence</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="mono">MATCH-9901</td>
                    <td>Aramco Supply & Trading</td>
                    <td>Reliance Petroleum Trading</td>
                    <td>Fujairah Offshore Berth (350k bbl)</td>
                    <td class="mono" style="color: var(--accent-primary); font-weight: 700;">98.4%</td>
                    <td><span class="badge badge-warning">AWAITING ADMIN CONFIRMATION</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        `;

      case 'audit':
        return `
          <div class="card">
            <h2 style="font-size: 1.4rem; margin-bottom: 16px;">Immutable System Audit Log</h2>
            <div class="table-container">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Actor / Role</th>
                    <th>Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.auditLogs.map(log => `
                    <tr>
                      <td class="mono" style="font-size: 0.8rem;">${log.timestamp}</td>
                      <td>${log.actor}</td>
                      <td><strong>${log.action}</strong></td>
                      <td style="color: var(--text-muted);">${log.details}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;

      case 'reports':
        return `
          <div class="card">
            <h2 style="font-size: 1.4rem; margin-bottom: 8px;">Platform-Wide Resilience Analytics</h2>
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 20px;">Macro metrics of network capacity pooling and emergency readiness.</p>

            <div class="grid-metrics">
              <div class="metric-card">
                <div class="metric-label">Network Resilience Level</div>
                <div class="metric-value" style="color: var(--accent-primary);">96.8%</div>
                <div class="metric-subtext positive">+4.2% Growth this Quarter</div>
              </div>

              <div class="metric-card">
                <div class="metric-label">Total Value Safeguarded</div>
                <div class="metric-value">$184M</div>
                <div class="metric-subtext positive">Cumulative Crisis Value</div>
              </div>
            </div>
          </div>
        `;
    }
  }
};
