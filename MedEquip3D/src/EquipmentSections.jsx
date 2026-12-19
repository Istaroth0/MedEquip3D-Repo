import React, { useState } from 'react';
import { EQUIPMENT_SECTIONS } from './equipmentSectionsData.js';
import './EquipmentSections.css';

const EquipmentSections = ({
  darkMode = false,
  onOpenSection,
  onBackToHome,
}) => {
  const [query, setQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState(null);

  const filtered = EQUIPMENT_SECTIONS.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q)
    );
  });

  const handleCardClick = (item) => {
    setSelectedSection(item);
    if (onOpenSection) {
      onOpenSection(item);
    }
  };

  return (
    <div className={`cls-board ${darkMode ? 'dark' : 'light'}`}>
      <header className="cls-header">
        <div>
          <p className="cls-eyebrow">Equipment Sections</p>
          <h1 className="cls-title">Classes &amp; Equipment</h1>
          <p className="cls-subtitle">
            Each card is a section from <code>equipmentSections.js</code>. Add an entry there to spawn a new card.
          </p>
        </div>

        <div className="cls-actions">
          <input
            type="search"
            className="cls-search"
            placeholder="Search equipment or section..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search equipment sections"
          />
          {onBackToHome && (
            <button
              type="button"
              className="cls-btn-secondary"
              onClick={onBackToHome}
            >
              Dashboard
            </button>
          )}
        </div>
      </header>

      <section className="cls-grid" aria-label="Equipment section cards">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="cls-card"
            onClick={() => handleCardClick(item)}
          >
            <div
              className="cls-banner"
              style={{ backgroundColor: item.accent || '#058237' }}
            >
              <span className="cls-section-pill">{item.section}</span>
              <h2 className="cls-card-title">{item.title}</h2>
              <p className="cls-instructor">{item.instructor}</p>
            </div>

            <div className="cls-body">
              <p className="cls-summary">{item.summary}</p>
              <div className="cls-meta">
                <span>{item.studentsCount} trainees</span>
                <span className="cls-due">{item.nextDue}</span>
              </div>
            </div>

            <div className="cls-footer">
              <span className="cls-status">{item.status}</span>
              <span className="cls-open-link">Open section &rarr;</span>
            </div>
          </article>
        ))}
      </section>

      {selectedSection && (
        <div className="cls-drawer-note" role="status">
          Selected: <strong>{selectedSection.title}</strong> ({selectedSection.section})
        </div>
      )}
    </div>
  );
};

export default EquipmentSections;