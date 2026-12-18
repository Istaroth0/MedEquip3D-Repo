import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Login from './Login.jsx';
import SignUp from './SignUp.jsx';
import Sidebar from './navpop/Sidebar.jsx';
import Dashboard from './Dashboard.jsx';
import Profile from './Profile.jsx';

function Root() {
  const [page, setPage] = useState('dashboard');
  const [activeSection, setActiveSection] = useState('Home');
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
          setActiveSection('Home');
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
          setActiveSection('Home');
          setPage('dashboard');
        }}
      />
    );
  }

  const sidebarWidth = sidebarCollapsed ? '76px' : '268px';

  return (
    <div
      className={`app-shell ${sidebarCollapsed ? 'is-collapsed' : 'is-expanded'} ${
        darkMode ? 'dark' : 'light'
      }`}
      style={{
        display: 'flex',
        minHeight: '100dvh',
        width: '100%',
      }}
    >
      <Sidebar
        darkMode={darkMode}
        collapsed={sidebarCollapsed}
        onThemeChange={setDarkMode}
        onCollapseChange={setSidebarCollapsed}
        onSelectItem={(item) => setActiveSection(item.label)}
        onLogout={() => setPage('login')}
      />

      <main
        className="app-main"
        style={{
          flex: 1,
          minWidth: 0,
          marginLeft: sidebarWidth,
          width: `calc(100% - ${sidebarWidth})`,
          transition:
            'margin-left 0.35s cubic-bezier(0.22, 1, 0.36, 1), width 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {activeSection === 'Home' && (
          <Dashboard userName="Juan Dela Cruz" darkMode={darkMode} />
        )}

        {activeSection === 'Profile' && (
          <Profile
            userName="Juan Dela Cruz"
            userEmail="juan.delacruz@example.com"
            initials="JD"
            darkMode={darkMode}
            onBackToHome={() => setActiveSection('Home')}
          />
        )}

        {activeSection !== 'Home' && activeSection !== 'Profile' && (
          <div style={{ padding: '2rem' }}>
            <h1>{activeSection}</h1>
          </div>
        )}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);