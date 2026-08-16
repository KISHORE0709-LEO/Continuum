/* 
  CONTINUUM — Header & Top Navigation Component
  (Clean Floating Capsule Navbar Architecture matching Landing Header)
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

    // Determine nav capsule items based on current role
    let navItems = [];
    if (currentRole === 'guest') {
      navItems = [
        { label: 'How it works', target: '#how' },
        { label: 'The network', target: '#network' },
        { label: 'Why it\'s different', target: '#different' }
      ];
    } else if (currentRole === 'companyUser') {
      const comp = window.CompanyUserComponent;
      const activeTab = comp ? comp.activeTab : 'overview';
      navItems = [
        { id: 'overview', label: 'Overview', onClick: "window.CompanyUserComponent.setTab('overview')" },
        { id: 'pool', label: 'Capacity Pool', onClick: "window.CompanyUserComponent.setTab('pool')" },
        { id: 'request', label: 'Request Capacity', onClick: "window.CompanyUserComponent.setTab('request')" },
        { id: 'route', label: 'Route Finder', onClick: "window.CompanyUserComponent.setTab('route')" },
        { id: 'group', label: 'Group Booking', onClick: "window.CompanyUserComponent.setTab('group')" },
        { id: 'backup', label: 'Backup Deals', onClick: "window.CompanyUserComponent.setTab('backup')" },
        { id: 'rehearsal', label: 'Rehearsal', onClick: "window.CompanyUserComponent.setTab('rehearsal')" },
        { id: 'notifications', label: 'Notifications', onClick: "window.CompanyUserComponent.setTab('notifications')" }
      ].map(item => ({ ...item, active: item.id === activeTab }));
    } else if (currentRole === 'companyAdmin') {
      const comp = window.CompanyAdminComponent;
      const activeTab = comp ? comp.activeTab : 'overview';
      navItems = [
        { id: 'overview', label: 'Overview', onClick: "window.CompanyAdminComponent.setTab('overview')" },
        { id: 'approvals', label: 'Approvals', onClick: "window.CompanyAdminComponent.setTab('approvals')" },
        { id: 'team', label: 'Team', onClick: "window.CompanyAdminComponent.setTab('team')" },
        { id: 'capacity', label: 'Company Capacity', onClick: "window.CompanyAdminComponent.setTab('capacity')" },
        { id: 'reports', label: 'Reports', onClick: "window.CompanyAdminComponent.setTab('reports')" },
        { id: 'settings', label: 'Settings', onClick: "window.CompanyAdminComponent.setTab('settings')" }
      ].map(item => ({ ...item, active: item.id === activeTab }));
    } else if (currentRole === 'platformAdmin') {
      const comp = window.PlatformAdminComponent;
      const activeTab = comp ? comp.activeTab : 'overview';
      navItems = [
        { id: 'overview', label: 'Network Control', onClick: "window.PlatformAdminComponent.setTab('overview')" },
        { id: 'membership', label: 'Membership', onClick: "window.PlatformAdminComponent.setTab('membership')" },
        { id: 'matching', label: 'Matching Engine', onClick: "window.PlatformAdminComponent.setTab('matching')" },
        { id: 'status', label: 'Network Status', onClick: "window.PlatformAdminComponent.setTab('status')" },
        { id: 'logs', label: 'Audit Log', onClick: "window.PlatformAdminComponent.setTab('logs')" }
      ].map(item => ({ ...item, active: item.id === activeTab }));
    }

    return `
      <header class="top-header-wrapper">
        <div class="header-inner">
          <!-- Left Side: Logo & Company/Role Tag (Outside Capsule) -->
          <div class="header-left">
            <a class="brand-logo" onclick="window.App.navigateToRole('${currentRole}')">
              <div class="brand-icon">C</div>
              <div class="brand-title">CONTINUUM <span>RESILIENCE</span></div>
            </a>
            ${currentUser ? `
              <div class="header-company-tag">
                <span class="comp-name">${currentUser.companyName || 'Delta Refining Co.'}</span>
                <span class="tag-dot">•</span>
                <span class="role-lbl">${currentUser.roleTitle || 'Operator'}</span>
              </div>
            ` : ''}
          </div>

          <!-- Center Capsule: ONLY Navigation Items -->
          <nav class="nav-capsule">
            ${navItems.map(item => {
              if (item.target) {
                return `<a href="${item.target}" class="capsule-nav-item">${item.label}</a>`;
              }
              return `<button class="capsule-nav-item ${item.active ? 'active' : ''}" onclick="${item.onClick}">${item.label}</button>`;
            }).join('')}
          </nav>

          <!-- Right Side: Status, Demo Switcher, Crisis Toggle & Profile (Outside Capsule) -->
          <div class="header-right">
            <!-- Telemetry Badge -->
            <div class="badge ${straitBadgeClass}" style="cursor: pointer;" onclick="window.App.openTelemetryModal()">
              <span class="status-dot ${isCrisis ? 'crisis' : 'calm'}"></span>
              ${straitBadgeText}
            </div>

            <!-- Role Selector -->
            <select class="role-select" onchange="window.App.switchRole(this.value)">
              <option value="guest" ${currentRole === 'guest' ? 'selected' : ''}>Public Landing</option>
              <option value="companyUser" ${currentRole === 'companyUser' ? 'selected' : ''}>🏢 Company User</option>
              <option value="companyAdmin" ${currentRole === 'companyAdmin' ? 'selected' : ''}>👔 Company Admin</option>
              <option value="platformAdmin" ${currentRole === 'platformAdmin' ? 'selected' : ''}>🛡️ Platform Admin</option>
            </select>

            <!-- Crisis Toggle -->
            <button class="crisis-toggle-btn ${isCrisis ? 'active' : 'peacetime'}" onclick="window.App.toggleCrisisMode()">
              ${isCrisis ? '🔴 CRISIS MODE' : '⚡ SIMULATE CRISIS'}
            </button>

            <!-- Light/Dark Mode Toggle -->
            <button class="btn btn-sm btn-secondary theme-toggle-btn" style="border-radius: 9999px; padding: 6px 12px; font-weight: 600;" onclick="window.App.toggleTheme()" title="Toggle Light/Dark Mode">
              ${state.isLightMode ? '🌙 Dark' : '☀️ Light'}
            </button>

            ${currentUser ? `
              <div class="user-profile-snippet">
                <div class="user-avatar">${currentUser.avatar || 'MH'}</div>
                <button class="btn btn-sm btn-secondary" style="margin-left: 4px;" onclick="window.App.logout()" title="Log Out">
                  Log Out
                </button>
              </div>
            ` : `
              <button class="btn btn-sm btn-primary" onclick="window.AuthModal.open('signup')">Join Network</button>
            `}
          </div>
        </div>
      </header>
    `;
  }
};
