import React, { useEffect, useMemo, useState } from 'react';
import { EQUIPMENT_SECTIONS } from '../equipmentSectionsData.js';
import './adminCSS/adminDashboard.css';

const INITIAL_FLAGS = [
  {
    id: 'FLG-104',
    student: 'Camille Reyes',
    section: 'BSN 4A · Medication Safety',
    equipment: 'Volumetric Infusion Pump',
    issue: 'Dosage rate verification required on 125 mL/hr bolus log',
    severity: 'High',
    status: 'Open',
    updated: '34m ago',
    queueType: 'flags',
  },
  {
    id: 'FLG-103',
    student: 'Marco Villanueva',
    section: 'BSN 4B · Diagnostics',
    equipment: '12-Lead ECG Machine',
    issue: 'V4–V6 electrode placement check pending instructor sign-off',
    severity: 'Medium',
    status: 'Open',
    updated: '2h ago',
    queueType: 'roles',
  },
  {
    id: 'FLG-102',
    student: 'Alyssa Mendoza',
    section: 'BSN 4A · Respiratory Lab',
    equipment: 'Mechanical Ventilator',
    issue: 'High-pressure alarm recovery rubric reviewed',
    severity: 'Low',
    status: 'Resolved',
    updated: 'Yesterday',
    queueType: 'roles',
  },
];

const AdminDashboard = ({
  userName = 'Admin User',
  darkMode = false,
  activeQueue = null, // 'roles' | 'flags' | null
  onClearQueue,
}) => {
  const [flags, setFlags] = useState(INITIAL_FLAGS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [toast, setToast] = useState('');

  const sectionsList = Array.isArray(EQUIPMENT_SECTIONS)
    ? EQUIPMENT_SECTIONS
    : [];

  useEffect(() => {
    if (activeQueue === 'flags') {
      setStatusFilter('Open');
    } else if (activeQueue === 'roles') {
      setStatusFilter('All');
    }
  }, [activeQueue]);

  const openFlagsCount = useMemo(
    () => flags.filter((f) => f.status === 'Open').length,
    [flags]
  );

  const filteredFlags = useMemo(() => {
    const q = search.trim().toLowerCase();
    return flags.filter((item) => {
      const matchesQueue = !activeQueue || item.queueType === activeQueue;
      if (!matchesQueue) return false;

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      if (!matchesStatus) return false;

      if (!q) return true;
      return (
        item.student.toLowerCase().includes(q) ||
        item.equipment.toLowerCase().includes(q) ||
        item.issue.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [flags, search, statusFilter, activeQueue]);

  const updateFlagStatus = (id, nextStatus) => {
    setFlags((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: nextStatus, updated: 'Just now' }
          : item
      )
    );
    setToast(`${id} marked as ${nextStatus}.`);
  };

  return (
    <div className={`adm-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="adm-header">
        <div>
          <p className="adm-eyebrow">Admin Console · MedEquip3D</p>
          <h1 className="adm-title">Admin Dashboard</h1>
          <p className="adm-subtitle">
            Signed in as <strong>{userName}</strong>. Oversee evaluation flags,
            equipment sections, and simulation lab readiness.
          </p>
        </div>
      </header>

      {toast && (
        <div className="adm-toast" role="status">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast('')}
            aria-label="Dismiss notice"
          >
            &times;
          </button>
        </div>
      )}

      {activeQueue && (
        <div className="adm-toast" role="status">
          <span>
            Showing{' '}
            <strong>
              {activeQueue === 'roles' ? 'Role Reviews' : 'Open Flags'}
            </strong>{' '}
            from Admin Ops rail.
          </span>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('All');
              onClearQueue?.();
            }}
          >
            Clear filter
          </button>
        </div>
      )}

      <section className="adm-kpi-grid" aria-label="Admin summary metrics">
        <div className="adm-kpi-card">
          <span>Open Admin Flags</span>
          <strong>{openFlagsCount}</strong>
          <small>Requires verification</small>
        </div>
        <div className="adm-kpi-card">
          <span>Equipment Sections</span>
          <strong>{sectionsList.length}</strong>
          <small>Level 4 simulation units</small>
        </div>
        <div className="adm-kpi-card">
          <span>Active Cohorts</span>
          <strong>2</strong>
          <small>BSN 4A &amp; BSN 4B</small>
        </div>
        <div className="adm-kpi-card">
          <span>ARCore / 3D Nodes</span>
          <strong>Online</strong>
          <small>All lab stations synced</small>
        </div>
      </section>

      <section className="adm-panel" aria-label="Flagged evaluations queue">
        <div className="adm-panel-head">
          <div>
            <h2>Flagged Evaluations &amp; Moderation</h2>
            <p>Review escalated logs before OSCE sign-offs.</p>
          </div>

          <div className="adm-filters">
            <input
              type="search"
              className="adm-input"
              placeholder="Search ID, student, equipment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="adm-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Open">Open</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Flag ID</th>
                <th>Trainee</th>
                <th>Equipment</th>
                <th>Issue</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFlags.length === 0 ? (
                <tr>
                  <td colSpan={8} className="adm-empty-cell">
                    No matching flags found.
                  </td>
                </tr>
              ) : (
                filteredFlags.map((item) => (
                  <tr key={item.id}>
                    <td className="adm-mono">{item.id}</td>
                    <td>
                      <div className="adm-cell-stack">
                        <strong>{item.student}</strong>
                        <span>{item.section}</span>
                      </div>
                    </td>
                    <td>{item.equipment}</td>
                    <td>{item.issue}</td>
                    <td>
                      <span
                        className={`adm-badge sev-${item.severity.toLowerCase()}`}
                      >
                        {item.severity}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`adm-badge ${
                          item.status === 'Open' ? 'st-open' : 'st-resolved'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="adm-muted">{item.updated}</td>
                    <td>
                      <div className="adm-row-actions">
                        {item.status === 'Open' ? (
                          <button
                            type="button"
                            className="adm-mini-btn primary"
                            onClick={() => updateFlagStatus(item.id, 'Resolved')}
                          >
                            Resolve
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="adm-mini-btn"
                            onClick={() => updateFlagStatus(item.id, 'Open')}
                          >
                            Reopen
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="adm-panel" aria-label="Equipment section overview">
        <div className="adm-panel-head">
          <div>
            <h2>Equipment Section Registry</h2>
            <p>Quick audit of configured simulation modules.</p>
          </div>
        </div>

        <div className="adm-registry-grid">
          {sectionsList.map((sec) => (
            <article key={sec.id} className="adm-registry-card">
              <div className="adm-registry-top">
                <span
                  className="adm-dot"
                  style={{ backgroundColor: sec.accent || '#058237' }}
                />
                <strong>{sec.title}</strong>
                <span className="adm-status-pill">{sec.status}</span>
              </div>
              <p className="adm-muted">{sec.section}</p>
              <p className="adm-due">{sec.nextDue}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;