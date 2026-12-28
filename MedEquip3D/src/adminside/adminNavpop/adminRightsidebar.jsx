import React, { useEffect, useMemo, useState } from 'react';
import './adminRightsidebar.css';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const EVENTS_STORAGE_KEY = 'medequip3d_lab_events_v1';
const NOTE_STORAGE_KEY = 'medequip3d_lab_note_v1';

const INITIAL_EVENTS = {
  '2026-12-20': [
    { id: 1, time: '09:00 AM', title: 'Mechanical Ventilator Drill', tag: 'Lab' },
    { id: 2, time: '02:00 PM', title: 'Infusion Pump Rubric Review', tag: 'Eval' },
  ],
  '2026-12-22': [
    { id: 3, time: '10:30 AM', title: 'AED / Defibrillator Check-off', tag: 'OSCE' },
  ],
  '2026-12-24': [
    { id: 4, time: '01:00 PM', title: 'Admin Flag Verification', tag: 'Flag' },
  ],
};

const CalendarIcon = () => (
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
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDayKey(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function loadSavedEvents(fallback) {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

const RightSidebar = ({
  darkMode = false,
  collapsed = false,
  onToggleCollapse,
  eventsByDate = INITIAL_EVENTS,
  pendingFlags = 2,
  pendingSubmissions = 4,
  onSelectEvent,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedKey, setSelectedKey] = useState(() => formatDateKey(new Date()));

  const [eventsMap, setEventsMap] = useState(() => loadSavedEvents(eventsByDate));
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newTime, setNewTime] = useState('10:00 AM');
  const [newTitle, setNewTitle] = useState('');
  const [newTag, setNewTag] = useState('Lab');

  const [quickNote, setQuickNote] = useState(() => {
    try {
      return localStorage.getItem(NOTE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(eventsMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [eventsMap]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTE_STORAGE_KEY, quickNote);
    } catch {
      // Ignore storage quota errors
    }
  }, [quickNote]);

  const todayKey = formatDateKey(now);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthLabel = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const liveTimeLabel = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const liveDateLabel = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayIndex; i += 1) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = formatDayKey(year, month, day);
      cells.push({
        type: 'day',
        day,
        key,
        hasEvents: Boolean(eventsMap[key]?.length),
      });
    }
    return cells;
  }, [year, month, eventsMap]);

  const selectedEvents = eventsMap[selectedKey] || [];
  const totalScheduled = Object.values(eventsMap).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0
  );

  const shiftMonth = (delta) => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const jumpToToday = () => {
    const current = new Date();
    setNow(current);
    setViewDate(new Date(current.getFullYear(), current.getMonth(), 1));
    setSelectedKey(formatDateKey(current));
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const entry = {
      id: Date.now(),
      time: newTime.trim() || '09:00 AM',
      title: trimmed,
      tag: newTag,
    };

    setEventsMap((prev) => ({
      ...prev,
      [selectedKey]: [...(prev[selectedKey] || []), entry],
    }));

    setNewTitle('');
    setShowAddEvent(false);
  };

  const handleDeleteEvent = (eventId) => {
    setEventsMap((prev) => {
      const nextDayEvents = (prev[selectedKey] || []).filter(
        (ev) => ev.id !== eventId
      );
      const nextMap = { ...prev };
      if (nextDayEvents.length === 0) {
        delete nextMap[selectedKey];
      } else {
        nextMap[selectedKey] = nextDayEvents;
      }
      return nextMap;
    });
  };

  if (collapsed) {
    return (
      <aside
        className={`right-sidebar collapsed ${darkMode ? 'dark' : 'light'}`}
        aria-label="Schedule and Lab Utility Rail"
      >
        <button
          type="button"
          className="right-rail-expand-btn"
          onClick={onToggleCollapse}
          title={`Open Lab Schedule (${now.getDate()})`}
          aria-label="Open Schedule and Calendar"
        >
          <CalendarIcon />
          <span className="rail-day-num">{now.getDate()}</span>
        </button>

        <span
          className="rail-status-dot"
          title={`${totalScheduled} scheduled lab items`}
        />
      </aside>
    );
  }

  return (
    <aside
      className={`right-sidebar ${darkMode ? 'dark' : 'light'}`}
      aria-label="Schedule and Lab Utility Rail"
    >
      <div className="right-sidebar-header">
        <div className="right-header-copy">
          <p className="right-eyebrow">Lab Schedule</p>
          <h2 className="right-title">{monthLabel}</h2>
          <p className="right-clock" aria-live="polite">
            {liveDateLabel} · <strong>{liveTimeLabel}</strong>
          </p>
        </div>

        <div className="right-header-actions">
          <button
            type="button"
            className="icon-chip-btn today-btn"
            onClick={jumpToToday}
            title="Jump to today"
            aria-label="Jump to today"
          >
            Today
          </button>
          <button
            type="button"
            className="icon-chip-btn"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            title="Previous month"
          >
            &lsaquo;
          </button>
          <button
            type="button"
            className="icon-chip-btn"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            title="Next month"
          >
            &rsaquo;
          </button>
          {onToggleCollapse && (
            <button
              type="button"
              className="icon-chip-btn close-btn"
              onClick={onToggleCollapse}
              aria-label="Collapse right sidebar"
              title="Collapse"
            >
              &times;
            </button>
          )}
        </div>
      </div>

      {/* Compact Queue Pills */}
      <div className="right-queue-row">
        <div className="queue-pill">
          <strong>{pendingSubmissions}</strong>
          <span>Submissions</span>
        </div>
        <div className="queue-pill warn">
          <strong>{pendingFlags}</strong>
          <span>Admin Flags</span>
        </div>
      </div>

      {/* Lab Readiness Strip */}
      <div className="lab-status-strip">
        <span className="status-indicator" aria-hidden="true" />
        <span>ARCore &amp; 3D Lab Ready</span>
        <span className="status-count">{totalScheduled} sessions</span>
      </div>

      {/* Calendar Grid */}
      <div className="mini-calendar">
        <div className="weekdays-row">
          {WEEKDAYS.map((d) => (
            <span key={d} className="weekday-cell">
              {d}
            </span>
          ))}
        </div>

        <div className="days-grid">
          {calendarCells.map((cell) => {
            if (cell.type === 'empty') {
              return <span key={cell.key} className="day-cell empty" />;
            }
            const isSelected = cell.key === selectedKey;
            const isToday = cell.key === todayKey;
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => setSelectedKey(cell.key)}
                className={`day-cell ${isSelected ? 'selected' : ''} ${
                  isToday ? 'today' : ''
                } ${cell.hasEvents ? 'has-events' : ''}`}
              >
                {cell.day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Events for Selected Date */}
      <section className="right-section" aria-label="Selected day agenda">
        <div className="section-heading-row">
          <div>
            <h3>Agenda</h3>
            <span>{selectedKey}</span>
          </div>
          <button
            type="button"
            className="add-agenda-btn"
            onClick={() => setShowAddEvent((prev) => !prev)}
          >
            {showAddEvent ? 'Cancel' : '+ Add'}
          </button>
        </div>

        {showAddEvent && (
          <form className="agenda-form" onSubmit={handleAddEvent}>
            <div className="agenda-form-row">
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="10:00 AM"
                aria-label="Event time"
              />
              <select
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                aria-label="Event tag"
              >
                <option value="Lab">Lab</option>
                <option value="OSCE">OSCE</option>
                <option value="Eval">Eval</option>
                <option value="Flag">Flag</option>
              </select>
            </div>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Session or equipment check..."
              aria-label="Event title"
              required
            />
            <button type="submit" className="agenda-save-btn">
              Save to {selectedKey}
            </button>
          </form>
        )}

        {selectedEvents.length === 0 ? (
          <p className="empty-agenda">No simulations or evaluations scheduled.</p>
        ) : (
          <ul className="agenda-list">
            {selectedEvents.map((ev) => (
              <li key={ev.id} className="agenda-row">
                <button
                  type="button"
                  className="agenda-card"
                  onClick={() => onSelectEvent && onSelectEvent(ev)}
                >
                  <div className="agenda-top">
                    <span className="agenda-time">{ev.time}</span>
                    <span className="agenda-tag">{ev.tag}</span>
                  </div>
                  <strong className="agenda-title">{ev.title}</strong>
                </button>
                <button
                  type="button"
                  className="agenda-remove-btn"
                  onClick={() => handleDeleteEvent(ev.id)}
                  aria-label={`Remove ${ev.title}`}
                  title="Remove session"
                >
                  &times;
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Quick Session Scratchpad */}
      <section className="right-section scratchpad" aria-label="Quick lab notes">
        <div className="section-heading-row">
          <label htmlFor="lab-scratchpad" className="scratchpad-label">
            Quick Lab Note
          </label>
          {quickNote && (
            <button
              type="button"
              className="clear-note-btn"
              onClick={() => setQuickNote('')}
            >
              Clear
            </button>
          )}
        </div>
        <textarea
          id="lab-scratchpad"
          rows={3}
          placeholder="Jot down equipment reminders..."
          value={quickNote}
          onChange={(e) => setQuickNote(e.target.value)}
        />
      </section>
    </aside>
  );
};

export default RightSidebar;