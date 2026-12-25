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
import { RatingBadge } from '../../components/common/RatingStars';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptCourse, adaptClass } from '../../services/adapters';

export function PublicCoursesPage() {
  const { courses, settings, currentUser, isEnrolled } = useApp();
  const { tr } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedInstructor, setSelectedInstructor] = useState('All');
  const [priceSort, setPriceSort] = useState('default');
  const [page, setPage] = useState(1);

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

  return (
    <PublicLayout>
      <div className="container-main">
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
            placeholder={tr('Tìm khóa học theo tên hoặc từ khóa...', 'Search courses by title or keyword...')}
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
            <option value="All">{tr('Tất cả danh mục', 'All Categories')}</option>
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
            <option value="All">{tr('Tất cả giảng viên', 'All Instructors')}</option>
            {instructors.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>

          <select className="form-control" value={priceSort} onChange={(e) => setPriceSort(e.target.value)}>
            <option value="default">{tr('Sắp xếp: Nổi bật', 'Sort by: Featured')}</option>
            <option value="asc">{tr('Giá: Thấp đến Cao', 'Price: Low to High')}</option>
            <option value="desc">{tr('Giá: Cao đến Thấp', 'Price: High to Low')}</option>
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
                        {tr('✓ Đã sở hữu', '✓ Owned')}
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
                        {course.sale_price === 0 ? tr('MIỄN PHÍ', 'FREE') : formatVND(course.sale_price)}
                      </span>
                    </div>
                  )}

                  <Link
                    to={owned ? `/learn/${course.id}` : `/public-course-details/${course.id}`}
                    className={`btn ${owned ? 'btn-success' : 'btn-primary'} btn-block`}
                    style={{ padding: '11px', fontWeight: 700, letterSpacing: '0.4px' }}
                  >
                    {owned ? tr('VÀO HỌC', 'LEARN') : tr('XEM CHI TIẾT', 'VIEW DETAILS')}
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
              {tr('Sau', 'Next')}
            </button>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
