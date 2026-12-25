<<<<<<< HEAD
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  BookOpen,
  Clock,
  Layers,
  Search,
  ArrowRight
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function PublicClassesPage() {
  const { classes, settings, currentUser, isEnrolled } = useApp();
  const { tr } = useLanguage();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [instructorFilter, setInstructorFilter] = useState('All');
  const [priceSort, setPriceSort] = useState('default');
  const [page, setPage] = useState(1);

  const activeClasses = useMemo(() => classes.filter((cls) => cls.status === 1), [classes]);

  const categories = useMemo(() => {
    const counts = new Map();
    for (const cls of activeClasses) {
      counts.set(cls.category_name, (counts.get(cls.category_name) || 0) + 1);
    }
    const base = settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);
    if (base.length > 0) {
      return base
        .map((cat) => ({ id: cat.setting_id, name: cat.setting_name, count: counts.get(cat.setting_name) || 0 }))
        .filter((cat) => cat.count > 0);
    }
    return Array.from(counts.entries()).map(([name, count], idx) => ({ id: idx + 1, name, count }));
  }, [settings, activeClasses]);

  const instructors = useMemo(
    () => Array.from(new Set(activeClasses.map((cls) => cls.instructor_name).filter(Boolean))),
    [activeClasses]
  );

  const filtered = useMemo(() => {
    return activeClasses
      .filter((cls) => {
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          (cls.title || '').toLowerCase().includes(q) ||
          (cls.description || '').toLowerCase().includes(q) ||
          (cls.category_name || '').toLowerCase().includes(q);
        const matchCat = categoryFilter === 'All' || cls.category_name === categoryFilter;
        const matchInst = instructorFilter === 'All' || cls.instructor_name === instructorFilter;
        return matchSearch && matchCat && matchInst;
      })
      .sort((a, b) => {
        if (priceSort === 'asc') return a.sale_price - b.sale_price;
        if (priceSort === 'desc') return b.sale_price - a.sale_price;
        return a.id - b.id;
      });
  }, [activeClasses, search, categoryFilter, instructorFilter, priceSort]);

  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);
=======
import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  User,
  Folder,
  Video,
  Lock,
  Clock,
  CheckCircle2,
  ShoppingCart,
  PlayCircle,
  Info,
  HelpCircle,
  RotateCw,
  FileText,
  ExternalLink
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, formatVND } from '../../context/AppContext';
import { api } from '../../services/api';
import { adaptCourse, adaptClass } from '../../services/adapters';

export function PublicClassesPage() {
  const { classes, settings, currentUser, isEnrolled } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);
  const filtered = classes.filter((cls) => {
    if (cls.status !== 1) return false;
    const matchSearch =
      (cls.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (cls.description || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'All' || cls.category_name === categoryFilter;
    return matchSearch && matchCat;
  });
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  return (
    <PublicLayout>
      <div className="container-main">
<<<<<<< HEAD
        {/* Header */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--class-soft)', color: 'var(--class-accent)', border: '1px solid var(--class-border)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
            <Layers size={13} /> {tr('LỘ TRÌNH ĐÀO TẠO CHUYÊN SÂU', 'STRUCTURED LEARNING TRACKS')}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {tr('Lớp học & Lộ trình Combo', 'Combo Classes & Learning Tracks')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', margin: 0 }}>
            {tr(
              'Học theo lộ trình bài bản gồm các bài hướng dẫn chuyên sâu và trọn bộ khóa học do giảng viên trực tiếp phụ trách theo đúng mục tiêu bạn đăng ký.',
              'Follow structured tracks combining guided lessons and instructor-led courses aligned with your exact learning goal.'
            )}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="category-chip-bar" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            className={`category-chip ${categoryFilter === 'All' ? 'active' : ''}`}
            onClick={() => {
              setCategoryFilter('All');
              setPage(1);
            }}
          >
            {tr('Tất cả', 'All')} <span className="category-chip-count">{activeClasses.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`category-chip ${categoryFilter === cat.name ? 'active' : ''}`}
              onClick={() => {
                setCategoryFilter(cat.name);
                setPage(1);
              }}
            >
              {cat.name} <span className="category-chip-count">{cat.count}</span>
            </button>
          ))}
        </div>

        {/* Search, Instructor & Sort Bar */}
        <div className="card" style={{ padding: '16px 20px', marginBottom: '26px' }}>
          <div className="filter-bar-grid">
            <div style={{ position: 'relative' }}>
              <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '36px' }}
                placeholder={tr('Tìm lớp học theo tên hoặc từ khóa...', 'Search classes by title or keyword...')}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              className="form-control"
              value={instructorFilter}
              onChange={(e) => {
                setInstructorFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">{tr('Tất cả giảng viên', 'All Instructors')}</option>
              {instructors.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>

            <select className="form-control" value={priceSort} onChange={(e) => setPriceSort(e.target.value)}>
              <option value="default">{tr('Sắp xếp: Mặc định', 'Sort by: Default')}</option>
              <option value="asc">{tr('Học phí: Thấp đến Cao', 'Price: Low to High')}</option>
              <option value="desc">{tr('Học phí: Cao đến Thấp', 'Price: High to Low')}</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', fontSize: '13.5px', color: 'var(--text-muted)' }}>
          <span>
            {tr('Hiển thị', 'Showing')} <strong style={{ color: 'var(--text-main)' }}>{paginated.length}</strong> / {filtered.length} {tr('lớp học', 'classes')}
            {categoryFilter !== 'All' && <> • <strong style={{ color: 'var(--class-accent)' }}>{categoryFilter}</strong></>}
          </span>
          {(categoryFilter !== 'All' || instructorFilter !== 'All' || search.trim()) && (
            <button
              type="button"
              className="btn btn-light btn-sm"
              onClick={() => {
                setSearch('');
                setCategoryFilter('All');
                setInstructorFilter('All');
                setPage(1);
              }}
            >
              {tr('Xóa bộ lọc', 'Clear filters')}
            </button>
          )}
        </div>

        {/* Symmetrical 3-Column Class Grid */}
        {paginated.length === 0 ? (
          <div className="card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {tr('Không tìm thấy lớp học nào phù hợp.', 'No classes match your filters.')}
          </div>
        ) : (
          <div className="catalog-grid">
            {paginated.map((cls) => {
              const ownedClass = currentUser?.role === 'Student' && isEnrolled('class', cls.id);
              const coursesCount = cls.courses?.length || cls.included_course_ids?.length || 0;
              const discountPct =
                cls.listed_price > cls.sale_price && cls.listed_price > 0
                  ? Math.round(((cls.listed_price - cls.sale_price) / cls.listed_price) * 100)
                  : 0;
              return (
                <div key={cls.id} className="course-card">
                  <Link
                    to={ownedClass ? `/my-class-details/${cls.id}` : `/public-class-details/${cls.id}`}
                    className="course-card-thumb-wrap"
                    style={{ display: 'block' }}
                  >
                    <img src={cls.thumbnail_url} alt={cls.title} className="course-card-thumb" />
                    <div style={{ position: 'absolute', top: '12px', left: '12px', right: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge-pill" style={{ background: 'var(--class-solid)', color: '#ffffff', fontSize: '11.5px' }}>
                        🎓 {cls.category_name}
                      </span>
                      {discountPct > 0 && !ownedClass && (
                        <span className="badge-pill" style={{ background: '#16a34a', color: '#ffffff', fontSize: '11.5px' }}>
                          -{discountPct}%
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="course-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <BookOpen size={13} color="var(--class-accent)" /> {coursesCount} {tr('khóa học trong lộ trình', 'courses in track')}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={13} /> {cls.total_hours} {tr('giờ', 'hrs')}
                      </span>
                    </div>

                    <h3 className="line-clamp-2" style={{ fontSize: '17.5px', fontWeight: 700, marginBottom: '6px', lineHeight: 1.35, minHeight: '47px' }}>
                      <Link to={ownedClass ? `/my-class-details/${cls.id}` : `/public-class-details/${cls.id}`} style={{ color: 'var(--text-main)' }}>
                        {cls.title}
                      </Link>
                    </h3>

                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <User size={13} color="var(--class-accent)" /> {tr('Giảng viên', 'Instructor')}: <strong>{cls.instructor_name}</strong>
                    </div>

                    <p className="line-clamp-2" style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '16px', flex: 1 }}>
                      {cls.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', paddingTop: '12px', borderTop: '1px solid var(--border-color)', marginTop: 'auto' }}>
                      {ownedClass ? (
                        <span className="badge-pill badge-active" style={{ fontSize: '12.5px', padding: '5px 11px' }}>
                          {tr('✓ Đã sở hữu', '✓ Owned')}
                        </span>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                          <span style={{ color: 'var(--badge-green-text)', fontSize: '18.5px', fontWeight: 800 }}>
                            {cls.sale_price === 0 ? tr('MIỄN PHÍ', 'FREE') : formatVND(cls.sale_price)}
                          </span>
                          {cls.listed_price > cls.sale_price && (
                            <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '12.5px' }}>
                              {formatVND(cls.listed_price)}
                            </span>
                          )}
                        </div>
                      )}

                      <Link
                        to={ownedClass ? `/my-class-details/${cls.id}` : `/public-class-details/${cls.id}`}
                        className={`btn btn-sm ${ownedClass ? 'btn-success' : 'btn-primary'}`}
                        style={{ fontWeight: 700 }}
                      >
                        {ownedClass ? tr('Vào học', 'Learn') : tr('Xem lộ trình', 'View Track')} <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '32px' }}>
            <div style={{ display: 'inline-flex', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                style={{
                  padding: '8px 14px',
                  border: 'none',
                  borderRight: '1px solid var(--border-color)',
                  background: 'transparent',
                  color: safePage === 1 ? 'var(--text-muted)' : 'var(--primary)',
                  cursor: safePage === 1 ? 'default' : 'pointer',
                  fontWeight: 600
                }}
              >
                {tr('Trước', 'Previous')}
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  style={{
                    padding: '8px 14px',
                    border: 'none',
                    borderRight: '1px solid var(--border-color)',
                    background: safePage === num ? 'var(--primary)' : 'transparent',
                    color: safePage === num ? '#ffffff' : 'var(--primary)',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={{
                  padding: '8px 14px',
                  border: 'none',
                  background: 'transparent',
                  color: safePage === totalPages ? 'var(--text-muted)' : 'var(--primary)',
                  cursor: safePage === totalPages ? 'default' : 'pointer',
                  fontWeight: 600
                }}
              >
                {tr('Sau', 'Next')}
              </button>
            </div>
          </div>
        )}
=======
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800 }}>Live &amp; Scheduled Classes</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14.5px' }}>
            Join structured instructor-led cohorts with weekly timetables, live Q&amp;A, and graded assessments.
          </p>
        </div>

        <div className="card" style={{ padding: '16px 20px', marginBottom: '28px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-control"
            style={{ flex: 2, minWidth: '240px' }}
            placeholder="Search classes by code or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-control"
            style={{ flex: 1, minWidth: '180px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c.setting_id} value={c.setting_name}>
                {c.setting_name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
          {filtered.map((cls) => {
            const ownedClass = currentUser?.role === 'Student' && isEnrolled('class', cls.id);
            return (
              <div key={cls.id} className="course-card">
                <img src={cls.thumbnail_url} alt={cls.title} className="course-card-thumb" />
                <div className="course-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>
                      {cls.category_name}
                    </span>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {cls.total_hours} hrs
                    </span>
                  </div>
                  <h3 style={{ fontSize: '19px', fontWeight: 700, marginBottom: '6px' }}>
                    {cls.title}
                  </h3>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <User size={14} color="#0066ff" /> Instructor: <strong>{cls.instructor_name}</strong>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    📅 {cls.start_date} → {cls.end_date}
                    <br />
                    🕒 {cls.schedule || `${cls.syllabus?.days_of_week?.join(', ')} (${cls.syllabus?.start_time} - ${cls.syllabus?.end_time})`}
                  </div>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '16px', flex: 1 }}>
                    {cls.description}
                  </p>
                  {ownedClass ? (
                    <div style={{ marginBottom: '14px' }}>
                      <span className="badge-pill badge-active" style={{ fontSize: '13.5px', padding: '6px 14px' }}>
                        ✓ Owned
                      </span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '14px' }}>
                      {cls.listed_price > cls.sale_price && (
                        <span style={{ textDecoration: 'line-through', color: '#94a3b8' }}>
                          {formatVND(cls.listed_price)}
                        </span>
                      )}
                      <span style={{ color: '#16a34a', fontSize: '21px', fontWeight: 800 }}>
                        {cls.sale_price === 0 ? 'FREE' : formatVND(cls.sale_price)}
                      </span>
                    </div>
                  )}
                  <Link
                    to={ownedClass ? `/my-class-details/${cls.id}` : `/public-class-details/${cls.id}`}
                    className={`btn ${ownedClass ? 'btn-success' : 'btn-primary'} btn-block`}
                  >
                    {ownedClass ? 'LEARN' : 'VIEW CLASS SYLLABUS & DETAILS'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      </div>
    </PublicLayout>
  );
}
