import React, { useMemo, useState } from 'react';
import './RightSidebar.css';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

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

function formatDateKey(year, month, day) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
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
  const [viewDate, setViewDate] = useState(() => new Date(2026, 11, 20)); // Dec 2026
  const [selectedKey, setSelectedKey] = useState('2026-12-20');
  const [quickNote, setQuickNote] = useState('');

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthLabel = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayIndex; i += 1) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = formatDateKey(year, month, day);
      cells.push({
        type: 'day',
        day,
        key,
        hasEvents: Boolean(eventsByDate[key]?.length),
      });
    }
    return cells;
  }, [year, month, eventsByDate]);

  const selectedEvents = eventsByDate[selectedKey] || [];

  const shiftMonth = (delta) => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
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
          title="Open Schedule & Calendar"
          aria-label="Open Schedule and Calendar"
        >
          <span className="rail-dot" />
          <span className="rail-label">Cal</span>
        </button>
      </aside>
    );
  }

  return (
    <aside
      className={`right-sidebar ${darkMode ? 'dark' : 'light'}`}
      aria-label="Schedule and Lab Utility Rail"
    >
      <div className="right-sidebar-header">
        <div>
          <p className="right-eyebrow">Lab Schedule</p>
          <h2 className="right-title">{monthLabel}</h2>
        </div>

        <div className="right-header-actions">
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
              className="icon-chip-btn"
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
            const isToday = cell.key === '2026-12-20';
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
          <h3>Agenda</h3>
          <span>{selectedKey}</span>
        </div>

        {selectedEvents.length === 0 ? (
          <p className="empty-agenda">No simulations or evaluations scheduled.</p>
        ) : (
          <ul className="agenda-list">
            {selectedEvents.map((ev) => (
              <li key={ev.id}>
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
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Quick Session Scratchpad */}
      <section className="right-section scratchpad" aria-label="Quick lab notes">
        <label htmlFor="lab-scratchpad" className="scratchpad-label">
          Quick Lab Note
        </label>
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