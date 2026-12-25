import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  Home,
  Bell,
  Mail,
  ChevronDown,
  TrendingUp,
  Users,
  BookOpen,
  Monitor,
  Tag,
  FileText,
  ShieldAlert,
  LogOut,
<<<<<<< HEAD
  User,
  Layers,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptAuditLog } from '../../services/adapters';
import ThemeToggle from '../common/ThemeToggle';
import LanguageToggle from '../common/LanguageToggle';

export default function DashboardLayout({ mode = 'admin', children }) {
  const { isLive, currentUser, logout, auditLogs } = useApp();
  const { tr } = useLanguage();
=======
  User
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { adaptAuditLog } from '../../services/adapters';
import ThemeToggle from '../common/ThemeToggle';

export default function DashboardLayout({ mode = 'admin', children }) {
  const { isLive, currentUser, logout, auditLogs } = useApp();
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [collapsed, setCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLive || currentUser?.role !== 'Admin') {
      setLiveAlerts([]);
      return;
    }
    api.admin
      .auditLogs({ page: 1, limit: 15 })
      .then((res) => {
        const filtered = (res.items || [])
          .filter((item) => item.entity !== '/api/auth/refresh')
          .slice(0, 3)
          .map((item) => {
            const adapted = adaptAuditLog(item);
            const outcome = item.metadata?.outcome ? ` (${item.metadata.outcome})` : '';
            const target = item.entity ? `${item.entity}${item.entityId ? ` #${item.entityId}` : ''}` : '';
            return {
              ...adapted,
              summary: `${adapted.actor}${target ? ` • ${target}` : ''}${outcome}`,
            };
          });
        setLiveAlerts(filtered);
      })
      .catch(() => setLiveAlerts([]));
  }, [isLive, currentUser?.role]);

  const alerts = isLive && currentUser?.role === 'Admin' ? liveAlerts : auditLogs.slice(0, 3);

  const adminNavItems = [
<<<<<<< HEAD
    { to: '/admin/dashboard', label: tr('Tổng quan', 'Dashboard'), icon: <TrendingUp size={17} /> },
    { to: '/admin/accounts', label: tr('Tài khoản', 'Accounts'), icon: <Users size={17} /> },
    { to: '/admin/courses', label: tr('Khóa học', 'Courses'), icon: <BookOpen size={17} /> },
    { to: '/admin/classes', label: tr('Lớp học', 'Classes'), icon: <Monitor size={17} /> },
    { to: '/admin/settings', label: tr('Cài đặt', 'Settings'), icon: <Tag size={17} /> },
    { to: '/admin/posters', label: tr('Bài viết', 'Posters'), icon: <FileText size={17} /> },
    { to: '/admin/security', label: tr('Bảo mật & Nhật ký', 'Security & Audit'), icon: <ShieldAlert size={17} /> }
  ];

  const instructorNavItems = [
    { to: '/instructor/dashboard', label: tr('Tổng quan giảng dạy', 'Teaching Dashboard'), icon: <TrendingUp size={17} /> },
    { to: '/instructor/classes', label: tr('Lớp của tôi & Video', 'My Classes & Videos'), icon: <Monitor size={17} /> },
    { to: '/instructor/courses', label: tr('Khóa học & Bài giảng', 'Courses & Lessons'), icon: <BookOpen size={17} /> },
    { to: '/flashcards', label: tr('Flashcard giảng dạy', 'Flashcards'), icon: <Layers size={17} /> }
=======
    { to: '/admin/dashboard', label: 'Dashboard', icon: <TrendingUp size={17} /> },
    { to: '/admin/accounts', label: 'Accounts', icon: <Users size={17} /> },
    { to: '/admin/courses', label: 'Courses', icon: <BookOpen size={17} /> },
    { to: '/admin/classes', label: 'Classes', icon: <Monitor size={17} /> },
    { to: '/admin/settings', label: 'Settings', icon: <Tag size={17} /> },
    { to: '/admin/posters', label: 'Posters', icon: <FileText size={17} /> },
    { to: '/admin/security', label: 'Security & Audit', icon: <ShieldAlert size={17} /> }
  ];

  const instructorNavItems = [
    { to: '/instructor/classes', label: 'Class List', icon: <Monitor size={17} /> },
    { to: '/instructor/courses', label: 'Course List', icon: <BookOpen size={17} /> }
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  ];

  const navItems = mode === 'admin' ? adminNavItems : instructorNavItems;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-wrapper">
<<<<<<< HEAD
      {/* Harmonized Light/Dark Adaptive Sidebar */}
      <aside
        className={`dashboard-sidebar ${collapsed ? 'collapsed' : ''}`}
        style={{ width: collapsed ? '74px' : '252px' }}
      >
        <div className="sidebar-header">
          {!collapsed && (
            <Link to="/" className="sidebar-brand">
              <span>&lt;/&gt;</span>
              <span>Programmize</span>
            </Link>
          )}
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? tr('Mở rộng thanh bên', 'Expand sidebar') : tr('Thu gọn thanh bên', 'Collapse sidebar')}
            aria-expanded={!collapsed}
            title={collapsed ? tr('Mở rộng thanh bên', 'Expand sidebar') : tr('Thu gọn thanh bên', 'Collapse sidebar')}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        {!collapsed && (
          <div className="sidebar-section-label">
            {mode === 'admin'
              ? tr('Quản trị hệ thống', 'Admin Console')
              : tr('Không gian giảng dạy', 'Instructor Studio')}
          </div>
        )}

=======
      {/* Left Dark Sidebar matching Screenshots 7.4.3 & 7.4.4 */}
      <aside
        className="dashboard-sidebar"
        style={{ width: collapsed ? '70px' : '235px', transition: 'width 0.2s ease' }}
      >
        <div className="sidebar-header">
          {!collapsed && <span style={{ color: '#ffffff', letterSpacing: '-0.3px' }}>Programmize</span>}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Menu size={20} />
          </button>
        </div>

>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              title={item.label}
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
<<<<<<< HEAD

        {!collapsed && (
          <div className="sidebar-footer">
            <div className="sidebar-user-card">
              <img
                src={
                  currentUser?.avatarUrl ||
                  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80'
                }
                alt=""
                style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--primary)', flexShrink: 0 }}
              />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentUser?.fullName || (mode === 'admin' ? 'Admin' : tr('Giảng viên', 'Instructor'))}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--primary)', fontWeight: 600 }}>
                  {mode === 'admin' ? tr('Quản trị viên', 'Administrator') : tr('Giảng viên', 'Instructor')}
                </div>
              </div>
            </div>
          </div>
        )}
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      </aside>

      {/* Main Content Area */}
      <div className="dashboard-main">
        {/* Topbar matching Screenshots 7.4.3 & 7.4.4 */}
        <header className="dashboard-topbar">
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              color: '#0066ff',
              fontSize: '14px',
              fontWeight: 600
            }}
          >
<<<<<<< HEAD
            <Home size={16} aria-hidden="true" /> {tr('Trang chủ', 'Home Page')}
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <LanguageToggle />
=======
            <Home size={16} aria-hidden="true" /> Home Page
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            <ThemeToggle />
            {/* Notification Bell with Red Badge 3 */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setBellOpen(!bellOpen);
                  setMailOpen(false);
                  setUserMenuOpen(false);
                }}
                style={{ background: 'transparent', border: 'none', position: 'relative', cursor: 'pointer' }}
                title={`${alerts.length} System Notifications`}
                aria-label={`${alerts.length} system notifications`}
                aria-expanded={bellOpen}
              >
                <Bell size={18} color="var(--text-main)" fill="var(--text-main)" />
                {alerts.length > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-7px',
                      right: '-8px',
                      background: '#dc3545',
                      color: '#fff',
                      fontSize: '10px',
                      fontWeight: 700,
                      width: '17px',
                      height: '17px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {alerts.length}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '38px',
                    width: '320px',
                    background: 'var(--bg-card)',
                    borderRadius: '10px',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.16)',
                    border: '1px solid var(--border-color)',
                    padding: '12px',
                    zIndex: 1000
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '13.5px', marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid var(--border-color)' }}>
                    🔔 Recent System &amp; Security Alerts ({alerts.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' }}>
                    {alerts.length === 0 ? (
                      <div style={{ color: 'var(--text-muted)', padding: '8px' }}>No recent alerts.</div>
                    ) : (
                      alerts.map((log) => (
                        <div key={log.id} style={{ padding: '8px', borderRadius: '6px', background: 'rgba(148,163,184,0.08)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                            <span
                              style={{
                                fontWeight: 700,
                                color: log.severity === 'CRITICAL' ? '#dc3545' : log.severity === 'WARNING' ? '#d97706' : '#0066ff'
                              }}
                            >
                              {log.event}
                            </span>
                            {log.timestamp && (
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{log.timestamp.slice(11, 16)}</span>
                            )}
                          </div>
                          <div style={{ color: 'var(--text-muted)', marginTop: '2px', wordBreak: 'break-word' }}>
                            {log.summary || log.details}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mail Icon */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setMailOpen(!mailOpen);
                  setBellOpen(false);
                  setUserMenuOpen(false);
                }}
                style={{ background: 'transparent', border: 'none', position: 'relative', cursor: 'pointer' }}
                title="Messages"
                aria-label="Messages"
                aria-expanded={mailOpen}
              >
                <Mail size={18} color="var(--text-main)" fill="var(--text-main)" />
              </button>

              {mailOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '38px',
                    width: '290px',
                    background: 'var(--bg-card)',
                    borderRadius: '10px',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.16)',
                    border: '1px solid var(--border-color)',
                    padding: '12px',
                    zIndex: 1000
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '13.5px', marginBottom: '8px', paddingBottom: '6px', borderBottom: '1px solid var(--border-color)' }}>
                    ✉️ Unread Messages (0)
                  </div>
                  <div style={{ fontSize: '12.5px', padding: '8px', borderRadius: '6px', color: 'var(--text-muted)' }}>
                    No unread messages.
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar & Name Dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                  setBellOpen(false);
                  setMailOpen(false);
                }}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                style={{
                  background: 'transparent',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '9px',
                  cursor: 'pointer',
                  color: 'var(--text-main)'
                }}
              >
                <img
                  src={
                    currentUser?.avatarUrl ||
                    'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80'
                  }
                  alt=""
                  style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <span style={{ fontSize: '14px', fontWeight: 500 }}>
                  {currentUser?.fullName || (mode === 'admin' ? 'Admin' : 'Instructor')}
                </span>
                <ChevronDown size={14} color="#64748b" />
              </button>

              {userMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '44px',
                    width: '200px',
                    background: 'var(--bg-card)',
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                    border: '1px solid var(--border-color)',
                    padding: '6px 0',
                    zIndex: 1000
                  }}
                >
                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 14px',
                      fontSize: '13.5px',
                      color: 'var(--text-main)'
                    }}
                  >
<<<<<<< HEAD
                    <User size={15} /> {tr('Hồ sơ cá nhân', 'My Profile Settings')}
=======
                    <User size={15} /> My Profile Settings
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 14px',
                      fontSize: '13.5px',
                      color: '#dc2626',
                      cursor: 'pointer'
                    }}
                  >
<<<<<<< HEAD
                    <LogOut size={15} /> {tr('Đăng xuất', 'Logout')}
=======
                    <LogOut size={15} /> Logout
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="dashboard-content">{children}</div>
      </div>
    </div>
  );
}
