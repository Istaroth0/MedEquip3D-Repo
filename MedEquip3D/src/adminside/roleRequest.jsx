import React, { useEffect, useMemo, useState } from 'react';
import './adminCSS/roleRequest.css';

const STORAGE_KEY = 'medequip3d_temp_role_requests_v1';

const INITIAL_REQUESTS = [
  {
    id: 'REQ-201',
    name: 'Dr. Elena Cruz, RN',
    initials: 'EC',
    email: 'elena.cruz@medequip3d.edu',
    department: 'Respiratory & Critical Care',
    currentRole: 'Pending',
    requestedRole: 'Instructor',
    assignedRole: null,
    status: 'Pending',
    submittedAt: '18m ago',
    reason: 'New clinical faculty handling BSN 4A mechanical ventilator OSCE labs.',
    credentials: 'PRC RN License #0842190 · MAN',
  },
  {
    id: 'REQ-202',
    name: 'Prof. Gabriel Tan, RN',
    initials: 'GT',
    email: 'gabriel.tan@medequip3d.edu',
    department: 'Simulation Operations',
    currentRole: 'Instructor',
    requestedRole: 'Admin',
    assignedRole: null,
    status: 'Pending',
    submittedAt: '1h ago',
    reason: 'Needs admin access to manage faculty schedules, section rosters, and flagged logs.',
    credentials: 'Lab Coordinator · Level 4 Simulation Lead',
  },
  {
    id: 'REQ-203',
    name: 'Clarissa Navarro, RN',
    initials: 'CN',
    email: 'clarissa.navarro@medequip3d.edu',
    department: 'Emergency & Resuscitation',
    currentRole: 'Pending',
    requestedRole: 'Instructor',
    assignedRole: 'Instructor',
    status: 'Approved',
    submittedAt: 'Yesterday',
    reason: 'Assigned to supervise AED & defibrillation simulation sessions.',
    credentials: 'ACLS Certified · Clinical Coordinator',
  },
  {
    id: 'REQ-204',
    name: 'Kevin Bautista',
    initials: 'KB',
    email: 'kevin.bautista@medequip3d.edu',
    department: 'Unassigned',
    currentRole: 'Student',
    requestedRole: 'Admin',
    assignedRole: null,
    status: 'Rejected',
    submittedAt: '2d ago',
    reason: 'Requested elevated dashboard permissions for group testing.',
    credentials: 'No faculty record attached',
  },
];

function loadRequests() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_REQUESTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_REQUESTS;
  } catch {
    return INITIAL_REQUESTS;
  }
}

const RoleRequest = ({ darkMode = false, onBackToHome }) => {
  const [requests, setRequests] = useState(() => loadRequests());
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(
    () => loadRequests()[0]?.id || null
  );
  const [approvalChoice, setApprovalChoice] = useState('Instructor');
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch {
      // Ignore storage quota errors
    }
  }, [requests]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== 'All' && req.status !== statusFilter) return false;
      if (!q) return true;
      return (
        req.name.toLowerCase().includes(q) ||
        req.email.toLowerCase().includes(q) ||
        req.id.toLowerCase().includes(q) ||
        req.department.toLowerCase().includes(q) ||
        req.requestedRole.toLowerCase().includes(q)
      );
    });
  }, [requests, query, statusFilter]);

  const selectedRequest = useMemo(
    () =>
      requests.find((req) => req.id === selectedId) || filtered[0] || null,
    [requests, filtered, selectedId]
  );

  useEffect(() => {
    if (selectedRequest) {
      setApprovalChoice(
        selectedRequest.assignedRole || selectedRequest.requestedRole || 'Instructor'
      );
    }
  }, [selectedRequest?.id]);

  const stats = useMemo(() => {
    const pending = requests.filter((r) => r.status === 'Pending').length;
    const approved = requests.filter((r) => r.status === 'Approved').length;
    const rejected = requests.filter((r) => r.status === 'Rejected').length;
    const adminApprovals = requests.filter(
      (r) => r.status === 'Approved' && r.assignedRole === 'Admin'
    ).length;
    return { pending, approved, rejected, adminApprovals };
  }, [requests]);

  const handleApprove = (id, roleToAssign) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === id
          ? {
              ...req,
              status: 'Approved',
              assignedRole: roleToAssign,
              submittedAt: 'Just reviewed',
            }
          : req
      )
    );
    setToast(`${id} approved as ${roleToAssign}.`);
  };

  const handleReject = (id) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === id
          ? {
              ...req,
              status: 'Rejected',
              assignedRole: null,
              submittedAt: 'Just reviewed',
            }
          : req
      )
    );
    setToast(`${id} marked as Rejected.`);
  };

  const handleReopen = (id) => {
    setRequests((prev) =>
      prev.map((req) =>
        req.id === id
          ? { ...req, status: 'Pending', submittedAt: 'Reopened just now' }
          : req
      )
    );
    setToast(`${id} moved back to Pending.`);
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setRequests(INITIAL_REQUESTS);
    setSelectedId(INITIAL_REQUESTS[0].id);
    setToast('Temporary role requests reset.');
  };

  return (
    <div className={`rr-page ${darkMode ? 'dark' : 'light'}`}>
      <header className="rr-header">
        <div>
          <p className="rr-eyebrow">Admin Console · Access Control</p>
          <h1 className="rr-title">Role Requests</h1>
          <p className="rr-subtitle">
            Approve accounts as <strong>Instructor</strong> or{' '}
            <strong>Admin</strong>. Stored temporarily in{' '}
            <code>localStorage</code> until connected to Supabase.
          </p>
        </div>

        <div className="rr-actions">
          <button
            type="button"
            className="rr-btn-secondary"
            onClick={handleResetDemo}
          >
            Reset Mock Data
          </button>
          {onBackToHome && (
            <button
              type="button"
              className="rr-btn-secondary"
              onClick={onBackToHome}
            >
              Dashboard
            </button>
          )}
        </div>
      </header>

      {toast && (
        <div className="rr-toast" role="status">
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

      <section className="rr-kpis" aria-label="Role request metrics">
        <div className="rr-kpi">
          <span>Pending Review</span>
          <strong>{stats.pending}</strong>
        </div>
        <div className="rr-kpi">
          <span>Approved</span>
          <strong>{stats.approved}</strong>
        </div>
        <div className="rr-kpi">
          <span>Approved as Admin</span>
          <strong>{stats.adminApprovals}</strong>
        </div>
        <div className="rr-kpi">
          <span>Rejected</span>
          <strong>{stats.rejected}</strong>
        </div>
      </section>

      <div className="rr-toolbar">
        <input
          type="search"
          className="rr-search"
          placeholder="Search ID, name, email, department..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="rr-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="rr-layout">
        <section className="rr-list" aria-label="Role requests queue">
          {filtered.length === 0 ? (
            <p className="rr-empty">No role requests match this filter.</p>
          ) : (
            filtered.map((req) => {
              const isSelected = selectedRequest?.id === req.id;
              return (
                <article
                  key={req.id}
                  className={`rr-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedId(req.id)}
                >
                  <div className="rr-card-top">
                    <div className="rr-avatar">{req.initials}</div>
                    <div className="rr-card-meta">
                      <strong>{req.name}</strong>
                      <span>
                        {req.id} · {req.department}
                      </span>
                    </div>
                    <span className={`rr-pill ${req.status.toLowerCase()}`}>
                      {req.status}
                    </span>
                  </div>

                  <p className="rr-email">{req.email}</p>

                  <div className="rr-role-row">
                    <span>
                      Current: <strong>{req.currentRole}</strong>
                    </span>
                    <span>
                      Requested: <strong>{req.requestedRole}</strong>
                    </span>
                  </div>

                  {req.assignedRole && (
                    <p className="rr-assigned">
                      Assigned Role: <strong>{req.assignedRole}</strong>
                    </p>
                  )}

                  <div className="rr-card-footer">
                    <span>{req.submittedAt}</span>
                    {req.status === 'Pending' && (
                      <div
                        className="rr-quick-actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="rr-mini-btn"
                          onClick={() => handleApprove(req.id, 'Instructor')}
                        >
                          Approve Instructor
                        </button>
                        <button
                          type="button"
                          className="rr-mini-btn admin"
                          onClick={() => handleApprove(req.id, 'Admin')}
                        >
                          Approve Admin
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>

        <aside className="rr-detail" aria-label="Selected role request details">
          {selectedRequest ? (
            <>
              <div className="rr-detail-head">
                <div className="rr-avatar lg">{selectedRequest.initials}</div>
                <div>
                  <span className="rr-id">{selectedRequest.id}</span>
                  <h2>{selectedRequest.name}</h2>
                  <p>{selectedRequest.email}</p>
                </div>
              </div>

              <div className="rr-detail-badges">
                <span
                  className={`rr-pill ${selectedRequest.status.toLowerCase()}`}
                >
                  {selectedRequest.status}
                </span>
                <span className="rr-muted">{selectedRequest.submittedAt}</span>
              </div>

              <div className="rr-detail-block">
                <h3>Department</h3>
                <p>{selectedRequest.department}</p>
              </div>

              <div className="rr-detail-block">
                <h3>Credentials</h3>
                <p>{selectedRequest.credentials}</p>
              </div>

              <div className="rr-detail-block">
                <h3>Request Reason</h3>
                <p className="rr-reason">{selectedRequest.reason}</p>
              </div>

              <div className="rr-detail-block">
                <h3>Assign Role</h3>
                <select
                  className="rr-select full"
                  value={approvalChoice}
                  onChange={(e) => setApprovalChoice(e.target.value)}
                >
                  <option value="Instructor">Instructor</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="rr-detail-actions">
                <button
                  type="button"
                  className="rr-btn-primary"
                  onClick={() =>
                    handleApprove(selectedRequest.id, approvalChoice)
                  }
                >
                  Approve as {approvalChoice}
                </button>
                {selectedRequest.status !== 'Rejected' ? (
                  <button
                    type="button"
                    className="rr-btn-danger"
                    onClick={() => handleReject(selectedRequest.id)}
                  >
                    Reject
                  </button>
                ) : (
                  <button
                    type="button"
                    className="rr-btn-secondary"
                    onClick={() => handleReopen(selectedRequest.id)}
                  >
                    Reopen
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="rr-empty">Select a request to review details.</p>
          )}
        </aside>
      </div>
    </div>
  );
};

export default RoleRequest;