import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase } from './supabaseClient';
import './index.css';
import Login from './Login.jsx';
import SignUp from './Signup.jsx';
import Sidebar from './navpop/Sidebar.jsx';
import RightSidebar from './navpop/RightSidebar.jsx';
import AdminSideBar from './adminside/adminNavpop/adminSidebar.jsx';
import AdminRightSidebar from './adminside/adminNavpop/adminRightsidebar.jsx';
import Dashboard from './Dashboard.jsx';
import AdminDashboard from './adminside/adminDashboard.jsx';
import Instructors from './adminside/Instructors.jsx';
import Students from './adminside/Students.jsx';
import RoleRequest from './adminside/roleRequest.jsx';
import FlaggedLogs from './adminside/FlaggedLogs.jsx';
import AdminFeedback from './adminside/adminFeedback.jsx';
import AuditTrail from './adminside/auditTrail.jsx';
import LabBroadcasts from './adminside/LabBroadcasts.jsx';
import AdminProfile from './adminside/adminProfile.jsx';
import Profile from './Profile.jsx';
import EquipmentSections from './EquipmentSections.jsx';
import { EQUIPMENT_SECTIONS } from './equipmentSectionsData.js';

function Root() {
  const [page, setPage] = useState('login');
  const [activeNav, setActiveNav] = useState('home');
  const [activeSection, setActiveSection] = useState('Home');
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  const [activeQueue, setActiveQueue] = useState(null); // 'roles' | 'flags' | null
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState('instructor');

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      darkMode ? 'dark' : 'light'
    );
  }, [darkMode]);

  const fetchUserRole = async (userId) => {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching role:', error.message);
      return 'instructor';
    }

    return profile?.role || 'instructor';
  };

  useEffect(() => {
    const loadSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        const role = await fetchUserRole(currentUser.id);
        setUserRole(role);
        setPage('dashboard');
      } else {
        setUserRole('instructor');
        setPage('login');
      }
    };

    loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          const role = await fetchUserRole(currentUser.id);
          setUserRole(role);
          setPage('dashboard');
        } else {
          setUserRole('instructor');
          setPage('login');
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  if (page === 'login') {
    return (
      <Login
        darkMode={darkMode}
        onSwitchToSignUp={() => setPage('signup')}
        onLoginSuccess={(loggedInUser, role) => {
          setUser(loggedInUser);
          setUserRole(role || 'instructor');
          setActiveNav('home');
          setActiveSection('Home');
          setSelectedSectionId(null);
          setActiveQueue(null);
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
          setUserRole('instructor');
          setActiveNav('home');
          setActiveSection('Home');
          setSelectedSectionId(null);
          setActiveQueue(null);
          setPage('dashboard');
        }}
      />
    );
  }

  const isAdmin = userRole === 'admin';
  const leftWidth = sidebarCollapsed ? '76px' : '268px';
  const isRightCollapsed = !rightOpen || activeNav === 'profile';
  const rightWidth = isRightCollapsed ? '52px' : '300px';

  const isEquipmentSectionItem =
    !isAdmin && EQUIPMENT_SECTIONS.some((sec) => sec.id === activeNav);
  const showSectionsBoard =
    !isAdmin && (activeNav === 'sections' || isEquipmentSectionItem);

  const isHandledAdminRoute =
    isAdmin &&
    (activeNav === 'instructors' ||
      activeNav === 'students' ||
      activeNav === 'role-requests' ||
      activeNav === 'flagged-logs' ||
      activeNav === 'feedbacks' ||
      activeNav === 'audit-trail' ||
      activeNav === 'lab-broadcasts');

  const handleCollapseChange = (nextCollapsed) => {
    setSidebarCollapsed(Boolean(nextCollapsed));
  };

  const goHome = () => {
    setActiveNav('home');
    setActiveSection('Home');
    setSelectedSectionId(null);
    setActiveQueue(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserRole('instructor');
    setActiveQueue(null);
    setPage('login');
  };

  const displayName =
    user?.user_metadata?.full_name || user?.email || 'User';
  const displayEmail = user?.email || '';
  const displayInitials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`app-shell ${sidebarCollapsed ? 'is-collapsed' : 'is-expanded'} ${
        darkMode ? 'dark' : 'light'
      }`}
      data-sidebar-collapsed={sidebarCollapsed ? 'true' : 'false'}
      style={{
        minHeight: '100dvh',
        width: '100%',
        backgroundColor: darkMode ? '#0b1526' : '#f8fafc',
      }}
    >
      {isAdmin ? (
        <AdminSideBar
          darkMode={darkMode}
          collapsed={sidebarCollapsed}
          userName={displayName}
          userEmail={displayEmail}
          initials={displayInitials}
          onThemeChange={setDarkMode}
          onCollapseChange={handleCollapseChange}
          onSelectItem={(item) => {
            const normalizedId =
              item.id === 'lab-broadcast' ? 'lab-broadcasts' : item.id;
            setActiveNav(normalizedId);
            setActiveSection(item.label);
            setSelectedSectionId(null);
            if (normalizedId === 'home') {
              setActiveQueue(null);
            } else if (normalizedId === 'flagged-logs') {
              setActiveQueue('flags');
            } else if (normalizedId === 'role-requests') {
              setActiveQueue('roles');
            }
          }}
          onLogout={handleLogout}
        />
      ) : (
        <Sidebar
          darkMode={darkMode}
          collapsed={sidebarCollapsed}
          userRole={userRole}
          userName={displayName}
          userEmail={displayEmail}
          initials={displayInitials}
          onThemeChange={setDarkMode}
          onCollapseChange={handleCollapseChange}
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
          onLogout={handleLogout}
        />
      )}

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
          {activeNav === 'home' &&
            (isAdmin ? (
              <AdminDashboard
                userName={displayName}
                userRole={userRole}
                darkMode={darkMode}
                activeQueue={activeQueue}
                onClearQueue={() => setActiveQueue(null)}
                onOpenSections={() => {
                  setUserRole('instructor');
                  setActiveNav('sections');
                  setActiveSection('Equipment Sections');
                }}
                onBackToHome={() => {
                  setUserRole('instructor');
                  goHome();
                }}
              />
            ) : (
              <Dashboard
                userName={displayName}
                userRole={userRole}
                darkMode={darkMode}
              />
            ))}

          {isAdmin && activeNav === 'instructors' && (
            <Instructors darkMode={darkMode} onBackToHome={goHome} />
          )}

          {isAdmin && activeNav === 'students' && (
            <Students darkMode={darkMode} onBackToHome={goHome} />
          )}

          {isAdmin && activeNav === 'role-requests' && (
            <RoleRequest darkMode={darkMode} onBackToHome={goHome} />
          )}

          {isAdmin && activeNav === 'flagged-logs' && (
            <FlaggedLogs darkMode={darkMode} onBackToHome={goHome} />
          )}

          {isAdmin && activeNav === 'feedbacks' && (
            <AdminFeedback darkMode={darkMode} onBackToHome={goHome} />
          )}

          {isAdmin && activeNav === 'audit-trail' && (
            <AuditTrail darkMode={darkMode} onBackToHome={goHome} />
          )}

          {isAdmin && activeNav === 'lab-broadcasts' && (
            <LabBroadcasts
              userName={displayName}
              darkMode={darkMode}
              onBackToHome={goHome}
            />
          )}

          {activeNav === 'profile' &&
            (isAdmin ? (
              <AdminProfile
                userName={displayName}
                userEmail={displayEmail}
                userRole={userRole}
                initials={displayInitials}
                darkMode={darkMode}
                onBackToHome={goHome}
              />
            ) : (
              <Profile
                userName={displayName}
                userEmail={displayEmail}
                userRole={userRole}
                initials={displayInitials}
                darkMode={darkMode}
                onBackToHome={goHome}
              />
            ))}

          {showSectionsBoard && (
            <EquipmentSections
              key={selectedSectionId || 'sections-board'}
              userName={displayName}
              darkMode={darkMode}
              initialSectionId={selectedSectionId}
              onOpenSection={(section) => setSelectedSectionId(section.id)}
              onBackToHome={goHome}
            />
          )}

          {activeNav !== 'home' &&
            !isHandledAdminRoute &&
            activeNav !== 'profile' &&
            !showSectionsBoard && (
              <div style={{ padding: '2rem' }}>
                <h1>{activeSection}</h1>
              </div>
            )}
        </main>
      </div>

      {isAdmin ? (
        <AdminRightSidebar
          darkMode={darkMode}
          collapsed={isRightCollapsed}
          onToggleCollapse={() => setRightOpen((prev) => !prev)}
          onOpenQueue={(queueType) => {
            setActiveNav('home');
            setActiveSection('Home');
            setActiveQueue(queueType);
          }}
          onSelectEvent={(ev) => {
            setActiveNav('home');
            setActiveSection(ev.title);
          }}
        />
      ) : (
        <RightSidebar
          darkMode={darkMode}
          collapsed={isRightCollapsed}
          onToggleCollapse={() => setRightOpen((prev) => !prev)}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
