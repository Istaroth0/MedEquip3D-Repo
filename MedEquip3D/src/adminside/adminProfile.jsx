import React, { useEffect, useState } from 'react';
import './adminCSS/adminProfile.css';

const STORAGE_KEY = 'medequip3d_admin_profile_v1';

const AdminProfile = ({
  userName = 'System Admin',
  userEmail = 'admin@medequip.com',
  userRole = 'admin',
  initials = 'SA',
  darkMode = false,
  onBackToHome,
}) => {
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore storage errors
    }
    return {
      fullName: userName,
      email: userEmail,
      department: 'MedEquip3D Administration',
      office: 'OLFU Nursing Simulation Lab · Admin Office',
      phone: '+63 912 345 6789',
      bio: 'Overseeing AR/3D lab readiness, instructor role verification, and evaluation flag moderation.',
      notifyFlags: true,
      notifyRoles: true,
      weeklyDigest: false,
      twoFactor: true,
    };
  });

  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || userName,
      email: prev.email || userEmail,
    }));
  }, [userName, userEmail]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage errors
    }
    setSavedNotice('Admin profile preferences saved locally.');
  };

  const computedInitials = (form.fullName || initials || 'SA')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`admp-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="admp-header">
        <div>
          <p className="admp-eyebrow">Admin Console · Account Settings</p>
          <h1 className="admp-title">Admin Profile</h1>
          <p className="admp-subtitle">
            Manage your administrator identity, alert preferences, and security controls.
          </p>
        </div>

        {onBackToHome && (
          <button
            type="button"
            className="admp-btn-ghost"
            onClick={onBackToHome}
          >
            Back to Dashboard
          </button>
        )}
      </header>

      {savedNotice && (
        <div className="admp-notice" role="status">
          <span>{savedNotice}</span>
          <button
            type="button"
            onClick={() => setSavedNotice('')}
            aria-label="Dismiss notice"
          >
            &times;
          </button>
        </div>
      )}

      <div className="admp-grid">
        {/* Identity Summary Card */}
        <aside className="admp-card admp-summary">
          <div className="admp-avatar">{computedInitials}</div>
          <h2>{form.fullName || userName}</h2>
          <p className="admp-muted">{form.email || userEmail}</p>
          <span className="admp-role-badge">{userRole.toUpperCase()}</span>

          <div className="admp-meta-list">
            <div>
              <span>Department</span>
              <strong>{form.department}</strong>
            </div>
            <div>
              <span>Office</span>
              <strong>{form.office}</strong>
            </div>
            <div>
              <span>Session Status</span>
              <strong className="admp-ok">Active · Verified</strong>
            </div>
          </div>

          <div className="admp-privileges">
            <h3>Admin Privileges</h3>
            <ul>
              <li>Approve / revoke Instructor role requests</li>
              <li>Resolve or reopen flagged OSCE evaluations</li>
              <li>Review student &amp; instructor feedback inbox</li>
              <li>Monitor ARCore / 3D lab station status</li>
            </ul>
          </div>
        </aside>

        {/* Editable Form */}
        <form className="admp-card admp-form" onSubmit={handleSave}>
          <section className="admp-section">
            <h3>Account Information</h3>
            <div className="admp-field-grid">
              <label>
                Full Name
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  required
                />
              </label>

              <label>
                Admin Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  required
                />
              </label>

              <label>
                Department
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                />
              </label>

              <label>
                Contact Number
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </label>
            </div>

            <label className="admp-full">
              Office / Location
              <input
                type="text"
                value={form.office}
                onChange={(e) => handleChange('office', e.target.value)}
              />
            </label>

            <label className="admp-full">
              Bio / Responsibilities
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
              />
            </label>
          </section>

          <section className="admp-section">
            <h3>Notifications &amp; Security</h3>
            <div className="admp-toggle-list">
              <label className="admp-toggle-row">
                <div>
                  <strong>Flagged Evaluation Alerts</strong>
                  <span>Notify immediately when an OSCE log is escalated.</span>
                </div>
                <input
                  type="checkbox"
                  checked={form.notifyFlags}
                  onChange={(e) => handleChange('notifyFlags', e.target.checked)}
                />
              </label>

              <label className="admp-toggle-row">
                <div>
                  <strong>Role Request Alerts</strong>
                  <span>Show badge updates for pending instructor accounts.</span>
                </div>
                <input
                  type="checkbox"
                  checked={form.notifyRoles}
                  onChange={(e) => handleChange('notifyRoles', e.target.checked)}
                />
              </label>

              <label className="admp-toggle-row">
                <div>
                  <strong>Weekly Digest Summary</strong>
                  <span>Receive a weekly overview of cohort feedback and audits.</span>
                </div>
                <input
                  type="checkbox"
                  checked={form.weeklyDigest}
                  onChange={(e) => handleChange('weeklyDigest', e.target.checked)}
                />
              </label>

              <label className="admp-toggle-row">
                <div>
                  <strong>Two-Factor Authentication (2FA)</strong>
                  <span>Recommended for all MedEquip3D administrator accounts.</span>
                </div>
                <input
                  type="checkbox"
                  checked={form.twoFactor}
                  onChange={(e) => handleChange('twoFactor', e.target.checked)}
                />
              </label>
            </div>
          </section>

          <div className="admp-form-actions">
            <button type="submit" className="admp-btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProfile;