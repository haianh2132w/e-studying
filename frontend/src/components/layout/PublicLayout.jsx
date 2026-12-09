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
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchModalOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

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
            title="Quick Search Courses, Classes & Blogs (Ctrl+K)"
            aria-label="Quick search (Ctrl+K)"
          >
            <Search size={14} aria-hidden="true" />
            <span className="search-trigger-label">Quick Search...</span>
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

          <ThemeToggle />

          {!currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to="/login" className="btn btn-outline-primary">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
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
                <span style={{ fontSize: '14.5px', fontWeight: 600 }}>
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

                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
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
                  </Link>

                  <Link
                    to="/my-posters"
                    onClick={() => setDropdownOpen(false)}
                    style={dropdownItemStyle}
                  >
                    <FileText size={16} /> My Posters &amp; Drafts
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
                      <LogOut size={16} /> Logout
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
                aria-label="Search courses, classes and blog posts"
                placeholder="Search courses, live classes, or blog articles..."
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
                {q ? 'Matching Courses' : 'Popular Courses'}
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
                        {c.category_name} • Instructor: {c.instructor_name}
                      </div>
                    </div>
                    <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '14px' }}>
                      {currentUser?.role === 'Student' && isEnrolled('course', c.id)
                        ? '✓ Owned'
                        : formatVND(c.sale_price)}
                    </span>
                  </div>
                ))}
              </div>

              {matchedClasses.length > 0 && (
                <>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Live Classes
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
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Starts: {cls.start_date}</div>
                        </div>
                        <span style={{ fontWeight: 800, color: '#0066ff', fontSize: '13px' }}>Class</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {matchedPosters.length > 0 && (
                <>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Blog Articles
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
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>By {p.author_name}</div>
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
              <h4>Contact</h4>
              <ul>
                <li>
                  <Mail size={15} color="#60a5fa" /> programmize178@gmail.com
                </li>
                <li>
                  <Phone size={15} color="#ef4444" /> +84 390059077
                </li>
                <li>
                  <MapPin size={15} color="#f43f5e" /> 18 Hoang Quoc Viet, Ha Noi
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>About Us</h4>
              <ul>
                <li>Online Learning</li>
                <li>Certified Courses</li>
                <li>Trusted by Students</li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Follow Us</h4>
              <ul>
                <li>Facebook</li>
                <li>Instagram</li>
                <li>Twitter</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            Copyright © 2025 Programmize. All rights reserved.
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
