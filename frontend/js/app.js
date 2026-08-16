/* 
  CONTINUUM — Main Application State Manager & Controller
*/

window.App = {
  state: {
    currentRole: 'guest', // 'guest' | 'companyUser' | 'companyAdmin' | 'platformAdmin'
    currentUser: null,
    isCrisisMode: false,
    isLightMode: false,
    ...window.ContinuumData
  },

  init() {
    console.log('⚡ Initializing Continuum Energy Supply Resilience Network App...');
    const savedLightMode = localStorage.getItem('continuum.lightMode') === 'true';
    if (savedLightMode) {
      this.state.isLightMode = true;
      document.body.classList.add('light-mode');
    }
    this.render();
  },

  toggleTheme() {
    this.state.isLightMode = !this.state.isLightMode;
    if (this.state.isLightMode) {
      document.body.classList.add('light-mode');
      this.showToast('☀️ Light Mode Enabled', 'info');
    } else {
      document.body.classList.remove('light-mode');
      this.showToast('🌙 Dark Mode Enabled', 'info');
    }
    localStorage.setItem('continuum.lightMode', this.state.isLightMode);
    this.render();
  },

  switchRole(roleKey) {
    this.state.currentRole = roleKey;
    this.state.currentUser = window.ContinuumData.users[roleKey] || null;

    // Log action to audit log
    if (roleKey !== 'guest') {
      window.ContinuumData.auditLogs.unshift({
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        actor: this.state.currentUser.name,
        action: 'Switched Role Workspace',
        details: `Logged into ${roleKey} view.`
      });
    }

    this.render();
  },

  toggleCrisisMode() {
    this.state.isCrisisMode = !this.state.isCrisisMode;
    this.state.networkStats.straitClosureIndex = this.state.isCrisisMode ? 94 : 14;
    this.state.networkStats.straitStatus = this.state.isCrisisMode ? 'CRISIS' : 'CALM';

    // Apply or remove crisis-mode body class for CSS theme transition
    if (this.state.isCrisisMode) {
      document.body.classList.add('crisis-mode');
      this.showToast('🚨 CRISIS MODE ACTIVATED — Network Visually Shifted to Emergency State', 'danger');
    } else {
      document.body.classList.remove('crisis-mode');
      this.showToast('🟢 PEACETIME RESTORED — Network Operating Normally', 'success');
    }

    // Log action
    window.ContinuumData.auditLogs.unshift({
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      actor: this.state.currentUser ? this.state.currentUser.name : 'System Monitor',
      action: this.state.isCrisisMode ? 'TRIGGERED CRISIS MODE' : 'REVERTED TO PEACETIME',
      details: `Strait Closure Index adjusted to ${this.state.networkStats.straitClosureIndex}%.`
    });

    this.render();
  },

  logout() {
    this.state.currentRole = 'guest';
    this.state.currentUser = null;
    this.showToast('Logged out of Continuum.', 'info');
    this.render();
  },

  showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = type === 'danger' ? '🚨' : (type === 'success' ? '✅' : (type === 'warning' ? '⚠️' : 'ℹ️'));
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },

  openTelemetryModal() {
    this.showToast(`Strait Telemetry: ${this.state.networkStats.straitStatus} (Index ${this.state.networkStats.straitClosureIndex}%)`, 'info');
  },

  render() {
    const root = document.getElementById('app');
    if (!root) return;

    const role = this.state.currentRole;
    let mainViewHtml = '';

    if (role === 'guest') {
      mainViewHtml = window.LandingComponent.render(this.state);
    } else if (role === 'companyUser') {
      mainViewHtml = window.CompanyUserComponent.render(this.state);
    } else if (role === 'companyAdmin') {
      mainViewHtml = window.CompanyAdminComponent.render(this.state);
    } else if (role === 'platformAdmin') {
      mainViewHtml = window.PlatformAdminComponent.render(this.state);
    }

    root.innerHTML = `
      ${window.HeaderComponent.render(this.state)}
      <main class="main-content">
        ${mainViewHtml}
      </main>
      ${window.AuthModal.render(this.state)}
      <footer class="footer">
        <div class="container">
          <div>CONTINUUM ENERGY RESILIENCE NETWORK &copy; 2026 — MUTUAL CAPACITY BANKING SYSTEM</div>
          <div style="margin-top: 6px; font-size: 0.78rem; opacity: 0.7;">Designed for oil/gas refiners & importers transiting the Strait of Hormuz.</div>
        </div>
      </footer>
    `;
  }
};

// Start App when DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  window.App.init();
});
