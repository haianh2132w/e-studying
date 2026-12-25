<<<<<<< HEAD
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Clock,
  BookOpen,
  Search,
  ArrowRight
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
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { RatingBadge } from '../../components/common/RatingStars';
import { useApp, formatVND } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';

export function PublicCoursesPage() {
  const { courses, settings, currentUser, isEnrolled } = useApp();
  const { tr } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get('category') || 'All');
=======
import { api } from '../../services/api';
import { adaptCourse, adaptClass } from '../../services/adapters';

export function PublicCoursesPage() {
  const { courses, settings, currentUser, isEnrolled } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [selectedInstructor, setSelectedInstructor] = useState('All');
  const [priceSort, setPriceSort] = useState('default');
  const [page, setPage] = useState(1);

<<<<<<< HEAD
  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setSelectedCategory(paramCat);
      setPage(1);
    }
  }, [searchParams]);

  const activeCourses = useMemo(() => courses.filter((c) => c.status === 1), [courses]);

  const categories = useMemo(() => {
    const counts = new Map();
    for (const c of activeCourses) {
      counts.set(c.category_name, (counts.get(c.category_name) || 0) + 1);
    }
    const base = settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);
    if (base.length > 0) {
      return base
        .map((cat) => ({ id: cat.setting_id, name: cat.setting_name, count: counts.get(cat.setting_name) || 0 }))
        .filter((cat) => cat.count > 0);
    }
    return Array.from(counts.entries()).map(([name, count], idx) => ({ id: idx + 1, name, count }));
  }, [settings, activeCourses]);

  const instructors = useMemo(
    () => Array.from(new Set(activeCourses.map((c) => c.instructor_name).filter(Boolean))),
    [activeCourses]
  );

  const handleSelectCategory = (catName) => {
    setSelectedCategory(catName);
    setPage(1);
    if (catName === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: catName }, { replace: true });
    }
  };

  const filtered = useMemo(() => {
    return activeCourses
      .filter((c) => {
        const q = search.trim().toLowerCase();
        const matchKeyword =
          !q ||
          c.title.toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q) ||
          (c.category_name || '').toLowerCase().includes(q);
        const matchCat = selectedCategory === 'All' || c.category_name === selectedCategory;
        const matchInst = selectedInstructor === 'All' || c.instructor_name === selectedInstructor;
        return matchKeyword && matchCat && matchInst;
      })
      .sort((a, b) => {
        if (priceSort === 'asc') return a.sale_price - b.sale_price;
        if (priceSort === 'desc') return b.sale_price - a.sale_price;
        if (priceSort === 'featured') return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.id - b.id;
        return a.id - b.id;
      });
  }, [activeCourses, search, selectedCategory, selectedInstructor, priceSort]);

  const perPage = 9;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);
=======
  const categories = settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);
  const activeCourses = courses.filter((c) => c.status === 1);
  const instructors = Array.from(new Set(activeCourses.map((c) => c.instructor_name)));

  const filtered = activeCourses
    .filter((c) => {
      const matchKeyword =
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        (c.description || '').toLowerCase().includes(search.toLowerCase());
      const matchCat = selectedCategory === 'All' || c.category_name === selectedCategory;
      const matchInst = selectedInstructor === 'All' || c.instructor_name === selectedInstructor;
      return matchKeyword && matchCat && matchInst;
    })
    .sort((a, b) => {
      if (priceSort === 'asc') return a.sale_price - b.sale_price;
      if (priceSort === 'desc') return b.sale_price - a.sale_price;
      return a.id - b.id;
    });

  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  return (
    <PublicLayout>
      <div className="container-main">
<<<<<<< HEAD
        {/* Page Header */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
            <BookOpen size={13} /> {tr('THƯ VIỆN KHÓA HỌC GIẢNG DẠY', 'INSTRUCTOR-LED COURSE CATALOG')}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {tr('Khám phá Khóa học', 'Explore Courses')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', margin: 0 }}>
            {tr(
              `Hơn ${activeCourses.length} khóa học thực chiến thuộc ${categories.length} lĩnh vực, chia chương bài bản kèm bài kiểm tra & Flashcard ôn tập.`,
              `${activeCourses.length} hands-on courses across ${categories.length} fields with structured chapters, quizzes, and flashcards.`
            )}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="category-chip-bar" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            className={`category-chip ${selectedCategory === 'All' ? 'active' : ''}`}
            onClick={() => handleSelectCategory('All')}
          >
            {tr('Tất cả', 'All')} <span className="category-chip-count">{activeCourses.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`category-chip ${selectedCategory === cat.name ? 'active' : ''}`}
              onClick={() => handleSelectCategory(cat.name)}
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
                placeholder={tr('Tìm khóa học theo tên hoặc từ khóa...', 'Search courses by title or keyword...')}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              className="form-control"
              value={selectedInstructor}
              onChange={(e) => {
                setSelectedInstructor(e.target.value);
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
              <option value="featured">{tr('Sắp xếp: Nổi bật', 'Sort by: Featured')}</option>
              <option value="default">{tr('Mặc định', 'Default')}</option>
              <option value="asc">{tr('Giá: Thấp đến Cao', 'Price: Low to High')}</option>
              <option value="desc">{tr('Giá: Cao đến Thấp', 'Price: High to Low')}</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', fontSize: '13.5px', color: 'var(--text-muted)' }}>
          <span>
            {tr('Hiển thị', 'Showing')} <strong style={{ color: 'var(--text-main)' }}>{paginated.length}</strong> / {filtered.length} {tr('khóa học', 'courses')}
            {selectedCategory !== 'All' && <> • <strong style={{ color: 'var(--primary)' }}>{selectedCategory}</strong></>}
          </span>
          {(selectedCategory !== 'All' || selectedInstructor !== 'All' || search.trim()) && (
            <button
              type="button"
              className="btn btn-light btn-sm"
              onClick={() => {
                setSearch('');
                setSelectedInstructor('All');
                handleSelectCategory('All');
              }}
            >
              {tr('Xóa bộ lọc', 'Clear filters')}
            </button>
          )}
        </div>

        {/* Symmetrical 3-Column Course Grid */}
        {paginated.length === 0 ? (
          <div className="card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {tr('Không tìm thấy khóa học nào phù hợp với bộ lọc.', 'No courses match your filters.')}
          </div>
        ) : (
          <div className="catalog-grid">
            {paginated.map((course) => {
              const owned = currentUser?.role === 'Student' && isEnrolled('course', course.id);
              const hours = course.durationHours || Math.round((course.duration || 0) / 60);
              const discountPct =
                course.listed_price > course.sale_price && course.listed_price > 0
                  ? Math.round(((course.listed_price - course.sale_price) / course.listed_price) * 100)
                  : 0;
              return (
                <div key={course.id} className="course-card">
                  <Link
                    to={owned ? `/learn/${course.id}` : `/public-course-details/${course.id}`}
                    className="course-card-thumb-wrap"
                    style={{ display: 'block' }}
                  >
                    <img src={course.thumbnail_url} alt={course.title} className="course-card-thumb" />
                    <div style={{ position: 'absolute', top: '12px', left: '12px', right: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge-pill" style={{ background: 'rgba(15, 23, 42, 0.78)', color: '#ffffff', fontSize: '11.5px' }}>
                        {course.category_name}
                      </span>
                      {discountPct > 0 && !owned && (
                        <span className="badge-pill" style={{ background: '#16a34a', color: '#ffffff', fontSize: '11.5px' }}>
                          -{discountPct}%
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="course-card-body">
                    <h3 className="line-clamp-2" style={{ fontSize: '17.5px', fontWeight: 700, marginBottom: '8px', lineHeight: 1.35, minHeight: '47px' }}>
                      <Link to={owned ? `/learn/${course.id}` : `/public-course-details/${course.id}`} style={{ color: 'var(--text-main)' }}>
                        {course.title}
                      </Link>
                    </h3>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        fontSize: '13px',
                        color: 'var(--text-muted)',
                        marginBottom: '8px',
                        flexWrap: 'wrap'
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <User size={13} color="var(--primary)" /> {course.instructor_name}
                      </span>
                      {hours > 0 && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={13} /> {hours} {tr('giờ', 'hrs')}
                        </span>
                      )}
                    </div>

                    <div style={{ marginBottom: '10px' }}>
                      <RatingBadge averageRating={course.averageRating} reviewCount={course.reviewCount} />
                    </div>

                    <p className="line-clamp-2" style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '16px', flex: 1 }}>
                      {course.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', paddingTop: '12px', borderTop: '1px solid var(--border-color)', marginTop: 'auto' }}>
                      {owned ? (
                        <span className="badge-pill badge-active" style={{ fontSize: '12.5px', padding: '5px 11px' }}>
                          {tr('✓ Đã sở hữu', '✓ Owned')}
                        </span>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                          <span style={{ color: 'var(--badge-green-text)', fontSize: '18.5px', fontWeight: 800 }}>
                            {course.sale_price === 0 ? tr('MIỄN PHÍ', 'FREE') : formatVND(course.sale_price)}
                          </span>
                          {course.listed_price > course.sale_price && (
                            <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '12.5px' }}>
                              {formatVND(course.listed_price)}
                            </span>
                          )}
                        </div>
                      )}

                      <Link
                        to={owned ? `/learn/${course.id}` : `/public-course-details/${course.id}`}
                        className={`btn btn-sm ${owned ? 'btn-success' : 'btn-primary'}`}
                        style={{ fontWeight: 700 }}
                      >
                        {owned ? tr('Vào học', 'Learn') : tr('Chi tiết', 'Details')} <ArrowRight size={14} />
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
=======
        <div
          className="card"
          style={{
            padding: '18px 22px',
            marginBottom: '28px',
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr 1fr',
            gap: '14px',
            alignItems: 'center'
          }}
        >
          <input
            type="text"
            className="form-control"
            placeholder="Search courses by title or keyword..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />

          <select
            className="form-control"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.setting_id} value={cat.setting_name}>
                {cat.setting_name}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={selectedInstructor}
            onChange={(e) => {
              setSelectedInstructor(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Instructors</option>
            {instructors.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>

          <select className="form-control" value={priceSort} onChange={(e) => setPriceSort(e.target.value)}>
            <option value="default">Sort by: Featured</option>
            <option value="asc">Price: Low to High</option>
            <option value="desc">Price: High to Low</option>
          </select>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '26px'
          }}
        >
          {paginated.map((course) => {
            const owned = currentUser?.role === 'Student' && isEnrolled('course', course.id);
            return (
              <div key={course.id} className="course-card">
                <img src={course.thumbnail_url} alt={course.title} className="course-card-thumb" />
                <div className="course-card-body">
                  <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '6px' }}>
                    {course.title}
                  </h3>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '13.5px',
                      color: 'var(--text-muted)',
                      marginBottom: '8px'
                    }}
                  >
                    <User size={15} color="#0066ff" fill="#0066ff" />
                    <span>{course.instructor_name}</span>
                    <span>•</span>
                    <span>{course.category_name}</span>
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <RatingBadge averageRating={course.averageRating} reviewCount={course.reviewCount} />
                  </div>
                  <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '18px', flex: 1 }}>
                    {course.description}
                  </p>

                  {owned ? (
                    <div style={{ marginBottom: '16px' }}>
                      <span className="badge-pill badge-active" style={{ fontSize: '13.5px', padding: '6px 14px' }}>
                        ✓ Owned
                      </span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '16px' }}>
                      {course.listed_price > course.sale_price && (
                        <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '16px' }}>
                          {formatVND(course.listed_price)}
                        </span>
                      )}
                      <span style={{ color: '#16a34a', fontSize: '23px', fontWeight: 800, textDecoration: 'underline' }}>
                        {course.sale_price === 0 ? 'FREE' : formatVND(course.sale_price)}
                      </span>
                    </div>
                  )}

                  <Link
                    to={owned ? `/learn/${course.id}` : `/public-course-details/${course.id}`}
                    className={`btn ${owned ? 'btn-success' : 'btn-primary'} btn-block`}
                    style={{ padding: '11px', fontWeight: 700, letterSpacing: '0.4px' }}
                  >
                    {owned ? 'LEARN' : 'VIEW DETAILS'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '32px' }}>
          <div style={{ display: 'inline-flex', borderRadius: '7px', overflow: 'hidden', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              style={{
                padding: '8px 14px',
                border: 'none',
                borderRight: '1px solid var(--border-color)',
                background: 'transparent',
                color: page === 1 ? '#94a3b8' : '#0066ff',
                cursor: page === 1 ? 'default' : 'pointer'
              }}
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPage(num)}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                style={{
                  padding: '8px 14px',
                  border: 'none',
                  borderRight: '1px solid var(--border-color)',
<<<<<<< HEAD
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
                  background: page === num ? '#0066ff' : 'transparent',
                  color: page === num ? '#fff' : '#0066ff',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              style={{
                padding: '8px 14px',
                border: 'none',
                background: 'transparent',
                color: page === totalPages ? '#94a3b8' : '#0066ff',
                cursor: page === totalPages ? 'default' : 'pointer'
              }}
            >
              Next
            </button>
          </div>
        </div>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      </div>
    </PublicLayout>
  );
}
