/* 
  CONTINUUM — Header & Top Navigation Component
*/

window.HeaderComponent = {
  render(state) {
    const isCrisis = state.isCrisisMode;
    const currentUser = state.currentUser;
    const currentRole = state.currentRole;
    const closureIndex = state.networkStats.straitClosureIndex;

    const straitBadgeText = isCrisis 
      ? `🚨 CRISIS ACTIVE — INDEX ${closureIndex}%` 
      : (closureIndex > 40 ? `⚠️ MONITORING — INDEX ${closureIndex}%` : `🟢 PEACETIME — INDEX ${closureIndex}%`);
    
    const straitBadgeClass = isCrisis ? 'badge-crisis' : (closureIndex > 40 ? 'badge-warning' : 'badge-calm');

    return `
      <nav class="navbar">
        <a class="brand-logo" onclick="window.App.navigateToRole('${currentRole}')">
          <div class="brand-icon">C</div>
          <div class="brand-title">CONTINUUM <span>RESILIENCE</span></div>
        </a>

        <!-- Strait Telemetry Live Indicator -->
        <div class="badge ${straitBadgeClass}" style="cursor: pointer;" onclick="window.App.openTelemetryModal()">
          <span class="status-dot ${isCrisis ? 'crisis' : 'calm'}"></span>
          ${straitBadgeText}
        </div>

        <div class="nav-controls">
          <!-- Role & Crisis Demo Control Bar -->
          <div class="demo-control-bar">
            <span style="font-size: 0.75rem; color: var(--text-subtle); padding-left: 8px; font-weight: 700;">DEMO ROLE:</span>
            <select class="role-select" onchange="window.App.switchRole(this.value)">
              <option value="guest" ${currentRole === 'guest' ? 'selected' : ''}>Public Visitor (Landing)</option>
              <option value="companyUser" ${currentRole === 'companyUser' ? 'selected' : ''}>🏢 Company User (Elena Rostova)</option>
              <option value="companyAdmin" ${currentRole === 'companyAdmin' ? 'selected' : ''}>👔 Company Admin (Tariq Al-Mansoor)</option>
              <option value="platformAdmin" ${currentRole === 'platformAdmin' ? 'selected' : ''}>🛡️ Platform Admin (Marcus Vance)</option>
            </select>

            <button class="crisis-toggle-btn ${isCrisis ? 'active' : 'peacetime'}" onclick="window.App.toggleCrisisMode()">
              ${isCrisis ? '🔴 CRISIS MODE ACTIVE' : '⚡ SIMULATE CRISIS MODE'}
            </button>
          </div>

          ${currentUser ? `
            <div class="user-profile-snippet">
              <div class="user-avatar">${currentUser.avatar}</div>
              <div>
                <div style="font-weight: 700; line-height: 1.1;">${currentUser.name}</div>
                <div style="font-size: 0.72rem; color: var(--text-muted);">${currentUser.companyName}</div>
              </div>
              <button class="btn btn-sm btn-secondary" style="margin-left: 6px;" onclick="window.App.logout()">Log Out</button>
            </div>
          ` : `
            <button class="btn btn-sm btn-secondary" onclick="window.AuthModal.open('login')">Log In</button>
            <button class="btn btn-sm btn-primary" onclick="window.AuthModal.open('signup')">Join Network</button>
          `}
        </div>
      </nav>
    `;
  }
};
