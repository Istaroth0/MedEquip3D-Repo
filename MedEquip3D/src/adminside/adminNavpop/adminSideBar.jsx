import React, { useState, useRef, useEffect } from 'react';
import './adminSideBar.css';

const MedEquipLogo = ({ compact = false }) => (
  <div className="medequip-brand">
    <span className="medequip-logo-badge" aria-hidden="true">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
        <path d="M12 8v8" />
        <path d="M8 12h8" />
      </svg>
    </span>
    {!compact && (
      <span className="brand-text">
        MedEquip<span className="brand-accent">3D</span>
      </span>
    )}
  </div>
);

const CollapseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="9" y1="4" x2="9" y2="20" />
    <polyline points="16 9 13 12 16 15" />
  </svg>
);

const ExpandIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="9" y1="4" x2="9" y2="20" />
    <polyline points="13 9 16 12 13 15" />
  </svg>
);

const HomeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20h14V9.5" />
    <path d="M9.5 20v-6h5v6" />
  </svg>
);

const InstructorsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const StudentsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 10L12 5 2 10l10 5 10-5z" />
    <path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const FlagIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
    <line x1="4" y1="22" x2="4" y2="15" />
  </svg>
);

const LabBroadcastIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m3 11 14-5v12L3 13v-2z" />
    <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    <path d="M20.5 8.5a6 6 0 0 1 0 7" />
  </svg>
);

const FeedbacksNavIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

const AuditIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" />
    <line x1="8" y1="17" x2="13" y2="17" />
  </svg>
);

const BellIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const FeedbackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <line x1="8" y1="9" x2="16" y2="9" />
    <line x1="8" y1="13" x2="13" y2="13" />
  </svg>
);

const SunIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </svg>
);

const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
  </svg>
);

const MoreDotsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="5" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="12" cy="19" r="1.8" />
  </svg>
);

const INITIAL_ADMIN_NOTIFICATIONS = [
  { id: 1, source: 'Instructor', sender: 'Dr. Maria Santos', message: 'Submitted weekly cohort evaluation summary for Section 3-B.', time: '12 mins ago', unread: true },
  { id: 2, source: 'System Flag', sender: 'System Monitor', message: '2 pending instructor accounts are awaiting role verification.', time: '45 mins ago', unread: true },
  { id: 3, source: 'Instructor', sender: 'Prof. Carlo Mendoza', message: 'Flagged an issue with the AED electrode placement audio cue.', time: '3 hours ago', unread: false },
  { id: 4, source: 'System Flag', sender: 'Backup Service', message: 'Nightly database backup completed successfully.', time: 'Yesterday', unread: false },
];

const ADMIN_NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'instructors', label: 'Instructors', icon: InstructorsIcon },
  { id: 'students', label: 'Students', icon: StudentsIcon },
  { id: 'role-requests', label: 'Role Requests', icon: ShieldCheckIcon, badgeKey: 'roles' },
  { id: 'flagged-logs', label: 'Flagged Logs', icon: FlagIcon, badgeKey: 'flags' },
  { id: 'lab-broadcast', label: 'Lab Broadcast', icon: LabBroadcastIcon, badgeKey: 'broadcasts' },
  { id: 'feedbacks', label: 'Feedbacks', icon: FeedbacksNavIcon },
  { id: 'audit-trail', label: 'Audit Trail', icon: AuditIcon },
];

const AdminSideBar = ({
  userName = 'System Admin',
  userEmail = 'admin@medequip.com',
  initials = 'SA',
  darkMode = false,
  collapsed,
  pendingRoleCount = 2,
  openFlagCount = 2,
  activeBroadcastCount = 0,
  onThemeChange,
  onSelectItem,
  onCollapseChange,
  onLogout,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(Boolean(collapsed));
  const isControlled =
    typeof collapsed === 'boolean' && typeof onCollapseChange === 'function';
  const isCollapsed = isControlled ? collapsed : internalCollapsed;

  const [activeNav, setActiveNav] = useState('home');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [activePopup, setActivePopup] = useState(null);
  const [notifications, setNotifications] = useState(INITIAL_ADMIN_NOTIFICATIONS);
  const [notificationFilter, setNotificationFilter] = useState('All');

  const [feedbackCategory, setFeedbackCategory] = useState('Admin Tools');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const sidebarRef = useRef(null);
  const profileMenuRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    if (typeof collapsed === 'boolean') {
      setInternalCollapsed(collapsed);
    }
  }, [collapsed]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setActivePopup(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setActivePopup(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const setCollapsedState = (nextCollapsed) => {
    if (!isControlled) {
      setInternalCollapsed(nextCollapsed);
    }
    if (nextCollapsed) {
      setProfileMenuOpen(false);
      setActivePopup(null);
    }
    if (typeof onCollapseChange === 'function') {
      onCollapseChange(nextCollapsed);
    }
  };

  const handleNavClick = (id, label, extra = {}) => {
    setActiveNav(id);
    setActivePopup(null);
    if (onSelectItem) {
      onSelectItem({ id, label, ...extra });
    }
  };

  const handleThemeToggle = () => {
    if (onThemeChange) {
      onThemeChange(!darkMode);
    }
  };

  const handleTogglePopup = (popupName) => {
    setProfileMenuOpen(false);
    setActivePopup((prev) => (prev === popupName ? null : popupName));
    if (popupName === 'feedback') {
      setFeedbackSent(false);
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setFeedbackSent(true);
    setFeedbackMessage('');
  };

  const filteredNotifications = notifications.filter((item) => {
    if (notificationFilter === 'All') return true;
    if (notificationFilter === 'Instructors') return item.source === 'Instructor';
    if (notificationFilter === 'System Flags') return item.source === 'System Flag';
    return true;
  });

  const themeClass = darkMode ? 'dark' : 'light';

  const getNavBadge = (badgeKey) => {
    if (badgeKey === 'roles') return pendingRoleCount;
    if (badgeKey === 'flags') return openFlagCount;
    if (badgeKey === 'broadcasts') return activeBroadcastCount;
    return 0;
  };

  return (
    <div ref={sidebarRef}>
      <aside
        className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''} ${themeClass}`}
        aria-label="Admin Sidebar Navigation"
      >
        <div className="sidebar-header">
          <a
            href="#home"
            className="brand-logo"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home', 'Home');
            }}
            title="MedEquip3D Admin"
          >
            <MedEquipLogo compact={isCollapsed} />
          </a>

          <button
            type="button"
            className="collapse-btn"
            onClick={() => setCollapsedState(!isCollapsed)}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ExpandIcon /> : <CollapseIcon />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {ADMIN_NAV_ITEMS.map(({ id, label, icon: Icon, badgeKey }) => {
            const badgeValue = badgeKey ? getNavBadge(badgeKey) : 0;
            return (
              <button
                key={id}
                type="button"
                className={`nav-item ${activeNav === id ? 'active' : ''}`}
                onClick={() => handleNavClick(id, label)}
                title={label}
              >
                <span className="nav-icon">
                  <Icon />
                </span>
                {!isCollapsed && <span className="nav-label">{label}</span>}
                {!isCollapsed && badgeValue > 0 && (
                  <span className="nav-badge-subtle">{badgeValue}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className={`nav-item ${activePopup === 'notifications' ? 'active' : ''}`}
            onClick={() => handleTogglePopup('notifications')}
            aria-expanded={activePopup === 'notifications'}
            title="Notifications"
          >
            <span className="nav-icon">
              <BellIcon />
            </span>
            {!isCollapsed && <span className="nav-label">Notifications</span>}
            {!isCollapsed && unreadCount > 0 && (
              <span className="nav-badge-count">{unreadCount}</span>
            )}
          </button>

          <button
            type="button"
            className={`nav-item ${activePopup === 'feedback' ? 'active' : ''}`}
            onClick={() => handleTogglePopup('feedback')}
            aria-expanded={activePopup === 'feedback'}
            title="Send feedback"
          >
            <span className="nav-icon">
              <FeedbackIcon />
            </span>
            {!isCollapsed && <span className="nav-label">Send feedback</span>}
          </button>

          <button
            type="button"
            className="nav-item mode-row"
            onClick={() => {
              if (isCollapsed) handleThemeToggle();
            }}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            <span className="nav-icon">
              {darkMode ? <MoonIcon /> : <SunIcon />}
            </span>
            {!isCollapsed && (
              <span className="nav-label">{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
            )}
            {!isCollapsed && (
              <span
                role="switch"
                tabIndex={0}
                aria-checked={darkMode}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className={`theme-switch ${darkMode ? 'on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleThemeToggle();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    handleThemeToggle();
                  }
                }}
              >
                <span className="theme-switch-track-icon sun-cue" aria-hidden="true">
                  <SunIcon />
                </span>
                <span className="theme-switch-track-icon moon-cue" aria-hidden="true">
                  <MoonIcon />
                </span>
                <span className="theme-switch-thumb">
                  {darkMode ? <MoonIcon /> : <SunIcon />}
                </span>
              </span>
            )}
          </button>

          <div className="profile-card" title={userName} ref={profileMenuRef}>
            <button
              type="button"
              className="profile-avatar"
              onClick={() => {
                setActivePopup(null);
                setProfileMenuOpen((prev) => !prev);
              }}
              aria-label="Account options"
            >
              {initials}
            </button>

            {!isCollapsed && (
              <div className="profile-info">
                <span className="profile-name">{userName}</span>
                <span className="profile-email">{userEmail}</span>
              </div>
            )}

            {!isCollapsed && (
              <button
                type="button"
                className="profile-more-btn"
                onClick={() => {
                  setActivePopup(null);
                  setProfileMenuOpen((prev) => !prev);
                }}
                aria-label="More account options"
                aria-expanded={profileMenuOpen}
              >
                <MoreDotsIcon />
              </button>
            )}

            {profileMenuOpen && (
              <div
                role="menu"
                className={`profile-menu ${isCollapsed ? 'is-collapsed' : ''} ${themeClass}`}
              >
                <button
                  type="button"
                  role="menuitem"
                  className="profile-menu-item"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    handleNavClick('profile', 'Profile');
                  }}
                >
                  Profile
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="profile-menu-item danger"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    if (onLogout) onLogout();
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Notifications Popup */}
      {activePopup === 'notifications' && (
        <div
          role="dialog"
          aria-label="Notifications"
          className={`sidebar-popup ${isCollapsed ? 'is-collapsed' : ''} ${themeClass}`}
        >
          <div className="popup-header">
            <div>
              <h3 className="popup-title">Notifications</h3>
              <p className="popup-subtitle">Instructor updates &amp; system flags</p>
            </div>
            <div className="popup-header-actions">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="popup-action-link"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setActivePopup(null)}
                aria-label="Close notifications"
                className="popup-close-btn"
              >
                &times;
              </button>
            </div>
          </div>

          <div className="notification-tabs">
            {['All', 'Instructors', 'System Flags'].map((tab) => {
              const active = notificationFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setNotificationFilter(tab)}
                  className={`notification-tab ${active ? 'active' : ''}`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="notification-list">
            {filteredNotifications.map((item) => {
              const isFlag = item.source === 'System Flag';
              return (
                <div
                  key={item.id}
                  className={`notification-card ${item.unread ? 'unread' : ''}`}
                >
                  <div className="notification-meta">
                    <span className={`notification-pill ${isFlag ? 'flag' : 'student'}`}>
                      {item.source} · {item.sender}
                    </span>
                    <span className="notification-time">{item.time}</span>
                  </div>
                  <p className="notification-message">{item.message}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Send Feedback Popup */}
      {activePopup === 'feedback' && (
        <div
          role="dialog"
          aria-label="Send feedback"
          className={`sidebar-popup ${isCollapsed ? 'is-collapsed' : ''} ${themeClass}`}
        >
          <div className="popup-header">
            <div>
              <h3 className="popup-title">Send Feedback</h3>
              <p className="popup-subtitle">
                Share notes on MedEquip3D admin tools or system controls
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePopup(null)}
              aria-label="Close feedback"
              className="popup-close-btn"
            >
              &times;
            </button>
          </div>

          {feedbackSent ? (
            <div className="feedback-success">
              <strong>Thank you for your feedback!</strong>
              Your {feedbackCategory.toLowerCase()} note ({feedbackRating}/5) has been
              logged for the MedEquip3D team.
              <div className="feedback-success-actions">
                <button
                  type="button"
                  onClick={() => setFeedbackSent(false)}
                  className="popup-primary-btn"
                >
                  Send another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFeedbackSubmit} className="feedback-form">
              <select
                value={feedbackCategory}
                onChange={(e) => setFeedbackCategory(e.target.value)}
                className="feedback-select"
              >
                <option value="Admin Tools">Admin Tools</option>
                <option value="User Management">User Management</option>
                <option value="Bug Report">Bug Report</option>
              </select>

              <div className="feedback-rating-row">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setFeedbackRating(num)}
                    className={`feedback-rating-btn ${
                      feedbackRating === num ? 'active' : ''
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                placeholder="Write your feedback..."
                value={feedbackMessage}
                onChange={(e) => setFeedbackMessage(e.target.value)}
                className="feedback-textarea"
              />

              <button type="submit" className="popup-primary-btn full-width">
                Submit feedback
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminSideBar;
