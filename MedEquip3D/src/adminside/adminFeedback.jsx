import React, { useEffect, useMemo, useState } from 'react';
import './adminCSS/adminFeedback.css';

const STORAGE_KEY = 'medequip3d_admin_feedbacks_v1';

const INITIAL_FEEDBACKS = [
  {
    id: 'FB-209',
    role: 'Instructor',
    author: 'Dr. Maria Santos, RN',
    email: 'maria.santos@medequip3d.edu',
    cohort: 'BSN 4A · Critical Care',
    category: '3D / AR Accuracy',
    equipment: 'Mechanical Ventilator',
    rating: 4,
    status: 'Unread',
    submittedAt: '18 mins ago',
    message:
      'PEEP dial labels are crisp on desktop, but in AR mode the alarm reset overlay slightly clips on smaller screens.',
    adminReply: '',
  },
  {
    id: 'FB-208',
    role: 'Student',
    author: 'Camille Reyes',
    email: 'camille.reyes@student.edu',
    cohort: 'BSN 4A · Medication Safety',
    category: 'Simulation UX',
    equipment: 'Volumetric Infusion Pump',
    rating: 5,
    status: 'Unread',
    submittedAt: '1 hour ago',
    message:
      'Step-by-step bolus calculation hints made practicing 125 mL/hr setups much less intimidating before lab check-off.',
    adminReply: '',
  },
  {
    id: 'FB-207',
    role: 'Instructor',
    author: 'Prof. Carlo Mendoza',
    email: 'carlo.mendoza@medequip3d.edu',
    cohort: 'BSN 4B · Diagnostics',
    category: 'Bug Report',
    equipment: 'AED / Defibrillator',
    rating: 2,
    status: 'In Review',
    submittedAt: '4 hours ago',
    message:
      'Audio cue for pad placement occasionally repeats twice after switching cohorts in the rubric view.',
    adminReply: 'Logged for next AR audio patch; reproducing on Android lab tablets.',
  },
  {
    id: 'FB-206',
    role: 'Student',
    author: 'Marco Villanueva',
    email: 'marco.villanueva@student.edu',
    cohort: 'BSN 4B · Diagnostics',
    category: 'Simulation UX',
    equipment: '12-Lead ECG Machine',
    rating: 4,
    status: 'Resolved',
    submittedAt: 'Yesterday',
    message:
      'Would love a quick toggle to hide V1–V6 callouts once we are doing timed OSCE drills.',
    adminReply: 'Shared with curriculum team for upcoming drill mode.',
  },
];

function loadFeedbacks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_FEEDBACKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_FEEDBACKS;
  } catch {
    return INITIAL_FEEDBACKS;
  }
}

const StarRating = ({ value }) => (
  <span className="afb-stars" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <span key={n} className={n <= value ? 'filled' : ''}>
        ★
      </span>
    ))}
  </span>
);

const AdminFeedback = ({
  darkMode = false,
  onBackToHome,
}) => {
  const [items, setItems] = useState(loadFeedbacks);
  const [roleFilter, setRoleFilter] = useState('All'); // 'All' | 'Instructor' | 'Student'
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Unread' | 'In Review' | 'Resolved'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(() => loadFeedbacks()[0]?.id ?? null);
  const [replyDraft, setReplyDraft] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId) || null,
    [items, selectedId]
  );

  useEffect(() => {
    setReplyDraft(selectedItem?.adminReply || '');
  }, [selectedItem?.id, selectedItem?.adminReply]);

  const stats = useMemo(() => {
    const total = items.length;
    const unread = items.filter((i) => i.status === 'Unread').length;
    const bugs = items.filter((i) => i.category === 'Bug Report').length;
    const avgRating =
      total > 0
        ? (items.reduce((sum, i) => sum + (Number(i.rating) || 0), 0) / total).toFixed(1)
        : '0.0';
    return { total, unread, bugs, avgRating };
  }, [items]);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category));
    return ['All', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (roleFilter !== 'All' && item.role !== roleFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.author.toLowerCase().includes(q) ||
        item.equipment.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.cohort.toLowerCase().includes(q)
      );
    });
  }, [items, roleFilter, statusFilter, categoryFilter, search]);

  const updateStatus = (id, nextStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    setNotice(`${id} updated to ${nextStatus}.`);
  };

  const handleSaveReply = (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    const trimmed = replyDraft.trim();
    setItems((prev) =>
      prev.map((item) =>
        item.id === selectedItem.id
          ? {
              ...item,
              adminReply: trimmed,
              status: item.status === 'Unread' ? 'In Review' : item.status,
            }
          : item
      )
    );
    setNotice(`Saved internal note on ${selectedItem.id}.`);
  };

  const handleMarkAllReviewed = () => {
    setItems((prev) =>
      prev.map((item) =>
        item.status === 'Unread' ? { ...item, status: 'In Review' } : item
      )
    );
    setNotice('All unread feedback marked as In Review.');
  };

  return (
    <div className={`afb-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="afb-header">
        <div>
          <p className="afb-eyebrow">Admin Console · Feedback Inbox</p>
          <h1 className="afb-title">Feedbacks</h1>
          <p className="afb-subtitle">
            Incoming simulation notes, bug reports, and OSCE suggestions from
            instructors and students.
          </p>
        </div>

        <div className="afb-header-actions">
          {stats.unread > 0 && (
            <button
              type="button"
              className="afb-btn-ghost"
              onClick={handleMarkAllReviewed}
            >
              Mark unread as in review
            </button>
          )}
          {onBackToHome && (
            <button
              type="button"
              className="afb-btn-primary"
              onClick={onBackToHome}
            >
              Back to Dashboard
            </button>
          )}
        </div>
      </header>

      {notice && (
        <div className="afb-notice" role="status">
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

      <section className="afb-kpis" aria-label="Feedback metrics">
        <div className="afb-kpi">
          <span>Total Submissions</span>
          <strong>{stats.total}</strong>
          <small>Instructors &amp; students</small>
        </div>
        <div className="afb-kpi accent">
          <span>Unread</span>
          <strong>{stats.unread}</strong>
          <small>Awaiting triage</small>
        </div>
        <div className="afb-kpi warn">
          <span>Bug Reports</span>
          <strong>{stats.bugs}</strong>
          <small>Equipment &amp; AR issues</small>
        </div>
        <div className="afb-kpi">
          <span>Avg. Rating</span>
          <strong>{stats.avgRating} / 5</strong>
          <small>Across all cohorts</small>
        </div>
      </section>

      <section className="afb-toolbar" aria-label="Filter feedbacks">
        <div className="afb-role-tabs" role="tablist" aria-label="Sender role">
          {['All', 'Instructor', 'Student'].map((role) => (
            <button
              key={role}
              type="button"
              role="tab"
              aria-selected={roleFilter === role}
              className={`afb-tab ${roleFilter === role ? 'active' : ''}`}
              onClick={() => setRoleFilter(role)}
            >
              {role === 'All' ? 'All Senders' : `${role}s`}
            </button>
          ))}
        </div>

        <div className="afb-filters">
          <input
            type="search"
            className="afb-input"
            placeholder="Search sender, equipment, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="afb-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Category filter"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All categories' : cat}
              </option>
            ))}
          </select>
          <select
            className="afb-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Status filter"
          >
            <option value="All">All statuses</option>
            <option value="Unread">Unread</option>
            <option value="In Review">In Review</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </section>

      <div className="afb-grid">
        <section className="afb-list-panel" aria-label="Feedback entries">
          {filteredItems.length === 0 ? (
            <div className="afb-empty">
              No feedback entries match your current filters.
            </div>
          ) : (
            filteredItems.map((item) => {
              const active = item.id === selectedItem?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`afb-card ${active ? 'selected' : ''} ${
                    item.status === 'Unread' ? 'unread' : ''
                  }`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <div className="afb-card-top">
                    <div className="afb-badges">
                      <span
                        className={`afb-role-pill ${
                          item.role === 'Instructor' ? 'instructor' : 'student'
                        }`}
                      >
                        {item.role}
                      </span>
                      <span className="afb-cat-pill">{item.category}</span>
                    </div>
                    <span className={`afb-status st-${item.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="afb-card-author">
                    <strong>{item.author}</strong>
                    <span>{item.submittedAt}</span>
                  </div>
                  <p className="afb-card-meta">
                    {item.id} · {item.cohort} · {item.equipment}
                  </p>
                  <p className="afb-card-snippet">{item.message}</p>

                  <div className="afb-card-foot">
                    <StarRating value={item.rating} />
                    {item.adminReply && (
                      <span className="afb-replied-tag">Note saved</span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </section>

        <aside className="afb-detail-panel" aria-label="Selected feedback details">
          {!selectedItem ? (
            <div className="afb-empty">Select a feedback entry to inspect.</div>
          ) : (
            <>
              <div className="afb-detail-head">
                <div>
                  <span className="afb-mono">{selectedItem.id}</span>
                  <h2>{selectedItem.author}</h2>
                  <p className="afb-muted">
                    {selectedItem.role} · {selectedItem.email}
                  </p>
                  <p className="afb-muted">
                    {selectedItem.cohort} — <strong>{selectedItem.equipment}</strong>
                  </p>
                </div>
                <StarRating value={selectedItem.rating} />
              </div>

              <div className="afb-message-box">
                <span className="afb-box-label">Submitted Feedback</span>
                <p>{selectedItem.message}</p>
                <small className="afb-muted">
                  Category: {selectedItem.category} · {selectedItem.submittedAt}
                </small>
              </div>

              <div className="afb-status-actions">
                {['Unread', 'In Review', 'Resolved'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`afb-status-btn ${
                      selectedItem.status === st ? 'active' : ''
                    }`}
                    onClick={() => updateStatus(selectedItem.id, st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <form className="afb-reply-form" onSubmit={handleSaveReply}>
                <label htmlFor="afb-reply-input">Internal Admin Response / Note</label>
                <textarea
                  id="afb-reply-input"
                  rows={4}
                  placeholder="Record follow-up actions, ticket IDs, or resolution notes..."
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                />
                <button type="submit" className="afb-btn-primary">
                  Save Admin Note
                </button>
              </form>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default AdminFeedback;