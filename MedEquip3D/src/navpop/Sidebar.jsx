import React, { useState, useRef, useEffect } from 'react';
import { EQUIPMENT_SECTIONS } from '../equipmentSectionsData.js';
import './Sidebar.css';

const MedEquipLogo = ({ collapsed }) => (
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
    {!collapsed && (
      <span className="brand-text">
        MedEquip<span className="brand-accent">3D</span>
      </span>
    )}
  </div>
);

const CollapseIcon = ({ collapsed }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="9" y1="4" x2="9" y2="20" />
    {collapsed ? (
      <polyline points="13 9 16 12 13 15" />
    ) : (
      <polyline points="16 9 13 12 16 15" />
    )}
  </svg>
);

const HomeIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20h14V9.5" />
    <path d="M9.5 20v-6h5v6" />
  </svg>
);

const ModulesIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
    <line x1="12" y1="11" x2="12" y2="15" />
    <line x1="10" y1="13" x2="14" y2="13" />
  </svg>
);

const ChevronDownIcon = ({ rotated }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`chevron-icon ${rotated ? 'rotated' : ''}`}
    aria-hidden="true"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const BellIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const FeedbackIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <line x1="8" y1="9" x2="16" y2="9" />
    <line x1="8" y1="13" x2="13" y2="13" />
  </svg>
);

const SunIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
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
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
  </svg>
);

const MoreDotsIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <circle cx="12" cy="5" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="12" cy="19" r="1.8" />
  </svg>
);

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    source: 'Student',
    sender: 'Camille Reyes',
    message: 'Completed Mechanical Ventilator alarm drill and requested rubric review.',
    time: '8 mins ago',
    unread: true,
  },
  {
    id: 2,
    source: 'Admin Flag',
    sender: 'System Admin',
    message: 'Flagged 2 infusion pump evaluation logs for dosage rate verification.',
    time: '34 mins ago',
    unread: true,
  },
  {
    id: 3,
    source: 'Student',
    sender: 'Marco Villanueva',
    message: 'Asked a question on 12-lead ECG electrode placement in AR mode.',
    time: '2 hours ago',
    unread: false,
  },
  {
    id: 4,
    source: 'Admin Flag',
    sender: 'Lab Coordinator',
    message: 'Reminder: Submit weekly cohort evaluation summary before Friday.',
    time: 'Yesterday',
    unread: false,
  },
];

const KNOWN_SECTIONS_KEY = 'medequip3d_known_section_ids';

const Sidebar = ({
  userName = 'Dr. Maria Santos, RN',
  userEmail = 'maria.santos@medequip3d.edu',
  initials = 'MS',
  darkMode = false,
  onThemeChange,
  onSelectItem,
  onCollapseChange,
  onLogout,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [modulesOpen, setModulesOpen] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [newSections, setNewSections] = useState([]);
  const [showNewSectionPopup, setShowNewSectionPopup] = useState(false);

  const [activePopup, setActivePopup] = useState(null);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [notificationFilter, setNotificationFilter] = useState('All');

  const [feedbackCategory, setFeedbackCategory] = useState('Simulation UX');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const sidebarRef = useRef(null);
  const profileMenuRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const currentIds = EQUIPMENT_SECTIONS.map((s) => s.id);
    let knownIds = [];
    try {
      knownIds = JSON.parse(localStorage.getItem(KNOWN_SECTIONS_KEY) || '[]');
    } catch {
      knownIds = [];
    }

    if (knownIds.length === 0) {
      localStorage.setItem(KNOWN_SECTIONS_KEY, JSON.stringify(currentIds));
      return;
    }

    const added = EQUIPMENT_SECTIONS.filter((s) => !knownIds.includes(s.id));
    if (added.length > 0) {
      setNewSections(added);
      setShowNewSectionPopup(true);
      setModulesOpen(true);
      localStorage.setItem(KNOWN_SECTIONS_KEY, JSON.stringify(currentIds));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setActivePopup(null);
        setShowNewSectionPopup(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setActivePopup(null);
        setShowNewSectionPopup(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const updateCollapsed = (nextState) => {
    setIsCollapsed(nextState);
    if (nextState) {
      setProfileMenuOpen(false);
    }
    if (onCollapseChange) {
      onCollapseChange(nextState);
    }
  };

  const handleToggleCollapse = () => {
    updateCollapsed(!isCollapsed);
  };

  const handleNavClick = (id, label, extra = {}) => {
    setActiveNav(id);
    setActivePopup(null);
    setShowNewSectionPopup(false);
    if (onSelectItem) {
      onSelectItem({ id, label, ...extra });
    }
  };

  const handleModulesClick = () => {
    setActivePopup(null);
    setShowNewSectionPopup(false);
    if (isCollapsed) {
      updateCollapsed(false);
      setModulesOpen(true);
      handleNavClick('sections', 'Equipment Sections');
      return;
    }
    setModulesOpen((prev) => !prev);
    handleNavClick('sections', 'Equipment Sections');
  };

  const handleThemeToggle = () => {
    if (onThemeChange) {
      onThemeChange(!darkMode);
    }
  };

  const handleTogglePopup = (popupName) => {
    setProfileMenuOpen(false);
    setShowNewSectionPopup(false);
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
    if (notificationFilter === 'Students') return item.source === 'Student';
    if (notificationFilter === 'Admin Flags') return item.source === 'Admin Flag';
    return true;
  });

  const newSectionIds = new Set(newSections.map((s) => s.id));
  const themeClass = darkMode ? 'dark' : 'light';
  const popupPositionClass = isCollapsed ? 'is-collapsed' : 'is-expanded';

  return (
    <div ref={sidebarRef}>
      <aside
        className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${themeClass}`}
        aria-label="Sidebar Navigation"
      >
        <div className="sidebar-header">
          <a
            href="#home"
            className="brand-logo"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home', 'Home');
            }}
            title="MedEquip3D"
          >
            <MedEquipLogo collapsed={isCollapsed} />
          </a>

          <button
            type="button"
            className="collapse-btn"
            onClick={handleToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <CollapseIcon collapsed={isCollapsed} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-item ${activeNav === 'home' ? 'active' : ''}`}
            onClick={() => handleNavClick('home', 'Home')}
            title="Home"
          >
            <span className="nav-icon">
              <HomeIcon />
            </span>
            <span className="nav-label">Home</span>
          </button>

          <div className="nav-group">
            <button
              type="button"
              className={`nav-item ${
                activeNav === 'sections' || EQUIPMENT_SECTIONS.some((s) => s.id === activeNav)
                  ? 'active'
                  : ''
              }`}
              onClick={handleModulesClick}
              aria-expanded={!isCollapsed && modulesOpen}
              title="Equipment Sections"
            >
              <span className="nav-icon">
                <ModulesIcon />
              </span>
              <span className="nav-label">Equipment Sections</span>
              {!isCollapsed && newSections.length > 0 && (
                <span className="nav-badge-new">NEW</span>
              )}
              {!isCollapsed && (
                <span className="nav-chevron">
                  <ChevronDownIcon rotated={modulesOpen} />
                </span>
              )}
            </button>

            {!isCollapsed && modulesOpen && (
              <div className="subnav-list">
                {EQUIPMENT_SECTIONS.map((sec) => {
                  const isNewlyAdded = newSectionIds.has(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      className={`subnav-item ${activeNav === sec.id ? 'active' : ''}`}
                      onClick={() =>
                        handleNavClick(sec.id, sec.title, { section: sec })
                      }
                    >
                      <span className="subnav-label">{sec.title}</span>
                      {isNewlyAdded && (
                        <span className="subnav-badge-new">NEW</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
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
            <span className="nav-label">Notifications</span>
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
            <span className="nav-label">Send feedback</span>
          </button>

          <button
            type="button"
            className="nav-item mode-row"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            onClick={() => {
              if (isCollapsed) handleThemeToggle();
            }}
          >
            <span className="nav-icon">
              {darkMode ? <MoonIcon /> : <SunIcon />}
            </span>
            <span className="nav-label">{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
            {!isCollapsed && (
              <span
                role="switch"
                tabIndex={0}
                aria-checked={darkMode}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={
                  darkMode
                    ? 'Dark Mode ON (Click for Light Mode)'
                    : 'Light Mode ON (Click for Dark Mode)'
                }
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

          <div
            className="profile-card"
            title={userName}
            ref={profileMenuRef}
          >
            <button
              type="button"
              className="profile-avatar"
              onClick={() => {
                if (isCollapsed) {
                  setActivePopup(null);
                  setShowNewSectionPopup(false);
                  setProfileMenuOpen((prev) => !prev);
                }
              }}
              aria-label={isCollapsed ? 'Open account menu' : undefined}
              aria-expanded={isCollapsed ? profileMenuOpen : undefined}
            >
              {initials}
            </button>

            {!isCollapsed && (
              <>
                <div className="profile-info">
                  <span className="profile-name">{userName}</span>
                  <span className="profile-email">{userEmail}</span>
                </div>
                <button
                  type="button"
                  className="profile-more-btn"
                  onClick={() => {
                    setActivePopup(null);
                    setShowNewSectionPopup(false);
                    setProfileMenuOpen((prev) => !prev);
                  }}
                  aria-label="More account options"
                  aria-expanded={profileMenuOpen}
                >
                  <MoreDotsIcon />
                </button>
              </>
            )}

            {profileMenuOpen && (
              <div
                role="menu"
                className={`profile-menu ${themeClass} ${popupPositionClass}`}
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

      {/* New Equipment Section Pop-up */}
      {showNewSectionPopup && newSections.length > 0 && (
        <div
          role="dialog"
          aria-label="New equipment sections detected"
          className={`sidebar-popup new-section-popup ${themeClass} ${popupPositionClass}`}
        >
          <div className="popup-header">
            <strong className="popup-accent-title">New Section Added</strong>
            <button
              type="button"
              onClick={() => setShowNewSectionPopup(false)}
              aria-label="Close new section popup"
              className="popup-close-btn"
            >
              &times;
            </button>
          </div>
          <p className="popup-subtitle">
            Detected in <code>equipmentSectionsData.js</code>:
          </p>
          <div className="new-section-list">
            {newSections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleNavClick(sec.id, sec.title, { section: sec })}
                className="new-section-item"
              >
                {sec.title} · <span>{sec.section}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Notifications Popup */}
      {activePopup === 'notifications' && (
        <div
          role="dialog"
          aria-label="Notifications"
          className={`sidebar-popup ${themeClass} ${popupPositionClass}`}
        >
          <div className="popup-header">
            <div>
              <h3 className="popup-title">Notifications</h3>
              <p className="popup-subtitle">Student submissions &amp; admin flags</p>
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
            {['All', 'Students', 'Admin Flags'].map((tab) => {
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
              const isFlag = item.source === 'Admin Flag';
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
          className={`sidebar-popup ${themeClass} ${popupPositionClass}`}
        >
          <div className="popup-header">
            <div>
              <h3 className="popup-title">Send Feedback</h3>
              <p className="popup-subtitle">
                Share notes on MedEquip3D simulations or lab tools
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
                <option value="Simulation UX">Simulation UX</option>
                <option value="3D / AR Accuracy">3D / AR Accuracy</option>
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

export default Sidebar;