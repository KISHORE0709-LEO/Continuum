/* 
  CONTINUUM — Authentication & Signup Modal Component
*/

window.AuthModal = {
  activeModal: null, // 'login' | 'signup' | 'verificationNotice' | null

  open(mode = 'login') {
    this.activeModal = mode;
    window.App.render();
  },

  close() {
    this.activeModal = null;
    window.App.render();
  },

  handleSignup(e) {
    e.preventDefault();
    const form = e.target;
    const companyName = form.companyName.value;

    window.App.showToast(`Registration submitted for ${companyName}. Account entered 4-point verification queue.`, 'info');
    this.activeModal = 'verificationNotice';
    window.App.render();
  },

  handleLoginRoleSelect(roleKey) {
    window.App.switchRole(roleKey);
    this.close();
    window.App.showToast(`Logged in as ${window.ContinuumData.users[roleKey].name} (${window.ContinuumData.users[roleKey].roleTitle})`, 'success');
  },

  render(state) {
    if (!this.activeModal) return '';

    if (this.activeModal === 'login') {
      return `
        <div class="modal-backdrop open">
          <div class="modal-card">
            <button class="modal-close" onclick="window.AuthModal.close()">&times;</button>
            <h2 style="font-size: 1.5rem; margin-bottom: 8px;">Log In to Continuum</h2>
            <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 24px;">
              Select your role to access your dedicated operational workspace:
            </p>

            <div style="display: flex; flex-direction: column; gap: 14px;">
              <button class="btn btn-secondary" style="justify-content: flex-start; padding: 16px; text-align: left;" onclick="window.AuthModal.handleLoginRoleSelect('companyUser')">
                <div style="font-size: 1.5rem; margin-right: 12px;">🏢</div>
                <div>
                  <div style="font-weight: 700; color: #fff;">Company User</div>
                  <div style="font-size: 0.78rem; color: var(--text-muted);">Browse capacity pool, request allocation, run route finder & crisis rehearsals.</div>
                </div>
              </button>

              <button class="btn btn-secondary" style="justify-content: flex-start; padding: 16px; text-align: left;" onclick="window.AuthModal.handleLoginRoleSelect('companyAdmin')">
                <div style="font-size: 1.5rem; margin-right: 12px;">👔</div>
                <div>
                  <div style="font-weight: 700; color: #fff;">Company Admin</div>
                  <div style="font-size: 0.78rem; color: var(--text-muted);">Approve team proposals, sign backup contracts & confirm emergency crisis matches.</div>
                </div>
              </button>

              <button class="btn btn-secondary" style="justify-content: flex-start; padding: 16px; text-align: left;" onclick="window.AuthModal.handleLoginRoleSelect('platformAdmin')">
                <div style="font-size: 1.5rem; margin-right: 12px;">🛡️</div>
                <div>
                  <div style="font-weight: 700; color: #fff;">Platform Admin</div>
                  <div style="font-size: 0.78rem; color: var(--text-muted);">Monitor Strait telemetry, verify new members, oversee AI matching engine.</div>
                </div>
              </button>
            </div>

            <div style="margin-top: 24px; text-align: center; font-size: 0.85rem; color: var(--text-muted);">
              New to Continuum? <a href="#" style="color: var(--accent-primary);" onclick="window.AuthModal.open('signup')">Create an account</a>
            </div>
          </div>
        </div>
      `;
    }

    if (this.activeModal === 'signup') {
      return `
        <div class="modal-backdrop open">
          <div class="modal-card" style="max-width: 620px;">
            <button class="modal-close" onclick="window.AuthModal.close()">&times;</button>
            <h2 style="font-size: 1.5rem; margin-bottom: 8px;">Apply for Network Membership</h2>
            <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 20px;">
              Join 142 energy corporations pooling mutual resilience capacity.
            </p>

            <form onsubmit="window.AuthModal.handleSignup(event)">
              <div class="form-group">
                <label class="form-label">Company Name</label>
                <input class="form-input" name="companyName" placeholder="e.g. Nippon Oil & Energy Corp" required />
              </div>

              <div class="form-group">
                <label class="form-label">Industry Type</label>
                <select class="form-select" name="industry" required>
                  <option value="refiner">Refiner & Crude Importer</option>
                  <option value="petrochemical">Petrochemical Manufacturer</option>
                  <option value="utility">Power Utility & Gas Operator</option>
                  <option value="shipping">Tanker Fleet Operator / Logistics Provider</option>
                  <option value="other">Other Energy Intensive Importer/Exporter</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Primary Logistics Contact</label>
                <input class="form-input" name="contact" placeholder="Full Name & Official Position" required />
              </div>

              <div class="form-group">
                <label class="form-label">Strait Exposure & Monthly Throughput</label>
                <textarea class="form-textarea" name="exposure" placeholder="Describe your current volume transit through the Strait of Hormuz (e.g. 2.5M barrels crude/month via Ras Tanura)..." required></textarea>
              </div>

              <div style="background: var(--accent-primary-light); border: 1px solid var(--border-glow); padding: 14px; border-radius: var(--radius-md); font-size: 0.82rem; color: var(--text-main); margin-bottom: 20px;">
                🔒 <strong>Why We Verify Every Member</strong><br/>
                To guarantee 100% liquidity and trust during real chokepoint crises, Continuum performs 4-point verification (Vessel ownership, Terminal storage audit, Credit rating, Legal sign-off).
              </div>

              <div style="display: flex; justify-content: flex-end; gap: 12px;">
                <button type="button" class="btn btn-secondary" onclick="window.AuthModal.close()">Cancel</button>
                <button type="submit" class="btn btn-primary">Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      `;
    }

    if (this.activeModal === 'verificationNotice') {
      return `
        <div class="modal-backdrop open">
          <div class="modal-card" style="text-align: center;">
            <div style="font-size: 3rem; margin-bottom: 12px;">🛡️</div>
            <h2 style="font-size: 1.5rem; margin-bottom: 12px;">Application Received — Verification Pending</h2>
            <p style="color: var(--text-muted); font-size: 0.9rem; line-height: 1.6; margin-bottom: 24px;">
              Your application has been assigned to the Continuum Verification Desk. Platform Admins conduct strict 4-point audits to maintain network integrity.
            </p>

            <div style="text-align: left; background: var(--bg-surface-2); border: var(--border-glass); padding: 16px; border-radius: var(--radius-md); font-size: 0.84rem; margin-bottom: 24px;">
              <div style="font-weight: 700; color: #fff; margin-bottom: 8px;">4-Point Verification Checklist:</div>
              <div style="color: var(--accent-primary); font-weight: 600;">✓ Step 1: Corporate Entity & Identity Check (Passed)</div>
              <div style="color: var(--text-muted);">⏳ Step 2: Storage & Tanker Audit Document Verification (In Progress)</div>
              <div style="color: var(--text-muted);">⏳ Step 3: Credit Rating & Resilience Credit Limit Setup</div>
              <div style="color: var(--text-muted);">⏳ Step 4: Executive Signing Authorization Confirmation</div>
            </div>

            <button class="btn btn-primary" style="width: 100%;" onclick="window.AuthModal.close(); window.App.switchRole('companyUser');">
              Continue to Demo Workspace as Approved Member
            </button>
          </div>
        </div>
      `;
    }

    return '';
  }
};
