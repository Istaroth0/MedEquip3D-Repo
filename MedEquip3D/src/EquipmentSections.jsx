import React, { useEffect, useMemo, useState } from 'react';
import {
  createEquipmentSection,
  deleteEquipmentSection,
  loadEquipmentSections,
  resetEquipmentSections,
  updateEquipmentSection,
} from './equipmentSectionsData.js';
import './EquipmentSections.css';

const EMPTY_FORM = {
  title: '',
  section: 'BSN 4A · Simulation Lab',
  accent: '#058237',
  status: 'Active',
  summary: '',
  nextDue: 'OSCE Check-off · Next Week',
};

const ACCENT_PRESETS = [
  { label: 'Green', value: '#058237' },
  { label: 'Blue', value: '#2563eb' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Teal', value: '#0d9488' },
  { label: 'Slate', value: '#475569' },
];

const EquipmentSections = ({
  userName = 'Dr. Maria Santos, RN',
  darkMode = false,
  initialSectionId = null,
  onOpenSection,
  onSectionsChange,
  onBackToHome,
}) => {
  const [sections, setSections] = useState(() => loadEquipmentSections());
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedSectionId, setSelectedSectionId] = useState(initialSectionId);

  const [modalState, setModalState] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  useEffect(() => {
    if (onSectionsChange) {
      onSectionsChange(sections);
    }
  }, [sections, onSectionsChange]);

  const selectedSection = useMemo(
    () => sections.find((s) => s.id === selectedSectionId) || null,
    [sections, selectedSectionId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sections.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [sections, query, statusFilter]);

  const openCreateModal = () => {
    setForm(EMPTY_FORM);
    setFormError('');
    setModalState({ mode: 'create', item: null });
  };

  const openEditModal = (e, item) => {
    e.stopPropagation();
    setForm({
      title: item.title,
      section: item.section,
      accent: item.accent || '#058237',
      status: item.status || 'Active',
      summary: item.summary || '',
      nextDue: item.nextDue || '',
    });
    setFormError('');
    setModalState({ mode: 'edit', item });
  };

  const closeModal = () => {
    setModalState(null);
    setFormError('');
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Equipment / section title is required.');
      return;
    }

    if (modalState?.mode === 'edit' && modalState.item) {
      setSections(updateEquipmentSection(sections, modalState.item.id, form));
    } else {
      const { section, sections: nextList } = createEquipmentSection(
        sections,
        form
      );
      setSections(nextList);
      setSelectedSectionId(section.id);
    }

    closeModal();
  };

  const handleConfirmDelete = (id) => {
    setSections(deleteEquipmentSection(sections, id));
    if (selectedSectionId === id) {
      setSelectedSectionId(null);
    }
    setPendingDeleteId(null);
  };

  const handleResetDefaults = () => {
    setSections(resetEquipmentSections());
    setPendingDeleteId(null);
  };

  const handleCardClick = (item) => {
    setSelectedSectionId(item.id);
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
            Create, edit, filter, or remove equipment sections. Changes save
            automatically to <code>localStorage</code>.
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

          <select
            className="cls-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="In Review">In Review</option>
            <option value="Draft">Draft</option>
          </select>

          <button
            type="button"
            className="cls-btn-primary"
            onClick={openCreateModal}
          >
            + New Section
          </button>

          <button
            type="button"
            className="cls-btn-secondary"
            onClick={handleResetDefaults}
            title="Restore default equipment sections"
          >
            Reset
          </button>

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

      {filtered.length === 0 ? (
        <div className="cls-empty">
          <p>No equipment sections match your current filter.</p>
          <button
            type="button"
            className="cls-btn-primary"
            onClick={openCreateModal}
          >
            + Add Equipment Section
          </button>
        </div>
      ) : (
        <section className="cls-grid" aria-label="Equipment section cards">
          {filtered.map((item) => {
            const isSelected = item.id === selectedSectionId;
            const isConfirmingDelete = pendingDeleteId === item.id;

            return (
              <article
                key={item.id}
                className={`cls-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleCardClick(item)}
              >
                <div
                  className="cls-banner"
                  style={{ backgroundColor: item.accent || '#058237' }}
                >
                  <div className="cls-banner-top">
                    <span className="cls-section-pill">{item.section}</span>
                    <div
                      className="cls-card-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="cls-mini-btn"
                        onClick={(e) => openEditModal(e, item)}
                      >
                        Edit
                      </button>
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            className="cls-mini-btn danger-solid"
                            onClick={() => handleConfirmDelete(item.id)}
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            className="cls-mini-btn"
                            onClick={() => setPendingDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="cls-mini-btn danger"
                          onClick={() => setPendingDeleteId(item.id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <h2 className="cls-card-title">{item.title}</h2>
                  <p className="cls-instructor">{userName}</p>
                </div>

                <div className="cls-body">
                  <p className="cls-summary">
                    {item.summary || 'No description provided yet.'}
                  </p>
                  <div className="cls-meta">
                    <span className="cls-due">{item.nextDue}</span>
                  </div>
                </div>

                <div className="cls-footer">
                  <span className="cls-status">{item.status}</span>
                  <span className="cls-open-link">Open section &rarr;</span>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {selectedSection && (
        <div className="cls-drawer-note" role="status">
          Selected: <strong>{selectedSection.title}</strong> (
          {selectedSection.section} · {selectedSection.status})
        </div>
      )}

      {modalState && (
        <div
          className="cls-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={
            modalState.mode === 'edit'
              ? 'Edit equipment section'
              : 'Create equipment section'
          }
          onClick={closeModal}
        >
          <div className="cls-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cls-modal-header">
              <h2>
                {modalState.mode === 'edit'
                  ? 'Edit Equipment Section'
                  : 'New Equipment Section'}
              </h2>
              <button
                type="button"
                className="cls-close-btn"
                onClick={closeModal}
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            <form className="cls-form" onSubmit={handleSaveForm}>
              {formError && <p className="cls-error">{formError}</p>}

              <label className="cls-field">
                <span>Equipment Title *</span>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Portable Ultrasound"
                  required
                />
              </label>

              <div className="cls-form-row">
                <label className="cls-field">
                  <span>Section / Cohort</span>
                  <input
                    type="text"
                    value={form.section}
                    onChange={(e) =>
                      setForm({ ...form, section: e.target.value })
                    }
                    placeholder="BSN 4A · Lab"
                  />
                </label>

                <label className="cls-field">
                  <span>Status</span>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="In Review">In Review</option>
                    <option value="Draft">Draft</option>
                  </select>
                </label>
              </div>

              <label className="cls-field">
                <span>Next Checkpoint / Due</span>
                <input
                  type="text"
                  value={form.nextDue}
                  onChange={(e) =>
                    setForm({ ...form, nextDue: e.target.value })
                  }
                  placeholder="OSCE Check-off · Fri"
                />
              </label>

              <label className="cls-field">
                <span>Summary</span>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  placeholder="Key competencies, safety checks, or AR notes..."
                />
              </label>

              <div className="cls-field">
                <span>Banner Accent</span>
                <div className="cls-swatches">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      className={`cls-swatch ${
                        form.accent === preset.value ? 'active' : ''
                      }`}
                      style={{ backgroundColor: preset.value }}
                      onClick={() =>
                        setForm({ ...form, accent: preset.value })
                      }
                      aria-label={preset.label}
                      title={preset.label}
                    />
                  ))}
                </div>
              </div>

              <div className="cls-modal-footer">
                <button
                  type="button"
                  className="cls-btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="cls-btn-primary">
                  {modalState.mode === 'edit' ? 'Save Changes' : 'Create Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EquipmentSections;