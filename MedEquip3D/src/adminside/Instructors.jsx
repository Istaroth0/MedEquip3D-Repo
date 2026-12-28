import React, { useEffect, useMemo, useState } from 'react';
import './adminCSS/Instructors.css';

const STORAGE_KEY = 'medequip3d_temp_instructors_v1';

const INITIAL_INSTRUCTORS = [
  {
    id: 'INS-01',
    name: 'Dr. Maria Santos, RN',
    initials: 'MS',
    email: 'maria.santos@medequip3d.edu',
    department: 'Respiratory & Critical Care',
    roleTitle: 'Lead Clinical Instructor',
    status: 'Active',
    sections: ['BSN 4A · Respiratory Lab', 'BSN 4B · Ventilator OSCE'],
    equipment: ['Mechanical Ventilator'],
    traineesAssigned: 38,
    pendingSignoffs: 3,
    lastActive: '12m ago',
    bio: 'Coordinates airway management drills, PEEP troubleshooting scenarios, and Level 4 OSCE rubrics.',
  },
  {
    id: 'INS-02',
    name: 'Prof. Ramon Dela Cruz, RN',
    initials: 'RC',
    email: 'ramon.delacruz@medequip3d.edu',
    department: 'Medication Safety',
    roleTitle: 'Simulation Faculty',
    status: 'Active',
    sections: ['BSN 4A · Medication Safety'],
    equipment: ['Volumetric Infusion Pump'],
    traineesAssigned: 42,
    pendingSignoffs: 5,
    lastActive: '1h ago',
    bio: 'Supervises infusion math verification, smart-pump drug library checks, and flagged bolus logs.',
  },
  {
    id: 'INS-03',
    name: 'Clarissa Navarro, RN, MAN',
    initials: 'CN',
    email: 'clarissa.navarro@medequip3d.edu',
    department: 'Emergency & Resuscitation',
    roleTitle: 'Clinical Coordinator',
    status: 'On Leave',
    sections: ['BSN 4B · Resuscitation'],
    equipment: ['AED & Defibrillator'],
    traineesAssigned: 34,
    pendingSignoffs: 0,
    lastActive: '3d ago',
    bio: 'Leads defibrillation rhythm pauses and code-team AR walkthroughs; backup coverage assigned.',
  },
  {
    id: 'INS-04',
    name: 'Jonas Lim, RN',
    initials: 'JL',
    email: 'jonas.lim@medequip3d.edu',
    department: 'Diagnostics & Telemetry',
    roleTitle: 'Lab Instructor',
    status: 'Active',
    sections: ['BSN 4B · Diagnostics'],
    equipment: ['12-Lead ECG Machine'],
    traineesAssigned: 36,
    pendingSignoffs: 2,
    lastActive: 'Just now',
    bio: 'Reviews V1–V6 lead placement accuracy, signal artifact checks, and trainee calibration logs.',
  },
];

function loadInstructors() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_INSTRUCTORS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_INSTRUCTORS;
  } catch {
    return INITIAL_INSTRUCTORS;
  }
}

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'IN';
}

const Instructors = ({
  darkMode = false,
  onBackToHome,
}) => {
  const [instructors, setInstructors] = useState(() => loadInstructors());
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(() => loadInstructors()[0]?.id || null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    department: 'Respiratory & Critical Care',
    roleTitle: 'Clinical Instructor',
    section: 'BSN 4A · Simulation Lab',
    equipment: 'Mechanical Ventilator',
    bio: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(instructors));
    } catch {
      // Ignore storage quota errors
    }
  }, [instructors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return instructors.filter((inst) => {
      const matchesStatus =
        statusFilter === 'All' || inst.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.email.toLowerCase().includes(q) ||
        inst.department.toLowerCase().includes(q) ||
        inst.equipment.some((eq) => eq.toLowerCase().includes(q))
      );
    });
  }, [instructors, query, statusFilter]);

  const selectedInstructor = useMemo(
    () =>
      instructors.find((inst) => inst.id === selectedId) ||
      filtered[0] ||
      null,
    [instructors, filtered, selectedId]
  );

  const stats = useMemo(() => {
    const activeCount = instructors.filter((i) => i.status === 'Active').length;
    const totalTrainees = instructors.reduce(
      (sum, i) => sum + (Number(i.traineesAssigned) || 0),
      0
    );
    const totalSignoffs = instructors.reduce(
      (sum, i) => sum + (Number(i.pendingSignoffs) || 0),
      0
    );
    return {
      total: instructors.length,
      activeCount,
      totalTrainees,
      totalSignoffs,
    };
  }, [instructors]);

  const toggleStatus = (id) => {
    setInstructors((prev) =>
      prev.map((inst) => {
        if (inst.id !== id) return inst;
        const nextStatus = inst.status === 'Active' ? 'On Leave' : 'Active';
        return { ...inst, status: nextStatus, lastActive: 'Just now' };
      })
    );
  };

  const handleAddInstructor = (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    if (!trimmedName || !trimmedEmail) return;

    const nextEntry = {
      id: `INS-${String(instructors.length + 1).padStart(2, '0')}`,
      name: trimmedName,
      initials: getInitials(trimmedName),
      email: trimmedEmail,
      department: form.department.trim() || 'Clinical Simulation',
      roleTitle: form.roleTitle.trim() || 'Instructor',
      status: 'Active',
      sections: [form.section.trim() || 'BSN 4A · Lab'],
      equipment: [form.equipment.trim() || 'Mechanical Ventilator'],
      traineesAssigned: 0,
      pendingSignoffs: 0,
      lastActive: 'Just added',
      bio:
        form.bio.trim() ||
        'Temporary instructor profile created before database sync.',
    };

    setInstructors((prev) => [nextEntry, ...prev]);
    setSelectedId(nextEntry.id);
    setForm({
      name: '',
      email: '',
      department: 'Respiratory & Critical Care',
      roleTitle: 'Clinical Instructor',
      section: 'BSN 4A · Simulation Lab',
      equipment: 'Mechanical Ventilator',
      bio: '',
    });
    setShowAddForm(false);
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setInstructors(INITIAL_INSTRUCTORS);
    setSelectedId(INITIAL_INSTRUCTORS[0].id);
  };

  return (
    <div className={`ins-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="ins-header">
        <div>
          <p className="ins-eyebrow">Admin Console · Temporary Roster</p>
          <h1 className="ins-title">Instructors</h1>
          <p className="ins-subtitle">
            Placeholder directory stored in <code>localStorage</code> until
            Supabase profiles are connected.
          </p>
        </div>

        <div className="ins-actions">
          <button
            type="button"
            className="ins-btn-primary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            {showAddForm ? 'Close Form' : '+ Add Instructor'}
          </button>
          <button
            type="button"
            className="ins-btn-secondary"
            onClick={handleResetDemo}
          >
            Reset Mock Data
          </button>
          {onBackToHome && (
            <button
              type="button"
              className="ins-btn-secondary"
              onClick={onBackToHome}
            >
              Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Summary KPIs */}
      <section className="ins-kpis" aria-label="Instructor summary">
        <div className="ins-kpi">
          <span>Total Instructors</span>
          <strong>{stats.total}</strong>
        </div>
        <div className="ins-kpi">
          <span>Active Faculty</span>
          <strong>{stats.activeCount}</strong>
        </div>
        <div className="ins-kpi">
          <span>Assigned Trainees</span>
          <strong>{stats.totalTrainees}</strong>
        </div>
        <div className="ins-kpi">
          <span>Pending Sign-offs</span>
          <strong>{stats.totalSignoffs}</strong>
        </div>
      </section>

      {/* Temporary Add Form */}
      {showAddForm && (
        <form className="ins-form-card" onSubmit={handleAddInstructor}>
          <div className="ins-form-grid">
            <label>
              <span>Full Name *</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Elena Cruz, RN"
                required
              />
            </label>
            <label>
              <span>Email *</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="elena.cruz@medequip3d.edu"
                required
              />
            </label>
            <label>
              <span>Department</span>
              <input
                type="text"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
              />
            </label>
            <label>
              <span>Primary Equipment</span>
              <input
                type="text"
                value={form.equipment}
                onChange={(e) =>
                  setForm({ ...form, equipment: e.target.value })
                }
              />
            </label>
            <label>
              <span>Cohort / Section</span>
              <input
                type="text"
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
              />
            </label>
            <label>
              <span>Role Title</span>
              <input
                type="text"
                value={form.roleTitle}
                onChange={(e) =>
                  setForm({ ...form, roleTitle: e.target.value })
                }
              />
            </label>
          </div>
          <label className="ins-form-bio">
            <span>Short Bio / Notes</span>
            <input
              type="text"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Specialty, lab hours, or OSCE notes..."
            />
          </label>
          <div className="ins-form-actions">
            <button type="submit" className="ins-btn-primary">
              Save Temporary Profile
            </button>
          </div>
        </form>
      )}

      {/* Toolbar */}
      <div className="ins-toolbar">
        <input
          type="search"
          className="ins-search"
          placeholder="Search instructor, email, department, equipment..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="ins-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="On Leave">On Leave</option>
        </select>
      </div>

      {/* Directory + Profile Inspector */}
      <div className="ins-layout">
        <section className="ins-grid" aria-label="Instructors list">
          {filtered.length === 0 ? (
            <p className="ins-empty">No instructors match this filter.</p>
          ) : (
            filtered.map((inst) => {
              const isSelected = selectedInstructor?.id === inst.id;
              return (
                <article
                  key={inst.id}
                  className={`ins-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedId(inst.id)}
                >
                  <div className="ins-card-top">
                    <div className="ins-avatar">{inst.initials}</div>
                    <div className="ins-card-meta">
                      <strong>{inst.name}</strong>
                      <span>{inst.roleTitle}</span>
                    </div>
                    <span
                      className={`ins-pill ${
                        inst.status === 'Active' ? 'active' : 'leave'
                      }`}
                    >
                      {inst.status}
                    </span>
                  </div>

                  <p className="ins-dept">{inst.department}</p>
                  <p className="ins-email">{inst.email}</p>

                  <div className="ins-tags">
                    {inst.equipment.map((eq) => (
                      <span key={eq} className="ins-tag">
                        {eq}
                      </span>
                    ))}
                  </div>

                  <div className="ins-card-footer">
                    <span>{inst.traineesAssigned} trainees</span>
                    <span>{inst.pendingSignoffs} pending</span>
                  </div>
                </article>
              );
            })
          )}
        </section>

        <aside className="ins-detail" aria-label="Selected instructor profile">
          {selectedInstructor ? (
            <>
              <div className="ins-detail-head">
                <div className="ins-avatar lg">
                  {selectedInstructor.initials}
                </div>
                <div>
                  <span className="ins-id">{selectedInstructor.id}</span>
                  <h2>{selectedInstructor.name}</h2>
                  <p>{selectedInstructor.email}</p>
                </div>
              </div>

              <div className="ins-detail-badges">
                <span
                  className={`ins-pill ${
                    selectedInstructor.status === 'Active' ? 'active' : 'leave'
                  }`}
                >
                  {selectedInstructor.status}
                </span>
                <span className="ins-muted">
                  Last active: {selectedInstructor.lastActive}
                </span>
              </div>

              <p className="ins-bio">{selectedInstructor.bio}</p>

              <div className="ins-detail-block">
                <h3>Department</h3>
                <p>{selectedInstructor.department}</p>
              </div>

              <div className="ins-detail-block">
                <h3>Assigned Sections</h3>
                <ul>
                  {selectedInstructor.sections.map((sec) => (
                    <li key={sec}>{sec}</li>
                  ))}
                </ul>
              </div>

              <div className="ins-detail-block">
                <h3>Equipment Modules</h3>
                <div className="ins-tags">
                  {selectedInstructor.equipment.map((eq) => (
                    <span key={eq} className="ins-tag">
                      {eq}
                    </span>
                  ))}
                </div>
              </div>

              <div className="ins-detail-actions">
                <button
                  type="button"
                  className="ins-btn-secondary"
                  onClick={() => toggleStatus(selectedInstructor.id)}
                >
                  {selectedInstructor.status === 'Active'
                    ? 'Mark On Leave'
                    : 'Mark Active'}
                </button>
              </div>
            </>
          ) : (
            <p className="ins-empty">Select an instructor to view profile.</p>
          )}
        </aside>
      </div>
    </div>
  );
};

export default Instructors;