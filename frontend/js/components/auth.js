/* 
  CONTINUUM — Authentication & Signup Modal Component
  (Clean White Light Mode Role-Selection Experience: Choose Role → Auth Form → Role Dashboard)
*/

window.AuthModal = {
  activeModal: null, // 'login' | 'signup' | 'verificationNotice' | null
  selectedRole: null, // 'companyUser' | 'companyAdmin' | 'platformAdmin' | null
  showPassword: false,

  open(mode = 'login', role = null) {
    this.activeModal = mode;
    this.selectedRole = role;
    this.showPassword = false;
    window.App.render();
  },

  close() {
    this.activeModal = null;
    this.selectedRole = null;
    this.showPassword = false;
    window.App.render();
  },

  selectRole(roleKey) {
    this.selectedRole = roleKey;
    window.App.render();
  },

  backToRoleSelection() {
    this.selectedRole = null;
    window.App.render();
  },

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
    window.App.render();
  },

  handleAuthSubmit(e) {
    e.preventDefault();
    const roleKey = this.selectedRole || 'companyUser';
    window.App.switchRole(roleKey);
    this.close();
    const user = window.ContinuumData.users[roleKey];
    window.App.showToast(`Authenticated as ${user.name} (${user.roleTitle})`, 'success');
  },

  handleForgotPassword() {
    window.App.showToast('Password reset link sent to your work email address.', 'info');
  },

  render(state) {
    if (!this.activeModal) return '';

    const roleInfo = {
      companyUser: {
        title: 'Company User',
        icon: '🏢',
        desc: '“Browse the pool, list spare capacity, request what you need, rehearse a closure.”',
        defaultEmail: 'mariam@deltarefining.com'
      },
      companyAdmin: {
        title: 'Company Admin',
        icon: '👔',
        desc: '“Approve your team\'s commitments and confirm activation on the company\'s behalf.”',
        defaultEmail: 'tariq@deltarefining.com'
      },
      platformAdmin: {
        title: 'Platform Admin',
        icon: '🛡️',
        desc: '“Verify companies, watch the closure index, and oversee network-wide matching.”',
        defaultEmail: 'ops@continuum.net'
      }
    };

    if (this.activeModal === 'login' || this.activeModal === 'signup') {
      const isSignup = this.activeModal === 'signup';
      const cardMaxWidth = !this.selectedRole ? '860px' : '500px';

      return `
        <div class="modal-backdrop open" style="background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(8px);">
          <div class="modal-card" style="max-width: ${cardMaxWidth}; width: 94%; background: #ffffff; color: #0f172a; border: 1px solid #e2e8f0; border-radius: 20px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); transition: all 0.3s ease;">
            <button class="modal-close" style="color: #64748b;" onclick="window.AuthModal.close()">&times;</button>
            
            ${!this.selectedRole ? `
              <!-- STEP 1: INITIAL ROLE SELECTION 3-COLUMN EQUAL-SIZED BOXES (LIGHT MODE) -->
              <h2 style="font-size: 2rem; margin-bottom: 6px; font-weight: 800; color: #0f172a; text-align: center;">
                Join Continuum
              </h2>
              <p style="color: #475569; font-size: 0.95rem; margin-bottom: 28px; text-align: center; font-weight: 500;">
                Select your role to access your dedicated operational workspace.
              </p>

              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 18px;">
                <button class="btn btn-secondary" style="display: flex; flex-direction: column; justify-content: space-between; padding: 24px; text-align: left; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; transition: all 0.3s ease; height: 100%; cursor: pointer; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);" onclick="window.AuthModal.selectRole('companyUser')">
                  <div>
                    <div style="font-size: 1.8rem; margin-bottom: 16px; background: #ccfbf1; border: 1px solid #99f6e4; border-radius: 12px; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; color: #0d9488;">🏢</div>
                    <div style="font-weight: 800; font-size: 1.15rem; color: #0f172a; margin-bottom: 8px;">Company User</div>
                    <div style="font-size: 0.84rem; color: #475569; line-height: 1.5;">“Browse the pool, list spare capacity, request what you need, rehearse a closure.”</div>
                  </div>
                  <div style="margin-top: 20px; font-size: 0.84rem; font-weight: 700; color: #0d9488; display: flex; align-items: center; gap: 4px; border-top: 1px solid #f1f5f9; padding-top: 14px;">
                    Select Role →
                  </div>
                </button>

                <button class="btn btn-secondary" style="display: flex; flex-direction: column; justify-content: space-between; padding: 24px; text-align: left; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; transition: all 0.3s ease; height: 100%; cursor: pointer; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);" onclick="window.AuthModal.selectRole('companyAdmin')">
                  <div>
                    <div style="font-size: 1.8rem; margin-bottom: 16px; background: #ccfbf1; border: 1px solid #99f6e4; border-radius: 12px; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; color: #0d9488;">👔</div>
                    <div style="font-weight: 800; font-size: 1.15rem; color: #0f172a; margin-bottom: 8px;">Company Admin</div>
                    <div style="font-size: 0.84rem; color: #475569; line-height: 1.5;">“Approve your team's commitments and confirm activation on the company's behalf.”</div>
                  </div>
                  <div style="margin-top: 20px; font-size: 0.84rem; font-weight: 700; color: #0d9488; display: flex; align-items: center; gap: 4px; border-top: 1px solid #f1f5f9; padding-top: 14px;">
                    Select Role →
                  </div>
                </button>

                <button class="btn btn-secondary" style="display: flex; flex-direction: column; justify-content: space-between; padding: 24px; text-align: left; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; transition: all 0.3s ease; height: 100%; cursor: pointer; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);" onclick="window.AuthModal.selectRole('platformAdmin')">
                  <div>
                    <div style="font-size: 1.8rem; margin-bottom: 16px; background: #ccfbf1; border: 1px solid #99f6e4; border-radius: 12px; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; color: #0d9488;">🛡️</div>
                    <div style="font-weight: 800; font-size: 1.15rem; color: #0f172a; margin-bottom: 8px;">Platform Admin</div>
                    <div style="font-size: 0.84rem; color: #475569; line-height: 1.5;">“Verify companies, watch the closure index, and oversee network-wide matching.”</div>
                  </div>
                  <div style="margin-top: 20px; font-size: 0.84rem; font-weight: 700; color: #0d9488; display: flex; align-items: center; gap: 4px; border-top: 1px solid #f1f5f9; padding-top: 14px;">
                    Select Role →
                  </div>
                </button>
              </div>

              <div style="margin-top: 24px; text-align: center; font-size: 0.84rem; color: #64748b; font-weight: 500;">
                Click any role box above to proceed to authentication.
              </div>
            ` : `
              <!-- STEP 2: ROLE-SPECIFIC AUTH FORM (LIGHT MODE) -->
              <button style="background: none; border: none; color: #0d9488; font-size: 0.84rem; font-weight: 600; cursor: pointer; margin-bottom: 16px; display: flex; align-items: center; gap: 4px;" onclick="window.AuthModal.backToRoleSelection()">
                ← Back to role selection
              </button>

              <div style="display: flex; align-items: center; justify-content: space-between; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px 16px; border-radius: 12px; margin-bottom: 20px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span style="font-size: 1.3rem;">${roleInfo[this.selectedRole].icon}</span>
                  <div>
                    <div style="font-size: 0.72rem; color: #166534; font-weight: 700; text-transform: uppercase;">Selected Role</div>
                    <div style="font-size: 0.95rem; font-weight: 700; color: #0f172a;">${roleInfo[this.selectedRole].title}</div>
                  </div>
                </div>
                <button style="background: none; border: none; color: #64748b; font-size: 0.78rem; cursor: pointer; text-decoration: underline;" onclick="window.AuthModal.backToRoleSelection()">Change</button>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; border-bottom: 1px solid #e2e8f0; padding-bottom: 14px;">
                <h3 style="font-size: 1.25rem; font-weight: 800; color: #0f172a; margin: 0;">
                  ${isSignup ? `Create ${roleInfo[this.selectedRole].title} Account` : `Login as ${roleInfo[this.selectedRole].title}`}
                </h3>
                <div style="display: flex; gap: 4px; background: #f1f5f9; padding: 4px; border-radius: 8px;">
                  <button style="border: none; padding: 4px 12px; font-size: 0.78rem; font-weight: 700; border-radius: 6px; cursor: pointer; ${!isSignup ? 'background: #0d9488; color: #ffffff;' : 'background: transparent; color: #64748b;'}" onclick="window.AuthModal.activeModal='login'; window.App.render();">Log In</button>
                  <button style="border: none; padding: 4px 12px; font-size: 0.78rem; font-weight: 700; border-radius: 6px; cursor: pointer; ${isSignup ? 'background: #0d9488; color: #ffffff;' : 'background: transparent; color: #64748b;'}" onclick="window.AuthModal.activeModal='signup'; window.App.render();">Sign Up</button>
                </div>
              </div>

              <form onsubmit="window.AuthModal.handleAuthSubmit(event)">
                ${isSignup ? `
                  <div class="form-group" style="margin-bottom: 14px;">
                    <label class="form-label" style="color: #334155;">Full Name</label>
                    <input class="form-input" style="background: #f8fafc; border-color: #cbd5e1; color: #0f172a;" name="fullName" placeholder="e.g. Mariam Haddad" required value="${window.ContinuumData.users[this.selectedRole]?.name || ''}" />
                  </div>
                  <div class="form-group" style="margin-bottom: 14px;">
                    <label class="form-label" style="color: #334155;">Company Name</label>
                    <input class="form-input" style="background: #f8fafc; border-color: #cbd5e1; color: #0f172a;" name="companyName" placeholder="e.g. Delta Refining Co." required value="${window.ContinuumData.users[this.selectedRole]?.companyName || ''}" />
                  </div>
                ` : ''}

                <div class="form-group" style="margin-bottom: 14px;">
                  <label class="form-label" style="color: #334155;">Work Email</label>
                  <input class="form-input" style="background: #f8fafc; border-color: #cbd5e1; color: #0f172a;" type="email" name="email" placeholder="e.g. mariam@deltarefining.com" required value="${roleInfo[this.selectedRole].defaultEmail}" />
                </div>

                <div class="form-group" style="margin-bottom: 14px;">
                  <label class="form-label" style="color: #334155;">Password</label>
                  <div style="position: relative;">
                    <input class="form-input" style="background: #f8fafc; border-color: #cbd5e1; color: #0f172a; padding-right: 40px;" type="${this.showPassword ? 'text' : 'password'}" name="password" required value="demo-password-123" />
                    <button type="button" style="position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #64748b; cursor: pointer;" onclick="window.AuthModal.togglePasswordVisibility()">
                      ${this.showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                ${!isSignup ? `
                  <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; font-size: 0.84rem;">
                    <label style="display: flex; align-items: center; gap: 6px; color: #475569; cursor: pointer;">
                      <input type="checkbox" checked /> Remember me for 30 days
                    </label>
                    <a href="#" style="color: #0d9488; font-weight: 600;" onclick="window.AuthModal.handleForgotPassword()">Forgot password?</a>
                  </div>
                ` : ''}

                <button type="submit" class="btn btn-primary" style="width: 100%; padding: 14px; font-weight: 800; border-radius: 9999px; background: #0d9488; color: #ffffff; margin-top: 10px; box-shadow: 0 10px 15px -3px rgba(13, 148, 136, 0.3);">
                  ${isSignup ? `Create ${roleInfo[this.selectedRole].title} Account →` : `Log In as ${roleInfo[this.selectedRole].title} →`}
                </button>
              </form>
            `}
          </div>
        </div>
      `;
    }

    return '';
  }
};
