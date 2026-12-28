import React, { useState } from 'react';
import './instructorsCSS/Dashboard.css';

const Dashboard = ({ userName = 'Chad Daeniel', darkMode = false }) => {
  const [selectedFilter, setSelectedFilter] = useState('All');

  const stats = [
    {
      id: 'modules',
      label: 'Equipment Modules',
      value: '5',
      note: 'Ventilator, Infusion Pump, AED, Manual Defib, ECG',
      accent: 'green',
    },
    {
      id: 'progress',
      label: 'Simulation Progress',
      value: '78%',
      note: '+12% from last week',
      accent: 'blue',
    },
    {
      id: 'evaluations',
      label: 'Pending Evaluations',
      value: '4',
      note: 'Nursing training checks this week',
      accent: 'amber',
    },
  ];

  const recentActivities = [
    {
      id: 1,
      title: 'Mechanical Ventilator 3D Parameter Walkthrough',
      category: 'Ventilator Module',
      status: 'Completed',
      time: 'Just now',
    },
    {
      id: 2,
      title: 'Volumetric Infusion Pump Flow-Rate Simulation',
      category: 'Infusion Pump Module',
      status: 'In Progress',
      time: '25 mins ago',
    },
    {
      id: 3,
      title: 'AED & Manual Defibrillator Rhythm Check',
      category: 'Defibrillator Module',
      status: 'Active',
      time: '2 hours ago',
    },
    {
      id: 4,
      title: '12-Lead ECG Machine Placement & Calibration',
      category: 'ECG Module',
      status: 'Active',
      time: 'Yesterday',
    },
  ];

  const filters = ['All', 'Completed', 'In Progress', 'Active'];

  const filteredActivities =
    selectedFilter === 'All'
      ? recentActivities
      : recentActivities.filter((item) => item.status === selectedFilter);

  return (
    <div className={`dashboard-page ${darkMode ? 'dark' : 'light'}`}>
      {/* Top Header */}
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">MedEquip3D Overview</p>
          <h1 className="dashboard-title">Welcome back, {userName}</h1>
          <p className="dashboard-subtitle">
            Track your 3D &amp; AR medical equipment training modules, simulations, and evaluations.
          </p>
        </div>

        <div className="header-actions">
          <button type="button" className="dash-btn-secondary">
            Export Report
          </button>
          <button type="button" className="dash-btn-primary">
            + Start Simulation
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <section className="stats-grid" aria-label="Key metrics">
        {stats.map((stat) => (
          <article key={stat.id} className={`stat-card accent-${stat.accent}`}>
            <span className="stat-label">{stat.label}</span>
            <strong className="stat-value">{stat.value}</strong>
            <span className="stat-note">{stat.note}</span>
          </article>
        ))}
      </section>

      {/* Main Content Split */}
      <section className="dashboard-main-grid">
        {/* Recent Activity */}
        <div className="dash-panel activity-panel">
          <div className="panel-top">
            <div>
              <h2 className="panel-title">Recent Activity</h2>
              <p className="panel-subtitle">Your latest MedEquip3D simulation sessions</p>
            </div>

            <div className="filter-pills" role="group" aria-label="Activity filters">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`filter-pill ${selectedFilter === filter ? 'active' : ''}`}
                  onClick={() => setSelectedFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="activity-list">
            {filteredActivities.map((item) => (
              <div key={item.id} className="activity-row">
                <div className="activity-info">
                  <h3 className="activity-title">{item.title}</h3>
                  <span className="activity-meta">
                    {item.category} · {item.time}
                  </span>
                </div>
                <span
                  className={`status-badge status-${item.status
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Focus / Reminders */}
        <aside className="dash-panel focus-panel">
          <h2 className="panel-title">Today&apos;s Training Focus</h2>
          <p className="panel-subtitle">Guided checkpoints for MedEquip3D</p>

          <ul className="focus-list">
            <li className="focus-item">
              <span className="focus-dot green-dot" />
              <div>
                <strong>Complete Ventilator alarm response drill</strong>
                <p>Practice identifying airway pressure alerts in simulation mode.</p>
              </div>
            </li>
            <li className="focus-item">
              <span className="focus-dot blue-dot" />
              <div>
                <strong>Verify Infusion Pump dosage setup</strong>
                <p>Double-check volume, rate, and safety limits before starting.</p>
              </div>
            </li>
            <li className="focus-item">
              <span className="focus-dot amber-dot" />
              <div>
                <strong>Log evaluation &amp; AR session notes</strong>
                <p>Record completed equipment steps for your training tracker.</p>
              </div>
            </li>
          </ul>
        </aside>
      </section>
    </div>
  );
};

export default Dashboard;