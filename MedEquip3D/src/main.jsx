import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Login from './Login.jsx';
import SignUp from './SignUp.jsx';
import Sidebar from './navpop/Sidebar.jsx';
import RightSidebar from './navpop/RightSidebar.jsx';
import Dashboard from './Dashboard.jsx';
import Profile from './Profile.jsx';
import EquipmentSections from './EquipmentSections.jsx';
import { EQUIPMENT_SECTIONS } from './equipmentSectionsData.js';

function Root() {
  const [page, setPage] = useState('dashboard');
  const [activeNav, setActiveNav] = useState('home');
  const [activeSection, setActiveSection] = useState('Home');
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      darkMode ? 'dark' : 'light'
    );
  }, [darkMode]);

  if (page === 'login') {
    return (
      <Login
        darkMode={darkMode}
        onSwitchToSignUp={() => setPage('signup')}
        onLoginSuccess={() => {
          setActiveNav('home');
          setActiveSection('Home');
          setSelectedSectionId(null);
          setPage('dashboard');
        }}
      />
    );
  }

  if (page === 'signup') {
    return (
      <SignUp
        darkMode={darkMode}
        onSwitchToLogin={() => setPage('login')}
        onSignUpSuccess={() => {
          setActiveNav('home');
          setActiveSection('Home');
          setSelectedSectionId(null);
          setPage('dashboard');
        }}
      />
    );
  }

  const leftWidth = sidebarCollapsed ? '76px' : '268px';
  const isRightCollapsed = !rightOpen || activeNav === 'profile';
  const rightWidth = isRightCollapsed ? '52px' : '300px';

  const isEquipmentSectionItem = EQUIPMENT_SECTIONS.some(
    (sec) => sec.id === activeNav
  );
  const showSectionsBoard = activeNav === 'sections' || isEquipmentSectionItem;

  const goHome = () => {
    setActiveNav('home');
    setActiveSection('Home');
    setSelectedSectionId(null);
  };

  return (
    <div
      className={`app-shell ${sidebarCollapsed ? 'is-collapsed' : 'is-expanded'} ${
        darkMode ? 'dark' : 'light'
      }`}
      style={{
        minHeight: '100dvh',
        width: '100%',
        backgroundColor: darkMode ? '#0b1526' : '#f8fafc',
      }}
    >
      <Sidebar
        darkMode={darkMode}
        collapsed={sidebarCollapsed}
        onThemeChange={setDarkMode}
        onCollapseChange={setSidebarCollapsed}
        onSelectItem={(item) => {
          setActiveNav(item.id);
          setActiveSection(item.label);

          if (item.id === 'sections') {
            setSelectedSectionId(null);
          } else if (EQUIPMENT_SECTIONS.some((sec) => sec.id === item.id)) {
            setSelectedSectionId(item.id);
          } else {
            setSelectedSectionId(null);
          }
        }}
        onLogout={() => setPage('login')}
      />

      <div
        className="app-content-row"
        style={{
          marginLeft: leftWidth,
          marginRight: rightWidth,
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          transition:
            'margin-left 0.35s cubic-bezier(0.22, 1, 0.36, 1), margin-right 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <main
          className="app-main"
          style={{
            flex: 1,
            width: '100%',
            minWidth: 0,
          }}
        >
          {activeNav === 'home' && (
            <Dashboard userName="Dr. Maria Santos, RN" darkMode={darkMode} />
          )}

          {activeNav === 'profile' && (
            <Profile
              userName="Dr. Maria Santos, RN"
              userEmail="maria.santos@medequip3d.edu"
              initials="MS"
              darkMode={darkMode}
              onBackToHome={goHome}
            />
          )}

          {showSectionsBoard && (
            <EquipmentSections
              darkMode={darkMode}
              initialSectionId={selectedSectionId}
              onOpenSection={(section) => setSelectedSectionId(section.id)}
              onBackToHome={goHome}
            />
          )}

          {activeNav !== 'home' &&
            activeNav !== 'profile' &&
            !showSectionsBoard && (
              <div style={{ padding: '2rem' }}>
                <h1>{activeSection}</h1>
              </div>
            )}
        </main>
      </div>

      <RightSidebar
        darkMode={darkMode}
        collapsed={isRightCollapsed}
        onToggleCollapse={() => setRightOpen((prev) => !prev)}
      />
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);