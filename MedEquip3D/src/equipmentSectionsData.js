export const EQUIPMENT_SECTIONS_STORAGE_KEY = 'medequip3d_equipment_sections_v1';

export const INITIAL_EQUIPMENT_SECTIONS = [
  {
    id: 'ventilator-a',
    title: 'Mechanical Ventilator',
    section: 'BSN 4A · Respiratory Lab',
    accent: '#058237',
    status: 'Active',
    summary: 'Airway modes, PEEP adjustments, and high-pressure alarm drills.',
    nextDue: 'OSCE Check-off · Fri',
  },
  {
    id: 'infusion-b',
    title: 'Volumetric Infusion Pump',
    section: 'BSN 4A · Medication Safety',
    accent: '#2563eb',
    status: 'In Review',
    summary: 'Flow-rate math, drug library checks, and occlusion troubleshooting.',
    nextDue: '2 logs flagged',
  },
  {
    id: 'aed-c',
    title: 'AED & Defibrillator',
    section: 'BSN 4B · Resuscitation',
    accent: '#d97706',
    status: 'Active',
    summary: 'Pad placement, rhythm pauses, and shock clearance practice.',
    nextDue: 'Simulation Lab · Tue',
  },
  {
    id: 'ecg-d',
    title: '12-Lead ECG Machine',
    section: 'BSN 4B · Diagnostics',
    accent: '#0d9488',
    status: 'Active',
    summary: 'V1–V6 electrode placement, artifact checks, and calibration.',
    nextDue: 'AR Walkthrough · Thu',
  },
];

export const EQUIPMENT_SECTIONS = INITIAL_EQUIPMENT_SECTIONS;

function slugifyId(title = '') {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'section'}-${suffix}`;
}

export function loadEquipmentSections() {
  try {
    const raw = localStorage.getItem(EQUIPMENT_SECTIONS_STORAGE_KEY);
    if (!raw) return INITIAL_EQUIPMENT_SECTIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_EQUIPMENT_SECTIONS;
  } catch {
    return INITIAL_EQUIPMENT_SECTIONS;
  }
}

export function saveEquipmentSections(sections) {
  try {
    localStorage.setItem(
      EQUIPMENT_SECTIONS_STORAGE_KEY,
      JSON.stringify(sections)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function createEquipmentSection(sections, payload) {
  const nextSection = {
    id: payload.id || slugifyId(payload.title),
    title: (payload.title || '').trim(),
    section: (payload.section || 'BSN 4A · Lab').trim(),
    accent: payload.accent || '#058237',
    status: payload.status || 'Active',
    summary: (payload.summary || '').trim(),
    nextDue: (payload.nextDue || 'Scheduled').trim(),
  };
  const updated = [nextSection, ...sections];
  saveEquipmentSections(updated);
  return { section: nextSection, sections: updated };
}

export function getEquipmentSectionById(sections, id) {
  return sections.find((item) => item.id === id) || null;
}

export function updateEquipmentSection(sections, id, patch) {
  const updated = sections.map((item) =>
    item.id === id
      ? {
          ...item,
          ...patch,
          title: (patch.title ?? item.title).trim(),
          section: (patch.section ?? item.section).trim(),
          summary: (patch.summary ?? item.summary).trim(),
          nextDue: (patch.nextDue ?? item.nextDue).trim(),
        }
      : item
  );
  saveEquipmentSections(updated);
  return updated;
}

export function deleteEquipmentSection(sections, id) {
  const updated = sections.filter((item) => item.id !== id);
  saveEquipmentSections(updated);
  return updated;
}

export function resetEquipmentSections() {
  saveEquipmentSections(INITIAL_EQUIPMENT_SECTIONS);
  return INITIAL_EQUIPMENT_SECTIONS;
}