import React, { useState } from 'react';
import './instructorsCSS/Profile.css';

const Profile = ({
  userName = 'Dr. Maria Santos, RN',
  userEmail = 'maria.santos@medequip3d.edu',
  initials = 'MS',
  darkMode = false,
  onBackToHome,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const [instructorForm, setInstructorForm] = useState({
    fullName: userName,
    email: userEmail,
    role: 'Clinical Simulation Instructor',
    department: 'Nursing & Allied Health Simulation Lab',
    specialty: 'Level 4 Medical Equipment Evaluation (3D & AR)',
  });

  const moduleEvaluations = [
    {
      name: 'Mechanical Ventilator',
      status: 'Evaluations Active',
      progress: 88,
      lastSession: 'Today · 24 trainees assessed',
    },
    {
      name: 'Volumetric Infusion Pump',
      status: 'In Review',
      progress: 76,
      lastSession: '25 mins ago · 19 trainees assessed',
    },
    {
      name: 'AED & Manual Defibrillator',
      status: 'Active',
      progress: 82,
      lastSession: '2 hours ago · 21 trainees assessed',
    },
    {
      name: '12-Lead ECG Machine',
      status: 'Active',
      progress: 74,
      lastSession: 'Yesterday · 18 trainees assessed',
    },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInstructorForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsEditing(false);
    setSavedNotice('Instructor profile updated.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className={`profile-page ${darkMode ? 'dark' : 'light'}`}>
      {/* Top Header */}
      <header className="profile-header">
        <div>
          <p className="profile-eyebrow">Instructor Account &amp; Lab Supervision</p>
          <h1 className="profile-page-title">Instructor Profile</h1>
          <p className="profile-page-subtitle">
            Manage your faculty details and monitor trainee evaluation progress across MedEquip3D modules.
          </p>
        </div>

        <div className="profile-header-actions">
          {onBackToHome && (
            <button
              type="button"
              className="prof-btn-secondary"
              onClick={onBackToHome}
            >
              &larr; Back to Home
            </button>
          )}
          <button
            type="button"
            className="prof-btn-primary"
            onClick={() => {
              setSavedNotice('');
              setIsEditing((prev) => !prev);
            }}
          >
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>
      </header>

      {savedNotice && (
        <div className="profile-toast" role="status">
          {savedNotice}
        </div>
      )}

      {/* Main Layout */}
      <div className="profile-grid">
        {/* Left Identity Card */}
        <section className="prof-card identity-card" aria-label="Instructor identity">
          <div className="identity-top">
            <div className="prof-large-avatar">{initials}</div>
            <div>
              <h2 className="identity-name">{instructorForm.fullName}</h2>
              <p className="identity-email">{instructorForm.email}</p>
              <span className="identity-badge">MedEquip3D Instructor</span>
            </div>
          </div>

          <div className="identity-meta">
            <div className="meta-row">
              <span>Role</span>
              <strong>{instructorForm.role}</strong>
            </div>
            <div className="meta-row">
              <span>Department</span>
              <strong>{instructorForm.department}</strong>
            </div>
            <div className="meta-row">
              <span>Evaluation Focus</span>
              <strong>{instructorForm.specialty}</strong>
            </div>
          </div>
        </section>

        {/* Right Details / Edit Form */}
        <section className="prof-card details-card" aria-label="Instructor details">
          <h2 className="prof-section-title">Instructor Information</h2>
          <p className="prof-section-desc">
            Update your faculty profile information shown on simulation reports and evaluations.
          </p>

          {isEditing ? (
            <form onSubmit={handleSave} className="prof-form">
              <div className="prof-form-row">
                <div className="prof-field">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={instructorForm.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="prof-field">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={instructorForm.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="prof-form-row">
                <div className="prof-field">
                  <label htmlFor="role">Role / Title</label>
                  <input
                    id="role"
                    name="role"
                    type="text"
                    value={instructorForm.role}
                    onChange={handleChange}
                  />
                </div>
                <div className="prof-field">
                  <label htmlFor="department">Department / Lab</label>
                  <input
                    id="department"
                    name="department"
                    type="text"
                    value={instructorForm.department}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="prof-field">
                <label htmlFor="specialty">Evaluation Focus</label>
                <input
                  id="specialty"
                  name="specialty"
                  type="text"
                  value={instructorForm.specialty}
                  onChange={handleChange}
                />
              </div>

              <div className="prof-form-actions">
                <button type="submit" className="prof-btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="info-summary-grid">
              <div className="info-box">
                <span>Full Name</span>
                <strong>{instructorForm.fullName}</strong>
              </div>
              <div className="info-box">
                <span>Email Address</span>
                <strong>{instructorForm.email}</strong>
              </div>
              <div className="info-box">
                <span>Role / Title</span>
                <strong>{instructorForm.role}</strong>
              </div>
              <div className="info-box">
                <span>Department / Lab</span>
                <strong>{instructorForm.department}</strong>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Equipment Module Evaluation Overview */}
      <section className="prof-card progress-section" aria-label="Module evaluation progress">
        <div className="progress-header">
          <div>
            <h2 className="prof-section-title">Cohort Module Evaluation Progress</h2>
            <p className="prof-section-desc">
              Review trainee evaluation completion across MedEquip3D equipment modules
            </p>
          </div>
        </div>

        <div className="module-progress-list">
          {moduleEvaluations.map((mod) => (
            <div key={mod.name} className="module-progress-item">
              <div className="module-progress-top">
                <div>
                  <h3>{mod.name}</h3>
                  <span>{mod.lastSession}</span>
                </div>
                <span className="module-percent">{mod.progress}%</span>
              </div>
              <div className="module-bar-track">
                <div
                  className="module-bar-fill"
                  style={{ width: `${mod.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Profile;