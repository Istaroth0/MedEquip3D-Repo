import React, { useEffect, useMemo, useState } from 'react';
import './adminCSS/LabBroadcast.css';

const STORAGE_KEY = 'medequip3d_temp_lab_broadcasts_v1';

const INITIAL_BROADCASTS = [
  {
    id: 'BRD-301',
    title: 'Ventilator Station Calibration Notice',
    audience: 'Instructors & BSN 4A',
    severity: 'Warning',
    status: 'Active',
    sentAt: '25m ago',
    expiresIn: '4 hours',
    message:
      'Station 2 Mechanical Ventilator is undergoing PEEP sensor check. Route trainees to Station 1 or 3.',
  },
  {
    id: 'BRD-302',
    title: 'OSCE Simulation Lab Briefing',
    audience: 'All Cohorts',
    severity: 'Info',
    status: 'Active',
    sentAt: '3h ago',
    expiresIn: 'Today',
    message:
      'Reminder: verify ARCore marker lighting and complete bolus log sign-offs before 5:00 PM.',
  },
  {
    id: 'BRD-303',
    title: 'Nightly Sync Maintenance Window',
    audience: 'Instructors',
    severity: 'Info',
    status: 'Archived',
    sentAt: 'Yesterday',
    expiresIn: 'Completed',
    message:
      'Database snapshot completed; draft rubrics queued during maintenance synced cleanly.',
  },
];

function loadBroadcasts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BROADCASTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_BROADCASTS;
  } catch {
    return INITIAL_BROADCASTS;
  }
}

const LabBroadcast = ({ darkMode = false, onBackToHome }) => {
  const [broadcasts, setBroadcasts] = useState(() => loadBroadcasts());
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');

  const [draft, setDraft] = useState({
    title: '',
    audience: 'All Cohorts',
    severity: 'Info',
    expiresIn: 'Today',
    message: '',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(broadcasts));
    } catch {
      // Ignore storage quota errors
    }
  }, [broadcasts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return broadcasts.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.audience.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [broadcasts, statusFilter, query]);

  const counts = useMemo(() => {
    const active = broadcasts.filter((b) => b.status === 'Active').length;
    const urgent = broadcasts.filter(
      (b) => b.status === 'Active' && b.severity === 'Urgent'
    ).length;
    const archived = broadcasts.filter((b) => b.status === 'Archived').length;
    return { total: broadcasts.length, active, urgent, archived };
  }, [broadcasts]);

  const handlePublish = (e) => {
    e.preventDefault();
    const title = draft.title.trim();
    const message = draft.message.trim();
    if (!title || !message) return;

    const entry = {
      id: `BRD-${301 + broadcasts.length}`,
      title,
      audience: draft.audience,
      severity: draft.severity,
      status: 'Active',
      sentAt: 'Just now',
      expiresIn: draft.expiresIn.trim() || 'Today',
      message,
    };

    setBroadcasts((prev) => [entry, ...prev]);
    setDraft({
      title: '',
      audience: 'All Cohorts',
      severity: 'Info',
      expiresIn: 'Today',
      message: '',
    });
    setToast(`Broadcast ${entry.id} published to ${entry.audience}.`);
  };

  const toggleArchive = (id) => {
    setBroadcasts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus = item.status === 'Active' ? 'Archived' : 'Active';
        return { ...item, status: nextStatus };
      })
    );
    setToast(`Updated status for ${id}.`);
  };

  const handleDelete = (id) => {
    setBroadcasts((prev) => prev.filter((item) => item.id !== id));
    setToast(`Deleted ${id}.`);
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setBroadcasts(INITIAL_BROADCASTS);
    setToast('Temporary broadcasts reset.');
  };

  return (
    <div className={`lbc-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="lbc-header">
        <div>
          <p className="lbc-eyebrow">Admin Console · Lab Announcements</p>
          <h1 className="lbc-title">Lab Broadcast</h1>
          <p className="lbc-subtitle">
            Send real-time notices to simulation labs. Stored temporarily in{' '}
            <code>localStorage</code> until connected to Supabase.
          </p>
        </div>

        <div className="lbc-actions">
          <button
            type="button"
            className="lbc-btn-ghost"
            onClick={handleResetDemo}
          >
            Reset Mock Data
          </button>
          {onBackToHome && (
            <button
              type="button"
              className="lbc-btn-ghost"
              onClick={onBackToHome}
            >
              Dashboard
            </button>
          )}
        </div>
      </header>

      {toast && (
        <div className="lbc-notice" role="status">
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

      <section className="lbc-kpis" aria-label="Broadcast metrics">
        <div className="lbc-kpi accent">
          <span>Active Broadcasts</span>
          <strong>{counts.active}</strong>
        </div>
        <div className="lbc-kpi warn">
          <span>Urgent Alerts</span>
          <strong>{counts.urgent}</strong>
        </div>
        <div className="lbc-kpi info">
          <span>Archived</span>
          <strong>{counts.archived}</strong>
        </div>
        <div className="lbc-kpi">
          <span>Total Logged</span>
          <strong>{counts.total}</strong>
        </div>
      </section>

      <div className="lbc-grid">
        <form className="lbc-composer" onSubmit={handlePublish}>
          <div className="lbc-panel-head">
            <h2>New Lab Broadcast</h2>
          </div>

          <label className="lbc-field">
            <span>Headline *</span>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="e.g., AED Trainer Battery Swap"
              required
            />
          </label>

          <div className="lbc-row-2">
            <label className="lbc-field">
              <span>Audience</span>
              <select
                value={draft.audience}
                onChange={(e) => setDraft({ ...draft, audience: e.target.value })}
              >
                <option value="All Cohorts">All Cohorts</option>
                <option value="Instructors">Instructors</option>
                <option value="Instructors & BSN 4A">Instructors &amp; BSN 4A</option>
                <option value="Instructors & BSN 4B">Instructors &amp; BSN 4B</option>
              </select>
            </label>

            <label className="lbc-field">
              <span>Severity</span>
              <select
                value={draft.severity}
                onChange={(e) => setDraft({ ...draft, severity: e.target.value })}
              >
                <option value="Info">Info</option>
                <option value="Warning">Warning</option>
                <option value="Urgent">Urgent</option>
              </select>
            </label>
          </div>

          <label className="lbc-field">
            <span>Duration / Window</span>
            <input
              type="text"
              value={draft.expiresIn}
              onChange={(e) => setDraft({ ...draft, expiresIn: e.target.value })}
              placeholder="e.g., 2 hours, Today"
            />
          </label>

          <label className="lbc-field">
            <span>Message *</span>
            <textarea
              rows={4}
              value={draft.message}
              onChange={(e) => setDraft({ ...draft, message: e.target.value })}
              placeholder="Write instructions for lab stations, equipment swaps, or OSCE schedules..."
              required
            />
          </label>

          <button type="submit" className="lbc-btn-primary full">
            Publish Broadcast
          </button>
        </form>

        <section className="lbc-feed-panel" aria-label="Broadcast history">
          <div className="lbc-toolbar">
            <input
              type="search"
              className="lbc-input"
              placeholder="Search ID, title, audience, message..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="lbc-input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Archived">Archived</option>
            </select>
          </div>

          <div className="lbc-list">
            {filtered.length === 0 ? (
              <p className="lbc-empty">No broadcasts match this filter.</p>
            ) : (
              filtered.map((item) => (
                <article
                  key={item.id}
                  className={`lbc-card ${item.status === 'Archived' ? 'archived' : ''}`}
                >
                  <div className="lbc-card-top">
                    <div className="lbc-badges">
                      <span className={`lbc-pill sev-${item.severity.toLowerCase()}`}>
                        {item.severity}
                      </span>
                      <span className={`lbc-pill st-${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                      <span className="lbc-mono">{item.id}</span>
                    </div>
                    <span className="lbc-muted">
                      {item.sentAt} · {item.expiresIn}
                    </span>
                  </div>

                  <h3>{item.title}</h3>
                  <p className="lbc-meta">Target: {item.audience}</p>
                  <p className="lbc-body">{item.message}</p>

                  <div className="lbc-card-actions">
                    <button
                      type="button"
                      className="lbc-mini-btn"
                      onClick={() => toggleArchive(item.id)}
                    >
                      {item.status === 'Active' ? 'Archive' : 'Republish'}
                    </button>
                    <button
                      type="button"
                      className="lbc-mini-btn danger"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default LabBroadcast;