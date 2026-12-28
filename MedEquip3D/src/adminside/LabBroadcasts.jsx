import React, { useEffect, useMemo, useState } from 'react';
import './adminCSS/LabBroadcast.css';

const STORAGE_KEY = 'medequip3d_lab_broadcasts_v1';

const INITIAL_BROADCASTS = [
  {
    id: 'BC-304',
    title: 'AED Station 2 Calibration & Audio Check',
    audience: 'Instructors & Students',
    cohort: 'All Level 4 Cohorts',
    priority: 'Maintenance',
    status: 'Active',
    author: 'System Admin',
    createdAt: 'Today · 03:40 AM',
    expiresAt: '2026-12-31',
    message:
      'AED / Defibrillator station 2 is undergoing electrode pad sensor calibration. Use Station 1 or AR desktop preview for morning drills.',
  },
  {
    id: 'BC-303',
    title: 'OSCE Check-Off Rubric Update',
    audience: 'Instructors',
    cohort: 'BSN 4A & BSN 4B',
    priority: 'Notice',
    status: 'Active',
    author: 'System Admin',
    createdAt: 'Yesterday · 05:15 PM',
    expiresAt: '2027-01-10',
    message:
      'Please verify 125 mL/hr bolus dosage confirmation before signing off volumetric infusion pump evaluations.',
  },
  {
    id: 'BC-302',
    title: 'Nightly ARCore Node Maintenance Window',
    audience: 'Students',
    cohort: 'BSN 4B · Diagnostics',
    priority: 'Urgent',
    status: 'Scheduled',
    author: 'System Admin',
    createdAt: '2026-12-27 · 02:00 PM',
    expiresAt: '2026-12-30',
    message:
      'Cloud sync for 3D ECG overlays pauses briefly from 11:30 PM to 12:00 AM. Save local lab notes beforehand.',
  },
  {
    id: 'BC-301',
    title: 'Fall Lab Orientation Deck Archived',
    audience: 'All Users',
    cohort: 'All Cohorts',
    priority: 'Notice',
    status: 'Archived',
    author: 'System Admin',
    createdAt: '2026-12-20 · 09:00 AM',
    expiresAt: '2026-12-26',
    message:
      'Previous semester onboarding slides have been moved to the department archive.',
  },
];

function loadBroadcasts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BROADCASTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_BROADCASTS;
  } catch {
    return INITIAL_BROADCASTS;
  }
}

const AUDIENCES = ['All Users', 'Instructors & Students', 'Instructors', 'Students'];
const COHORTS = [
  'All Level 4 Cohorts',
  'All Cohorts',
  'BSN 4A · Medication Safety',
  'BSN 4B · Diagnostics',
  'BSN 4A & BSN 4B',
];
const PRIORITIES = ['Notice', 'Maintenance', 'Urgent'];

const LabBroadcasts = ({
  userName = 'System Admin',
  darkMode = false,
  onBackToHome,
}) => {
  const [broadcasts, setBroadcasts] = useState(loadBroadcasts);
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Active' | 'Scheduled' | 'Archived'
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState('Instructors & Students');
  const [cohort, setCohort] = useState('All Level 4 Cohorts');
  const [priority, setPriority] = useState('Notice');
  const [status, setStatus] = useState('Active');
  const [expiresAt, setExpiresAt] = useState('2027-01-15');
  const [message, setMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(broadcasts));
    } catch {
      // Ignore storage quota errors
    }
  }, [broadcasts]);

  const stats = useMemo(() => {
    const total = broadcasts.length;
    const active = broadcasts.filter((b) => b.status === 'Active').length;
    const scheduled = broadcasts.filter((b) => b.status === 'Scheduled').length;
    const urgent = broadcasts.filter(
      (b) => b.priority === 'Urgent' && b.status !== 'Archived'
    ).length;
    return { total, active, scheduled, urgent };
  }, [broadcasts]);

  const filteredBroadcasts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return broadcasts.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.audience.toLowerCase().includes(q) ||
        item.cohort.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [broadcasts, statusFilter, search]);

  const handlePublish = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    const nextNum = 305 + broadcasts.length;
    const entry = {
      id: `BC-${nextNum}`,
      title: title.trim(),
      audience,
      cohort,
      priority,
      status,
      author: userName,
      createdAt: 'Just now',
      expiresAt: expiresAt || 'No expiry',
      message: message.trim(),
    };

    setBroadcasts((prev) => [entry, ...prev]);
    setTitle('');
    setMessage('');
    setNotice(`Broadcast ${entry.id} (${entry.status.toLowerCase()}) published.`);
  };

  const setBroadcastStatus = (id, nextStatus) => {
    setBroadcasts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    setNotice(`${id} marked as ${nextStatus}.`);
  };

  const handleDelete = (id) => {
    setBroadcasts((prev) => prev.filter((item) => item.id !== id));
    setNotice(`Deleted broadcast ${id}.`);
  };

  return (
    <div className={`lbc-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="lbc-header">
        <div>
          <p className="lbc-eyebrow">Admin Console · Announcements</p>
          <h1 className="lbc-title">Lab Broadcasts</h1>
          <p className="lbc-subtitle">
            Send maintenance alerts, OSCE reminders, and cohort notices across MedEquip3D.
          </p>
        </div>

        {onBackToHome && (
          <button
            type="button"
            className="lbc-btn-ghost"
            onClick={onBackToHome}
          >
            Back to Dashboard
          </button>
        )}
      </header>

      {notice && (
        <div className="lbc-notice" role="status">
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

      <section className="lbc-kpis" aria-label="Broadcast summary metrics">
        <div className="lbc-kpi">
          <span>Total Broadcasts</span>
          <strong>{stats.total}</strong>
          <small>All announcements</small>
        </div>
        <div className="lbc-kpi accent">
          <span>Active</span>
          <strong>{stats.active}</strong>
          <small>Visible to targets</small>
        </div>
        <div className="lbc-kpi info">
          <span>Scheduled</span>
          <strong>{stats.scheduled}</strong>
          <small>Queued windows</small>
        </div>
        <div className="lbc-kpi warn">
          <span>Urgent Open</span>
          <strong>{stats.urgent}</strong>
          <small>High-visibility alerts</small>
        </div>
      </section>

      <div className="lbc-grid">
        {/* Composer */}
        <form className="lbc-composer" onSubmit={handlePublish}>
          <div className="lbc-panel-head">
            <h2>New Broadcast</h2>
            <p>Draft and publish a lab-wide or cohort notice.</p>
          </div>

          <label className="lbc-field">
            Headline
            <input
              type="text"
              placeholder="e.g., Ventilator Station 3 offline for firmware check"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <div className="lbc-row-2">
            <label className="lbc-field">
              Audience
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              >
                {AUDIENCES.map((aud) => (
                  <option key={aud} value={aud}>
                    {aud}
                  </option>
                ))}
              </select>
            </label>

            <label className="lbc-field">
              Priority
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="lbc-row-2">
            <label className="lbc-field">
              Cohort / Lab Scope
              <select
                value={cohort}
                onChange={(e) => setCohort(e.target.value)}
              >
                {COHORTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="lbc-field">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
              </select>
            </label>
          </div>

          <label className="lbc-field">
            Expires On
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </label>

          <label className="lbc-field">
            Message
            <textarea
              rows={4}
              placeholder="Include room numbers, equipment IDs, or instructions for trainees..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </label>

          <button type="submit" className="lbc-btn-primary full">
            Publish Broadcast
          </button>
        </form>

        {/* Feed */}
        <section className="lbc-feed-panel" aria-label="Published broadcasts">
          <div className="lbc-toolbar">
            <div className="lbc-tabs" role="tablist" aria-label="Broadcast status">
              {['All', 'Active', 'Scheduled', 'Archived'].map((st) => (
                <button
                  key={st}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === st}
                  className={`lbc-tab ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>

            <input
              type="search"
              className="lbc-input"
              placeholder="Search broadcasts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="lbc-list">
            {filteredBroadcasts.length === 0 ? (
              <div className="lbc-empty">No broadcasts match your filters.</div>
            ) : (
              filteredBroadcasts.map((item) => (
                <article
                  key={item.id}
                  className={`lbc-card ${item.status === 'Archived' ? 'archived' : ''}`}
                >
                  <div className="lbc-card-top">
                    <div className="lbc-badges">
                      <span className="lbc-mono">{item.id}</span>
                      <span className={`lbc-pill pri-${item.priority.toLowerCase()}`}>
                        {item.priority}
                      </span>
                      <span className={`lbc-pill st-${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </div>
                    <span className="lbc-muted">{item.createdAt}</span>
                  </div>

                  <h3>{item.title}</h3>
                  <p className="lbc-meta">
                    {item.audience} · {item.cohort} · Expires {item.expiresAt}
                  </p>
                  <p className="lbc-body">{item.message}</p>

                  <div className="lbc-card-actions">
                    {item.status !== 'Active' && (
                      <button
                        type="button"
                        className="lbc-mini-btn primary"
                        onClick={() => setBroadcastStatus(item.id, 'Active')}
                      >
                        Activate
                      </button>
                    )}
                    {item.status !== 'Archived' && (
                      <button
                        type="button"
                        className="lbc-mini-btn"
                        onClick={() => setBroadcastStatus(item.id, 'Archived')}
                      >
                        Archive
                      </button>
                    )}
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

export default LabBroadcasts;