import React, { useEffect, useMemo, useState } from 'react';
import './adminCSS/FlaggedLogs.css';

const STORAGE_KEY = 'medequip3d_flagged_logs_v1';

const INITIAL_FLAGS = [
  {
    id: 'FLG-104',
    student: 'Camille Reyes',
    section: 'BSN 4A · Medication Safety',
    equipment: 'Volumetric Infusion Pump',
    issue: 'Dosage rate verification required on 125 mL/hr bolus log',
    severity: 'High',
    status: 'Open',
    flaggedBy: 'System Monitor',
    updated: '34m ago',
    notes: 'Hold placed pending instructor confirmation of rate-change sequence.',
  },
  {
    id: 'FLG-103',
    student: 'Marco Villanueva',
    section: 'BSN 4B · Diagnostics',
    equipment: '12-Lead ECG Machine',
    issue: 'V4–V6 electrode placement check pending instructor sign-off',
    severity: 'Medium',
    status: 'Open',
    flaggedBy: 'Prof. Carlo Mendoza',
    updated: '2h ago',
    notes: 'Student completed lead attachment; screenshot review requested.',
  },
  {
    id: 'FLG-102',
    student: 'Alyssa Mendoza',
    section: 'BSN 4A · Respiratory Lab',
    equipment: 'Mechanical Ventilator',
    issue: 'High-pressure alarm recovery rubric reviewed',
    severity: 'Low',
    status: 'Resolved',
    flaggedBy: 'Dr. Maria Santos',
    updated: 'Yesterday',
    notes: 'Cleared after second supervised simulation run.',
  },
  {
    id: 'FLG-101',
    student: 'Daniel Cruz',
    section: 'BSN 4B · Emergency Care',
    equipment: 'AED / Defibrillator',
    issue: 'Shock delivery safety check skipped during timed OSCE drill',
    severity: 'High',
    status: 'Escalated',
    flaggedBy: 'System Monitor',
    updated: '2 days ago',
    notes: 'Forwarded to clinical coordinator for mandatory re-demo.',
  },
];

function loadFlags() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_FLAGS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_FLAGS;
  } catch {
    return INITIAL_FLAGS;
  }
}

const FlaggedLogs = ({ darkMode = false, onBackToHome }) => {
  const [flags, setFlags] = useState(loadFlags);
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Open' | 'Escalated' | 'Resolved'
  const [severityFilter, setSeverityFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(() => loadFlags()[0]?.id ?? null);
  const [noteDraft, setNoteDraft] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(flags));
    } catch {
      // Ignore storage quota issues
    }
  }, [flags]);

  const filteredFlags = useMemo(() => {
    const q = search.trim().toLowerCase();
    return flags.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (severityFilter !== 'All' && item.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.student.toLowerCase().includes(q) ||
        item.equipment.toLowerCase().includes(q) ||
        item.issue.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
      );
    });
  }, [flags, statusFilter, severityFilter, search]);

  const selectedFlag = useMemo(
    () => filteredFlags.find((item) => item.id === selectedId) || filteredFlags[0] || null,
    [filteredFlags, selectedId]
  );

  useEffect(() => {
    setNoteDraft(selectedFlag?.notes || '');
  }, [selectedFlag?.id, selectedFlag?.notes]);

  const stats = useMemo(() => {
    const total = flags.length;
    const open = flags.filter((f) => f.status === 'Open').length;
    const escalated = flags.filter((f) => f.status === 'Escalated').length;
    const resolved = flags.filter((f) => f.status === 'Resolved').length;
    return { total, open, escalated, resolved };
  }, [flags]);

  const updateStatus = (id, nextStatus) => {
    setFlags((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: nextStatus, updated: 'Just now' }
          : item
      )
    );
    setNotice(`${id} marked as ${nextStatus}.`);
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!selectedFlag) return;
    setFlags((prev) =>
      prev.map((item) =>
        item.id === selectedFlag.id
          ? { ...item, notes: noteDraft.trim(), updated: 'Just now' }
          : item
      )
    );
    setNotice(`Moderation note saved on ${selectedFlag.id}.`);
  };

  return (
    <div className={`flg-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="flg-header">
        <div>
          <p className="flg-eyebrow">Admin Console · Evaluation Moderation</p>
          <h1 className="flg-title">Flagged Logs</h1>
          <p className="flg-subtitle">
            Review escalated OSCE logs, assign moderation status, and record resolution notes.
          </p>
        </div>

        {onBackToHome && (
          <button
            type="button"
            className="flg-btn-ghost"
            onClick={onBackToHome}
          >
            Back to Dashboard
          </button>
        )}
      </header>

      {notice && (
        <div className="flg-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notice"
          >
            &times;
          </button>
        </div>
      )}

      <section className="flg-kpis" aria-label="Flagged logs summary">
        <div className="flg-kpi">
          <span>Total Logs</span>
          <strong>{stats.total}</strong>
          <small>All recorded flags</small>
        </div>
        <div className="flg-kpi warn">
          <span>Open</span>
          <strong>{stats.open}</strong>
          <small>Awaiting review</small>
        </div>
        <div className="flg-kpi danger">
          <span>Escalated</span>
          <strong>{stats.escalated}</strong>
          <small>Needs coordinator</small>
        </div>
        <div className="flg-kpi accent">
          <span>Resolved</span>
          <strong>{stats.resolved}</strong>
          <small>Cleared logs</small>
        </div>
      </section>

      <section className="flg-toolbar" aria-label="Filter flagged logs">
        <div className="flg-tabs" role="tablist" aria-label="Flag status">
          {['All', 'Open', 'Escalated', 'Resolved'].map((st) => (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={statusFilter === st}
              className={`flg-tab ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flg-filters">
          <input
            type="search"
            className="flg-input"
            placeholder="Search ID, student, equipment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="flg-select"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            aria-label="Severity filter"
          >
            <option value="All">All severities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </section>

      <div className="flg-grid">
        <section className="flg-table-panel" aria-label="Flagged evaluations table">
          <div className="flg-table-wrap">
            <table className="flg-table">
              <thead>
                <tr>
                  <th>Flag ID</th>
                  <th>Trainee</th>
                  <th>Equipment</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {filteredFlags.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="flg-empty-cell">
                      No flagged logs match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredFlags.map((item) => {
                    const isSelected = selectedFlag?.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        className={isSelected ? 'selected' : ''}
                        onClick={() => setSelectedId(item.id)}
                      >
                        <td className="flg-mono">{item.id}</td>
                        <td>
                          <div className="flg-cell-stack">
                            <strong>{item.student}</strong>
                            <span>{item.section}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flg-cell-stack">
                            <strong>{item.equipment}</strong>
                            <span>{item.issue}</span>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`flg-badge sev-${item.severity.toLowerCase()}`}
                          >
                            {item.severity}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`flg-badge st-${item.status.toLowerCase()}`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="flg-muted">{item.updated}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="flg-detail-panel" aria-label="Selected flag details">
          {!selectedFlag ? (
            <div className="flg-empty">Select a flag to inspect details.</div>
          ) : (
            <>
              <div className="flg-detail-head">
                <div>
                  <span className="flg-mono">{selectedFlag.id}</span>
                  <h2>{selectedFlag.student}</h2>
                  <p className="flg-muted">{selectedFlag.section}</p>
                </div>
                <span
                  className={`flg-badge sev-${selectedFlag.severity.toLowerCase()}`}
                >
                  {selectedFlag.severity}
                </span>
              </div>

              <div className="flg-issue-box">
                <span className="flg-box-label">{selectedFlag.equipment}</span>
                <p>{selectedFlag.issue}</p>
                <small className="flg-muted">
                  Flagged by {selectedFlag.flaggedBy} · {selectedFlag.updated}
                </small>
              </div>

              <div className="flg-status-actions">
                {['Open', 'Escalated', 'Resolved'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`flg-status-btn ${
                      selectedFlag.status === st ? 'active' : ''
                    }`}
                    onClick={() => updateStatus(selectedFlag.id, st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <form className="flg-note-form" onSubmit={handleSaveNote}>
                <label htmlFor="flg-note-input">Admin Moderation Note</label>
                <textarea
                  id="flg-note-input"
                  rows={4}
                  placeholder="Add verification details or next steps..."
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                />
                <button type="submit" className="flg-btn-primary">
                  Save Note
                </button>
              </form>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default FlaggedLogs;