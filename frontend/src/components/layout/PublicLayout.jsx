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
<<<<<<< HEAD
  Menu,
  X
} from 'lucide-react';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import ThemeToggle from '../common/ThemeToggle';
import LanguageToggle from '../common/LanguageToggle';

export default function PublicLayout({ children, hideFooter = false }) {
  const { currentUser, logout, courses, classes, posters, isEnrolled } = useApp();
  const { tr } = useLanguage();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);
=======
  X
} from 'lucide-react';
import { useApp, formatVND } from '../../context/AppContext';
import ThemeToggle from '../common/ThemeToggle';

export default function PublicLayout({ children, hideFooter = false }) {
  const { currentUser, logout, courses, classes, posters, isEnrolled } = useApp();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const dropdownRef = useRef(null);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
<<<<<<< HEAD
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    };
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchModalOpen(false);
<<<<<<< HEAD
        setMobileMenuOpen(false);
        setDropdownOpen(false);
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

<<<<<<< HEAD
  const coreNavItems = [
    { to: '/public-courses', label: tr('Khóa học', 'Course') },
    { to: '/public-classes', label: tr('Lớp học', 'Class') },
    { to: '/flashcards', label: 'Flashcard' },
    { to: '/blog', label: 'Blog' }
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

=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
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
=======
        <div className="navbar-left">
          <Link to="/" className="brand-logo">
            Programmize
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink
              to="/public-courses"
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              Course
            </NavLink>
            <NavLink
              to="/public-classes"
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              Class
            </NavLink>
            <NavLink
              to="/flashcards"
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              Flashcard
            </NavLink>
            <NavLink
              to="/blog"
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              Blog
            </NavLink>

            {currentUser && (
              <>
                <NavLink
                  to="/my-courses"
                  className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
                >
                  My Courses
                </NavLink>
                <NavLink
                  to="/my-classes"
                  className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
                >
                  My Classes
                </NavLink>
                <NavLink
                  to="/my-enrollments"
                  className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
                >
                  My Enrollments
                </NavLink>
              </>
            )}
          </nav>
        </div>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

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
<<<<<<< HEAD
            title={tr('Tìm nhanh Khóa học, Lớp học & Bài viết (Ctrl+K)', 'Quick Search Courses, Classes & Blogs (Ctrl+K)')}
            aria-label={tr('Tìm nhanh (Ctrl+K)', 'Quick search (Ctrl+K)')}
          >
            <Search size={14} aria-hidden="true" />
            <span className="search-trigger-label">{tr('Tìm nhanh...', 'Quick Search...')}</span>
=======
            title="Quick Search Courses, Classes & Blogs (Ctrl+K)"
            aria-label="Quick search (Ctrl+K)"
          >
            <Search size={14} aria-hidden="true" />
            <span className="search-trigger-label">Quick Search...</span>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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

<<<<<<< HEAD
          <LanguageToggle />
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          <ThemeToggle />

          {!currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to="/login" className="btn btn-outline-primary">
<<<<<<< HEAD
                {tr('Đăng nhập', 'Sign in')}
              </Link>
              <Link to="/register" className="btn btn-primary">
                {tr('Đăng ký', 'Register')}
=======
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </Link>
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
<<<<<<< HEAD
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
=======
                <span style={{ fontSize: '14.5px', fontWeight: 600 }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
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
=======
                      <Shield size={16} color="#0066ff" /> Admin Dashboard
                    </Link>
                  )}

                  {(currentUser.role === 'Instructor' || currentUser.role === 'Admin') && (
                    <Link
                      to="/instructor/courses"
                      onClick={() => setDropdownOpen(false)}
                      style={dropdownItemStyle}
                    >
                      <LayoutDashboard size={16} color="#0066ff" /> Instructor Dashboard
                    </Link>
                  )}

                  <Link
                    to="/student-dashboard"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
                    <LayoutDashboard size={16} /> Student Dashboard
                  </Link>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
<<<<<<< HEAD
                    <User size={16} /> {tr('Hồ sơ cá nhân', 'My Profile Settings')}
=======
                    <User size={16} /> My Profile Settings
                  </Link>

                  <Link
                    to="/my-courses"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
                    <BookOpen size={16} /> My Courses
                  </Link>

                  <Link
                    to="/my-classes"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
                    <Calendar size={16} /> My Classes
                  </Link>

                  <Link
                    to="/my-enrollments"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
                    <CreditCard size={16} /> My Enrollments
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </Link>

                  <Link
                    to="/my-posters"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
<<<<<<< HEAD
                    <FileText size={16} /> {tr('Bài viết & Bản nháp', 'My Posters & Drafts')}
=======
                    <FileText size={16} /> My Posters &amp; Drafts
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </Link>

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
<<<<<<< HEAD
                      <LogOut size={16} /> {tr('Đăng xuất', 'Logout')}
=======
                      <LogOut size={16} /> Logout
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
                aria-label={tr('Tìm kiếm khóa học, lớp học và bài viết', 'Search courses, classes and blog posts')}
                placeholder={tr('Tìm kiếm khóa học, lớp học hoặc bài viết...', 'Search courses, live classes, or blog articles...')}
=======
                aria-label="Search courses, classes and blog posts"
                placeholder="Search courses, live classes, or blog articles..."
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
                {q ? tr('Khóa học phù hợp', 'Matching Courses') : tr('Khóa học nổi bật', 'Popular Courses')}
=======
                {q ? 'Matching Courses' : 'Popular Courses'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
                        {c.category_name} • {tr('Giảng viên', 'Instructor')}: {c.instructor_name}
=======
                        {c.category_name} • Instructor: {c.instructor_name}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                      </div>
                    </div>
                    <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '14px' }}>
                      {currentUser?.role === 'Student' && isEnrolled('course', c.id)
<<<<<<< HEAD
                        ? tr('✓ Đã sở hữu', '✓ Owned')
=======
                        ? '✓ Owned'
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                        : formatVND(c.sale_price)}
                    </span>
                  </div>
                ))}
              </div>

              {matchedClasses.length > 0 && (
                <>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
<<<<<<< HEAD
                    {tr('Lớp học', 'Classes')}
=======
                    Live Classes
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Khai giảng', 'Starts')}: {cls.start_date}</div>
                        </div>
                        <span style={{ fontWeight: 800, color: '#0066ff', fontSize: '13px' }}>{tr('Lớp học', 'Class')}</span>
=======
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Starts: {cls.start_date}</div>
                        </div>
                        <span style={{ fontWeight: 800, color: '#0066ff', fontSize: '13px' }}>Class</span>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                      </div>
                    ))}
                  </div>
                </>
              )}

              {matchedPosters.length > 0 && (
                <>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
<<<<<<< HEAD
                    {tr('Bài viết Blog', 'Blog Articles')}
=======
                    Blog Articles
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Tác giả', 'By')} {p.author_name}</div>
=======
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>By {p.author_name}</div>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
              <h4>{tr('Liên hệ', 'Contact')}</h4>
=======
              <h4>Contact</h4>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              <ul>
                <li>
                  <Mail size={15} color="#60a5fa" /> programmize178@gmail.com
                </li>
                <li>
                  <Phone size={15} color="#ef4444" /> +84 390059077
                </li>
                <li>
<<<<<<< HEAD
                  <MapPin size={15} color="#f43f5e" /> {tr('18 Hoàng Quốc Việt, Hà Nội', '18 Hoang Quoc Viet, Ha Noi')}
=======
                  <MapPin size={15} color="#f43f5e" /> 18 Hoang Quoc Viet, Ha Noi
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </li>
              </ul>
            </div>

            <div className="footer-col">
<<<<<<< HEAD
              <h4>{tr('Về chúng tôi', 'About Us')}</h4>
              <ul>
                <li>{tr('Học trực tuyến linh hoạt', 'Online Learning')}</li>
                <li>{tr('Khóa học bài bản thực chiến', 'Certified Courses')}</li>
                <li>{tr('Được tin tưởng bởi học viên', 'Trusted by Students')}</li>
=======
              <h4>About Us</h4>
              <ul>
                <li>Online Learning</li>
                <li>Certified Courses</li>
                <li>Trusted by Students</li>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </ul>
            </div>

            <div className="footer-col">
<<<<<<< HEAD
              <h4>{tr('Theo dõi', 'Follow Us')}</h4>
=======
              <h4>Follow Us</h4>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              <ul>
                <li>Facebook</li>
                <li>Instagram</li>
                <li>Twitter</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
<<<<<<< HEAD
            {tr('Bản quyền © 2025 Programmize. Bảo lưu mọi quyền.', 'Copyright © 2025 Programmize. All rights reserved.')}
=======
            Copyright © 2025 Programmize. All rights reserved.
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
