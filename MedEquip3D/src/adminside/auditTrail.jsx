import React, { useMemo, useState } from 'react';
import './adminCSS/auditTrail.css';

const INITIAL_LOGS = [
  {
    id: 'AUD-501',
    timestamp: '2026-12-29 · 04:32 AM',
    actor: 'Temp Admin',
    role: 'Admin',
    action: 'Resolved evaluation flag',
    category: 'Flags',
    target: 'FLG-104 · Volumetric Infusion Pump',
    details: 'Verified 125 mL/hr bolus log and cleared student hold.',
    severity: 'Info',
  },
  {
    id: 'AUD-500',
    timestamp: '2026-12-29 · 03:58 AM',
    actor: 'Temp Admin',
    role: 'Admin',
    action: 'Approved role request',
    category: 'Roles',
    target: 'Dr. Maria Santos (Instructor)',
    details: 'Upgraded account role from pending to instructor in profiles.',
    severity: 'Success',
  },
  {
    id: 'AUD-499',
    timestamp: '2026-12-28 · 11:14 PM',
    actor: 'System Monitor',
    role: 'System',
    action: 'Flagged anomaly in OSCE log',
    category: 'Security',
    target: 'FLG-103 · 12-Lead ECG Machine',
    details: 'Missing V4–V6 electrode placement confirmation before submit.',
    severity: 'Warning',
  },
  {
    id: 'AUD-498',
    timestamp: '2026-12-28 · 08:40 PM',
    actor: 'Prof. Carlo Mendoza',
    role: 'Instructor',
    action: 'Submitted bug feedback',
    category: 'Feedback',
    target: 'FB-207 · AED / Defibrillator',
    details: 'Reported repeated audio cue during cohort rubric switching.',
    severity: 'Info',
  },
  {
    id: 'AUD-497',
    timestamp: '2026-12-28 · 02:15 PM',
    actor: 'Backup Service',
    role: 'System',
    action: 'Completed nightly DB backup',
    category: 'System',
    target: 'Supabase · Production DB',
    details: 'Snapshot archived with 0 errors across profiles and logs.',
    severity: 'Success',
  },
  {
    id: 'AUD-496',
    timestamp: '2026-12-27 · 06:05 PM',
    actor: 'Temp Admin',
    role: 'Admin',
    action: 'Updated admin profile preferences',
    category: 'Security',
    target: 'admin@medequip.com',
    details: 'Enabled 2FA reminder and flagged evaluation alerts.',
    severity: 'Info',
  },
];

const CATEGORIES = ['All', 'Roles', 'Flags', 'Feedback', 'Security', 'System'];
const SEVERITIES = ['All', 'Success', 'Info', 'Warning'];

const AuditTrail = ({ darkMode = false, onBackToHome }) => {
  const [logs] = useState(INITIAL_LOGS);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(INITIAL_LOGS[0].id);
  const [notice, setNotice] = useState('');

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((entry) => {
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) {
        return false;
      }
      if (severityFilter !== 'All' && entry.severity !== severityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.id.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q)
      );
    });
  }, [logs, categoryFilter, severityFilter, search]);

  const selectedLog = useMemo(
    () => filteredLogs.find((item) => item.id === selectedId) || filteredLogs[0] || null,
    [filteredLogs, selectedId]
  );

  const stats = useMemo(() => {
    const total = logs.length;
    const warnings = logs.filter((l) => l.severity === 'Warning').length;
    const adminActions = logs.filter((l) => l.role === 'Admin').length;
    const systemEvents = logs.filter((l) => l.role === 'System').length;
    return { total, warnings, adminActions, systemEvents };
  }, [logs]);

  const handleExportCsv = () => {
    const header = ['ID', 'Timestamp', 'Actor', 'Role', 'Category', 'Severity', 'Action', 'Target', 'Details'];
    const rows = filteredLogs.map((l) =>
      [l.id, l.timestamp, l.actor, l.role, l.category, l.severity, l.action, l.target, l.details]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medequip3d_audit_trail.csv';
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${filteredLogs.length} audit log entries to CSV.`);
  };

  return (
    <div className={`aud-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="aud-header">
        <div>
          <p className="aud-eyebrow">Admin Console · Activity &amp; Compliance</p>
          <h1 className="aud-title">Audit Trail</h1>
          <p className="aud-subtitle">
            Track role approvals, flag resolutions, security updates, and system events.
          </p>
        </div>

        <div className="aud-header-actions">
          <button
            type="button"
            className="aud-btn-ghost"
            onClick={handleExportCsv}
          >
            Export CSV
          </button>
          {onBackToHome && (
            <button
              type="button"
              className="aud-btn-primary"
              onClick={onBackToHome}
            >
              Back to Dashboard
            </button>
          )}
        </div>
      </header>

      {notice && (
        <div className="aud-notice" role="status">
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

      <section className="aud-kpis" aria-label="Audit trail metrics">
        <div className="aud-kpi">
          <span>Total Events</span>
          <strong>{stats.total}</strong>
          <small>Recorded activity</small>
        </div>
        <div className="aud-kpi accent">
          <span>Admin Actions</span>
          <strong>{stats.adminActions}</strong>
          <small>Manual reviews &amp; edits</small>
        </div>
        <div className="aud-kpi warn">
          <span>Warnings</span>
          <strong>{stats.warnings}</strong>
          <small>Flagged anomalies</small>
        </div>
        <div className="aud-kpi">
          <span>System Events</span>
          <strong>{stats.systemEvents}</strong>
          <small>Automated jobs</small>
        </div>
      </section>

      <section className="aud-toolbar" aria-label="Filter audit logs">
        <div className="aud-tabs" role="tablist" aria-label="Event category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={categoryFilter === cat}
              className={`aud-tab ${categoryFilter === cat ? 'active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="aud-filters">
          <input
            type="search"
            className="aud-input"
            placeholder="Search ID, actor, target..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="aud-select"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            aria-label="Severity filter"
          >
            {SEVERITIES.map((sev) => (
              <option key={sev} value={sev}>
                {sev === 'All' ? 'All severities' : sev}
              </option>
            ))}
          </select>
        </div>
      </section>

      <div className="aud-grid">
        <section className="aud-table-panel" aria-label="Audit events list">
          <div className="aud-table-wrap">
            <table className="aud-table">
              <thead>
                <tr>
                  <th>Event ID</th>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Category</th>
                  <th>Severity</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="aud-empty-cell">
                      No audit events match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((entry) => {
                    const isSelected = selectedLog?.id === entry.id;
                    return (
                      <tr
                        key={entry.id}
                        className={isSelected ? 'selected' : ''}
                        onClick={() => setSelectedId(entry.id)}
                      >
                        <td className="aud-mono">{entry.id}</td>
                        <td>
                          <div className="aud-cell-stack">
                            <strong>{entry.actor}</strong>
                            <span>{entry.role}</span>
                          </div>
                        </td>
                        <td>
                          <div className="aud-cell-stack">
                            <strong>{entry.action}</strong>
                            <span>{entry.target}</span>
                          </div>
                        </td>
                        <td>
                          <span className="aud-cat-pill">{entry.category}</span>
                        </td>
                        <td>
                          <span
                            className={`aud-badge sev-${entry.severity.toLowerCase()}`}
                          >
                            {entry.severity}
                          </span>
                        </td>
                        <td className="aud-muted">{entry.timestamp}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="aud-detail-panel" aria-label="Selected audit event details">
          {!selectedLog ? (
            <div className="aud-empty">Select an audit event to inspect details.</div>
          ) : (
            <>
              <div className="aud-detail-head">
                <div>
                  <span className="aud-mono">{selectedLog.id}</span>
                  <h2>{selectedLog.action}</h2>
                </div>
                <span
                  className={`aud-badge sev-${selectedLog.severity.toLowerCase()}`}
                >
                  {selectedLog.severity}
                </span>
              </div>

              <div className="aud-detail-meta">
                <div>
                  <span>Timestamp</span>
                  <strong>{selectedLog.timestamp}</strong>
                </div>
                <div>
                  <span>Performed By</span>
                  <strong>
                    {selectedLog.actor} ({selectedLog.role})
                  </strong>
                </div>
                <div>
                  <span>Category</span>
                  <strong>{selectedLog.category}</strong>
                </div>
                <div>
                  <span>Target Resource</span>
                  <strong>{selectedLog.target}</strong>
                </div>
              </div>

              <div className="aud-details-box">
                <span className="aud-box-label">Event Details</span>
                <p>{selectedLog.details}</p>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default AuditTrail;