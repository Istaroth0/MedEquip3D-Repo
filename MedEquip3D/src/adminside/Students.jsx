import React, { useEffect, useMemo, useState } from 'react';
import './adminCSS/Students.css';

const STORAGE_KEY = 'medequip3d_temp_students_v1';

const INITIAL_STUDENTS = [
  {
    id: 'STU-401',
    name: 'Camille Reyes',
    initials: 'CR',
    email: 'camille.reyes@medequip3d.edu',
    cohort: 'BSN 4A',
    section: 'BSN 4A · Medication Safety',
    status: 'Active',
    equipmentProgress: [
      { name: 'Volumetric Infusion Pump', status: 'Flagged' },
      { name: 'Mechanical Ventilator', status: 'In Progress' },
    ],
    completedModules: 4,
    totalModules: 6,
    flaggedLogs: 1,
    lastSession: '34m ago',
    notes: 'Dosage rate verification pending on 125 mL/hr bolus simulation log.',
  },
  {
    id: 'STU-402',
    name: 'Marco Villanueva',
    initials: 'MV',
    email: 'marco.villanueva@medequip3d.edu',
    cohort: 'BSN 4B',
    section: 'BSN 4B · Diagnostics',
    status: 'Active',
    equipmentProgress: [
      { name: '12-Lead ECG Machine', status: 'Flagged' },
      { name: 'AED & Defibrillator', status: 'Completed' },
    ],
    completedModules: 5,
    totalModules: 6,
    flaggedLogs: 1,
    lastSession: '2h ago',
    notes: 'V4–V6 electrode placement check awaiting instructor sign-off.',
  },
  {
    id: 'STU-403',
    name: 'Alyssa Mendoza',
    initials: 'AM',
    email: 'alyssa.mendoza@medequip3d.edu',
    cohort: 'BSN 4A',
    section: 'BSN 4A · Respiratory Lab',
    status: 'Cleared',
    equipmentProgress: [
      { name: 'Mechanical Ventilator', status: 'Completed' },
      { name: 'Volumetric Infusion Pump', status: 'Completed' },
    ],
    completedModules: 6,
    totalModules: 6,
    flaggedLogs: 0,
    lastSession: 'Yesterday',
    notes: 'All Level 4 virtual OSCE checks completed.',
  },
  {
    id: 'STU-404',
    name: 'Daniel Soriano',
    initials: 'DS',
    email: 'daniel.soriano@medequip3d.edu',
    cohort: 'BSN 4B',
    section: 'BSN 4B · Resuscitation',
    status: 'On Hold',
    equipmentProgress: [
      { name: 'AED & Defibrillator', status: 'In Progress' },
    ],
    completedModules: 2,
    totalModules: 6,
    flaggedLogs: 0,
    lastSession: '4d ago',
    notes: 'Awaiting lab makeup schedule from clinical coordinator.',
  },
];

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STUDENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_STUDENTS;
  } catch {
    return INITIAL_STUDENTS;
  }
}

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST'
  );
}

const Students = ({ darkMode = false, onBackToHome }) => {
  const [students, setStudents] = useState(() => loadStudents());
  const [query, setQuery] = useState('');
  const [cohortFilter, setCohortFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(
    () => loadStudents()[0]?.id || null
  );
  const [showAddForm, setShowAddForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    cohort: 'BSN 4A',
    section: 'BSN 4A · Simulation Lab',
    equipment: 'Mechanical Ventilator',
    notes: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors
    }
  }, [students]);

  const cohorts = useMemo(() => {
    const set = new Set(students.map((s) => s.cohort).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [students]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((stu) => {
      if (cohortFilter !== 'All' && stu.cohort !== cohortFilter) return false;
      if (statusFilter !== 'All' && stu.status !== statusFilter) return false;
      if (!q) return true;
      return (
        stu.name.toLowerCase().includes(q) ||
        stu.email.toLowerCase().includes(q) ||
        stu.id.toLowerCase().includes(q) ||
        stu.section.toLowerCase().includes(q)
      );
    });
  }, [students, query, cohortFilter, statusFilter]);

  const selectedStudent = useMemo(
    () =>
      students.find((stu) => stu.id === selectedId) || filtered[0] || null,
    [students, filtered, selectedId]
  );

  const stats = useMemo(() => {
    const total = students.length;
    const cleared = students.filter((s) => s.status === 'Cleared').length;
    const flagged = students.reduce(
      (sum, s) => sum + (Number(s.flaggedLogs) || 0),
      0
    );
    const avgPct =
      total === 0
        ? 0
        : Math.round(
            students.reduce(
              (sum, s) =>
                sum +
                ((Number(s.completedModules) || 0) /
                  Math.max(1, Number(s.totalModules) || 6)) *
                  100,
              0
            ) / total
          );
    return { total, cleared, flagged, avgPct };
  }, [students]);

  const cycleStatus = (id) => {
    const order = ['Active', 'Cleared', 'On Hold'];
    setStudents((prev) =>
      prev.map((stu) => {
        if (stu.id !== id) return stu;
        const nextStatus = order[(order.indexOf(stu.status) + 1) % order.length];
        return { ...stu, status: nextStatus, lastSession: 'Just now' };
      })
    );
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    if (!trimmedName || !trimmedEmail) return;

    const nextEntry = {
      id: `STU-${401 + students.length}`,
      name: trimmedName,
      initials: getInitials(trimmedName),
      email: trimmedEmail,
      cohort: form.cohort.trim() || 'BSN 4A',
      section: form.section.trim() || 'BSN 4A · Simulation Lab',
      status: 'Active',
      equipmentProgress: [
        {
          name: form.equipment.trim() || 'Mechanical Ventilator',
          status: 'In Progress',
        },
      ],
      completedModules: 0,
      totalModules: 6,
      flaggedLogs: 0,
      lastSession: 'Just added',
      notes:
        form.notes.trim() ||
        'Temporary trainee record created before Supabase sync.',
    };

    setStudents((prev) => [nextEntry, ...prev]);
    setSelectedId(nextEntry.id);
    setForm({
      name: '',
      email: '',
      cohort: 'BSN 4A',
      section: 'BSN 4A · Simulation Lab',
      equipment: 'Mechanical Ventilator',
      notes: '',
    });
    setShowAddForm(false);
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStudents(INITIAL_STUDENTS);
    setSelectedId(INITIAL_STUDENTS[0].id);
  };

  return (
    <div className={`stu-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="stu-header">
        <div>
          <p className="stu-eyebrow">Admin Console · Temporary Roster</p>
          <h1 className="stu-title">Students</h1>
          <p className="stu-subtitle">
            Placeholder trainee directory stored in <code>localStorage</code>{' '}
            until Supabase profiles are connected.
          </p>
        </div>

        <div className="stu-actions">
          <button
            type="button"
            className="stu-btn-primary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            {showAddForm ? 'Close Form' : '+ Add Student'}
          </button>
          <button
            type="button"
            className="stu-btn-secondary"
            onClick={handleResetDemo}
          >
            Reset Mock Data
          </button>
          {onBackToHome && (
            <button
              type="button"
              className="stu-btn-secondary"
              onClick={onBackToHome}
            >
              Dashboard
            </button>
          )}
        </div>
      </header>

      <section className="stu-kpis" aria-label="Student summary">
        <div className="stu-kpi">
          <span>Total Trainees</span>
          <strong>{stats.total}</strong>
        </div>
        <div className="stu-kpi">
          <span>OSCE Cleared</span>
          <strong>{stats.cleared}</strong>
        </div>
        <div className="stu-kpi">
          <span>Open Flagged Logs</span>
          <strong>{stats.flagged}</strong>
        </div>
        <div className="stu-kpi">
          <span>Avg. Completion</span>
          <strong>{stats.avgPct}%</strong>
        </div>
      </section>

      {showAddForm && (
        <form className="stu-form-card" onSubmit={handleAddStudent}>
          <div className="stu-form-grid">
            <label>
              <span>Full Name *</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Patricia Gomez"
                required
              />
            </label>
            <label>
              <span>Email *</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="patricia.gomez@medequip3d.edu"
                required
              />
            </label>
            <label>
              <span>Cohort</span>
              <input
                type="text"
                value={form.cohort}
                onChange={(e) => setForm({ ...form, cohort: e.target.value })}
              />
            </label>
            <label>
              <span>Section</span>
              <input
                type="text"
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value })}
              />
            </label>
            <label>
              <span>Assigned Equipment</span>
              <input
                type="text"
                value={form.equipment}
                onChange={(e) =>
                  setForm({ ...form, equipment: e.target.value })
                }
              />
            </label>
            <label>
              <span>Notes</span>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Simulation remarks..."
              />
            </label>
          </div>
          <div className="stu-form-actions">
            <button type="submit" className="stu-btn-primary">
              Save Temporary Student
            </button>
          </div>
        </form>
      )}

      <div className="stu-toolbar">
        <input
          type="search"
          className="stu-search"
          placeholder="Search ID, name, email, section..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="stu-select"
          value={cohortFilter}
          onChange={(e) => setCohortFilter(e.target.value)}
        >
          {cohorts.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All cohorts' : c}
            </option>
          ))}
        </select>
        <select
          className="stu-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Cleared">Cleared</option>
          <option value="On Hold">On Hold</option>
        </select>
      </div>

      <div className="stu-layout">
        <section className="stu-grid" aria-label="Students list">
          {filtered.length === 0 ? (
            <p className="stu-empty">No students match this filter.</p>
          ) : (
            filtered.map((stu) => {
              const isSelected = selectedStudent?.id === stu.id;
              const pct = Math.round(
                ((Number(stu.completedModules) || 0) /
                  Math.max(1, Number(stu.totalModules) || 6)) *
                  100
              );
              const statusSlug = stu.status.toLowerCase().replace(/\s+/g, '-');

              return (
                <article
                  key={stu.id}
                  className={`stu-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedId(stu.id)}
                >
                  <div className="stu-card-top">
                    <div className="stu-avatar">{stu.initials}</div>
                    <div className="stu-card-meta">
                      <strong>{stu.name}</strong>
                      <span>
                        {stu.id} · {stu.cohort}
                      </span>
                    </div>
                    <span className={`stu-pill ${statusSlug}`}>
                      {stu.status}
                    </span>
                  </div>

                  <p className="stu-section">{stu.section}</p>
                  <p className="stu-email">{stu.email}</p>

                  <div className="stu-progress-row">
                    <span>
                      Modules: {stu.completedModules}/{stu.totalModules}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="stu-bar">
                    <div className="stu-bar-fill" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="stu-card-footer">
                    <span>{stu.flaggedLogs} flags</span>
                    <span>{stu.lastSession}</span>
                  </div>
                </article>
              );
            })
          )}
        </section>

        <aside className="stu-detail" aria-label="Selected student profile">
          {selectedStudent ? (
            <>
              <div className="stu-detail-head">
                <div className="stu-avatar lg">{selectedStudent.initials}</div>
                <div>
                  <span className="stu-id">{selectedStudent.id}</span>
                  <h2>{selectedStudent.name}</h2>
                  <p>{selectedStudent.email}</p>
                </div>
              </div>

              <div className="stu-detail-badges">
                <span
                  className={`stu-pill ${selectedStudent.status
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`}
                >
                  {selectedStudent.status}
                </span>
                <span className="stu-muted">
                  Last session: {selectedStudent.lastSession}
                </span>
              </div>

              <p className="stu-notes">{selectedStudent.notes}</p>

              <div className="stu-detail-block">
                <h3>Cohort &amp; Section</h3>
                <p>{selectedStudent.section}</p>
              </div>

              <div className="stu-detail-block">
                <h3>Equipment Simulation Progress</h3>
                <ul className="stu-eq-list">
                  {selectedStudent.equipmentProgress.map((eq) => (
                    <li key={eq.name}>
                      <span>{eq.name}</span>
                      <span className="stu-eq-status">{eq.status}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="stu-detail-actions">
                <button
                  type="button"
                  className="stu-btn-secondary"
                  onClick={() => cycleStatus(selectedStudent.id)}
                >
                  Cycle Status
                </button>
              </div>
            </>
          ) : (
            <p className="stu-empty">Select a student to inspect details.</p>
          )}
        </aside>
      </div>
    </div>
  );
};

export default Students;