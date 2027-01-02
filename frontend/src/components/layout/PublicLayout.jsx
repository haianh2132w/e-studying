import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  User,
  BookOpen,
  Calendar,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Phone,
  MapPin,
  Shield,
  Search,
  Menu,
  X,
  LifeBuoy
} from 'lucide-react';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import ThemeToggle from '../common/ThemeToggle';
import LanguageToggle from '../common/LanguageToggle';

export default function PublicLayout({ children, hideFooter = false }) {
  const { currentUser, logout, courses, classes, posters, isEnrolled, openAuthModal } = useApp();
  const { tr } = useLanguage();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchModalOpen(false);
        setMobileMenuOpen(false);
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const coreNavItems = [
    { to: '/public-courses', label: tr('Khóa học', 'Course') },
    { to: '/public-classes', label: tr('Lớp học', 'Class') },
    { to: '/flashcards', label: 'Flashcard' },
    { to: '/blog', label: 'Blog' },
    { to: '/support', label: tr('Hỗ trợ', 'Support') }
  ];

  const personalNavItems = !currentUser
    ? []
    : currentUser.role === 'Instructor'
      ? [
          { to: '/instructor/classes', label: tr('Lớp của tôi', 'My Classes') },
          { to: '/instructor/courses', label: tr('Khóa giảng dạy', 'My Courses') },
          { to: '/instructor/dashboard', label: tr('Bảng giảng dạy', 'Teaching Hub') }
        ]
      : currentUser.role === 'Admin'
        ? [
            { to: '/admin/dashboard', label: tr('Quản trị', 'Admin') }
          ]
        : [
            { to: '/my-courses', label: tr('Khóa của tôi', 'My Courses') },
            { to: '/my-classes', label: tr('Lớp của tôi', 'My Classes') },
            { to: '/my-enrollments', label: tr('Đơn đăng ký', 'My Enrollments') }
          ];

  const navItems = [...coreNavItems, ...personalNavItems];

  const handleLogout = () => {
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const q = globalQuery.trim().toLowerCase();
  const matchedCourses = q
    ? courses.filter((c) => c.status === 1 && (c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))).slice(0, 4)
    : courses.filter((c) => c.status === 1).slice(0, 3);
  const matchedClasses = q
    ? classes.filter((c) => c.status === 1 && (c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))).slice(0, 3)
    : [];
  const matchedPosters = q
    ? posters.filter((p) => p.status === 1 && (p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q))).slice(0, 3)
    : [];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="public-navbar">
        <div className="navbar-brand-group" ref={mobileMenuRef}>
          <button
            type="button"
            className="navbar-menu-btn"
            onClick={() => {
              setMobileMenuOpen((v) => !v);
              setDropdownOpen(false);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            <span className="navbar-menu-label">Menu</span>
          </button>

          <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
            Programmize
          </Link>

          {mobileMenuOpen && (
            <nav className="mobile-nav-drawer" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        <nav className="nav-links" aria-label="Main navigation">
          {coreNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
          {personalNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link-item nav-link-personal ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-right">
          {/* Quick Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            style={{
              background: 'rgba(148, 163, 184, 0.12)',
              border: '1px solid var(--border-color)',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '13px',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
            title={tr('Tìm nhanh Khóa học, Lớp học & Bài viết (Ctrl+K)', 'Quick Search Courses, Classes & Blogs (Ctrl+K)')}
            aria-label={tr('Tìm nhanh (Ctrl+K)', 'Quick search (Ctrl+K)')}
          >
            <Search size={14} aria-hidden="true" />
            <span className="search-trigger-label">{tr('Tìm nhanh...', 'Quick Search...')}</span>
            <kbd
              className="search-trigger-kbd"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                padding: '1px 5px',
                fontSize: '10.5px',
                fontWeight: 600
              }}
            >
              Ctrl+K
            </kbd>
          </button>

          <LanguageToggle />
          <ThemeToggle />

          {!currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={() => openAuthModal('login')}
              >
                {tr('Đăng nhập', 'Sign in')}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openAuthModal('register')}
              >
                {tr('Đăng ký', 'Register')}
              </button>
            </div>
          ) : (
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                style={{
                  background: 'transparent',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '8px',
                  color: 'var(--text-main)'
                }}
              >
                <img
                  src={currentUser.avatarUrl}
                  alt=""
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid #0066ff'
                  }}
                />
                <span
                  className="navbar-user-name"
                  style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    maxWidth: '130px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {currentUser.fullName}
                </span>
                <ChevronDown size={15} color="#64748b" />
              </button>

              {dropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '48px',
                    width: '245px',
                    background: 'var(--bg-card)',
                    borderRadius: '12px',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
                    border: '1px solid var(--border-color)',
                    padding: '8px 0',
                    zIndex: 1000
                  }}
                >
                  <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ fontWeight: 700, fontSize: '14px' }}>
                      {currentUser.fullName}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      @{currentUser.username} • <span style={{ color: '#0066ff', fontWeight: 600 }}>{currentUser.role}</span>
                    </div>
                  </div>

                  {currentUser.role === 'Admin' && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      style={dropdownItemStyle}
                    >
                      <Shield size={16} color="var(--primary)" /> {tr('Quản trị hệ thống', 'Admin Console')}
                    </Link>
                  )}

                  {currentUser.role === 'Instructor' && (
                    <Link
                      to="/instructor/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      style={dropdownItemStyle}
                    >
                      <LayoutDashboard size={16} color="var(--primary)" /> {tr('Bảng điều khiển Giảng viên', 'Instructor Dashboard')}
                    </Link>
                  )}

                  {currentUser.role === 'Instructor' ? (
                    <>
                      <Link
                        to="/instructor/classes"
                        onClick={() => setDropdownOpen(false)}
                        style={dropdownItemStyle}
                      >
                        <Calendar size={16} color="#16a34a" /> {tr('Lớp của tôi & Đăng Video', 'My Classes & Videos')}
                      </Link>
                      <Link
                        to="/instructor/courses"
                        onClick={() => setDropdownOpen(false)}
                        style={dropdownItemStyle}
                      >
                        <BookOpen size={16} /> {tr('Khóa học & Bài giảng', 'Courses & Lessons')}
                      </Link>
                    </>
                  ) : currentUser.role === 'Student' ? (
                    <>
                      <Link
                        to="/student-dashboard"
                        onClick={() => setDropdownOpen(false)}
                        style={dropdownItemStyle}
                      >
                        <LayoutDashboard size={16} /> {tr('Bảng điều khiển học tập', 'Student Dashboard')}
                      </Link>

                      <Link
                        to="/my-courses"
                        onClick={() => setDropdownOpen(false)}
                        style={dropdownItemStyle}
                      >
                        <BookOpen size={16} /> {tr('Khóa học của tôi', 'My Courses')}
                      </Link>

                      <Link
                        to="/my-classes"
                        onClick={() => setDropdownOpen(false)}
                        style={dropdownItemStyle}
                      >
                        <Calendar size={16} /> {tr('Lớp học của tôi', 'My Classes')}
                      </Link>

                      <Link
                        to="/my-enrollments"
                        onClick={() => setDropdownOpen(false)}
                        style={dropdownItemStyle}
                      >
                        <CreditCard size={16} /> {tr('Lịch sử đăng ký', 'My Enrollments')}
                      </Link>
                    </>
                  ) : null}

                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
                    <User size={16} /> {tr('Hồ sơ cá nhân', 'My Profile Settings')}
                  </Link>

                  <Link
                    to="/my-posters"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
                    <FileText size={16} /> {tr('Bài viết & Bản nháp', 'My Posters & Drafts')}
                  </Link>

                  {(currentUser.role === 'Student' || currentUser.role === 'Instructor') && (
                    <Link
                      to="/support"
                      onClick={() => setDropdownOpen(false)}
                      style={dropdownItemStyle}
                    >
                      <LifeBuoy size={16} /> {tr('Hỗ trợ người dùng', 'User Support')}
                    </Link>
                  )}

                  <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '4px', paddingTop: '4px' }}>
                    <button
                      type="button"
                      onClick={handleLogout}
                      style={{
                        ...dropdownItemStyle,
                        width: '100%',
                        background: 'transparent',
                        border: 'none',
                        color: '#dc2626',
                        cursor: 'pointer'
                      }}
                    >
                      <LogOut size={16} /> {tr('Đăng xuất', 'Logout')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Global Quick Search Modal */}
      {searchModalOpen && (
        <div className="modal-backdrop" onClick={() => setSearchModalOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-label="Quick search"
            style={{ maxWidth: '580px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Search size={18} color="#0066ff" />
              <input
                type="text"
                autoFocus
                aria-label={tr('Tìm kiếm khóa học, lớp học và bài viết', 'Search courses, classes and blog posts')}
                placeholder={tr('Tìm kiếm khóa học, lớp học hoặc bài viết...', 'Search courses, live classes, or blog articles...')}
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: '15px',
                  background: 'transparent',
                  color: 'var(--text-main)'
                }}
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '16px 20px', maxHeight: '420px', overflowY: 'auto' }}>
              <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                {q ? tr('Khóa học phù hợp', 'Matching Courses') : tr('Khóa học nổi bật', 'Popular Courses')}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                {matchedCourses.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSearchModalOpen(false);
                      navigate(`/public-course-details/${c.id}`);
                    }}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14px' }}>{c.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {c.category_name} • {tr('Giảng viên', 'Instructor')}: {c.instructor_name}
                      </div>
                    </div>
                    <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '14px' }}>
                      {currentUser?.role === 'Student' && isEnrolled('course', c.id)
                        ? tr('✓ Đã sở hữu', '✓ Owned')
                        : formatVND(c.sale_price)}
                    </span>
                  </div>
                ))}
              </div>

              {matchedClasses.length > 0 && (
                <>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                    {tr('Lớp học', 'Classes')}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                    {matchedClasses.map((cls) => (
                      <div
                        key={cls.id}
                        onClick={() => {
                          setSearchModalOpen(false);
                          navigate(`/public-class-details/${cls.id}`);
                        }}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: '1px solid var(--border-color)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '14px' }}>{cls.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Khai giảng', 'Starts')}: {cls.start_date}</div>
                        </div>
                        <span style={{ fontWeight: 800, color: '#0066ff', fontSize: '13px' }}>{tr('Lớp học', 'Class')}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {matchedPosters.length > 0 && (
                <>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                    {tr('Bài viết Blog', 'Blog Articles')}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {matchedPosters.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSearchModalOpen(false);
                          navigate(`/poster-details/${p.id}`);
                        }}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: '1px solid var(--border-color)',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '14px' }}>{p.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Tác giả', 'By')} {p.author_name}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <main style={{ flex: 1 }}>{children}</main>

      {!hideFooter && (
        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-col">
              <h4>{tr('Liên hệ', 'Contact')}</h4>
              <ul>
                <li>
                  <Mail size={15} color="#60a5fa" /> programmize178@gmail.com
                </li>
                <li>
                  <Phone size={15} color="#ef4444" /> +84 390059077
                </li>
                <li>
                  <MapPin size={15} color="#f43f5e" /> {tr('18 Hoàng Quốc Việt, Hà Nội', '18 Hoang Quoc Viet, Ha Noi')}
                </li>
                <li>
                  <Link to="/support" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'inherit' }}>
                    <LifeBuoy size={15} color="#38bdf8" /> {tr('Trung tâm hỗ trợ', 'Support Center')}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>{tr('Về chúng tôi', 'About Us')}</h4>
              <ul>
                <li>{tr('Học trực tuyến linh hoạt', 'Online Learning')}</li>
                <li>{tr('Khóa học bài bản thực chiến', 'Certified Courses')}</li>
                <li>{tr('Được tin tưởng bởi học viên', 'Trusted by Students')}</li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>{tr('Theo dõi', 'Follow Us')}</h4>
              <ul>
                <li>Facebook</li>
                <li>Instagram</li>
                <li>Twitter</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            {tr('Bản quyền © 2025 Programmize. Bảo lưu mọi quyền.', 'Copyright © 2025 Programmize. All rights reserved.')}
          </div>
        </footer>
      )}
    </div>
  );
}

const dropdownItemStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '9px 16px',
  fontSize: '13.5px',
  color: 'var(--text-main)',
  fontWeight: 500
};
