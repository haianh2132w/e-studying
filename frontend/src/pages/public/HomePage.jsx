import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  User,
  BookOpen,
  Layers,
  Clock,
  Sparkles,
  ArrowRight,
  GraduationCap
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { RatingBadge } from '../../components/common/RatingStars';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { coverFor } from '../../utils/coverArt';

const HERO_SLIDES = [
  {
    id: 1,
    badgeVi: 'Lộ trình Full-stack & Backend',
    badgeEn: 'Backend & Full-stack Track',
    titleVi: 'Kỹ thuật Backend & API Hiện đại',
    titleEn: 'Modern Backend & API Engineering',
    subtitleVi: 'Làm chủ NestJS, Node.js, cơ sở dữ liệu và kiến trúc sạch qua dự án thực chiến cùng giảng viên.',
    subtitleEn: 'Master NestJS, Node.js, databases, and clean architecture through hands-on instructor-led projects.',
    category: 'Backend',
    fallbackCover: coverFor({ title: 'Backend Hero', category: 'Backend', kind: 'class', id: 101 })
  },
  {
    id: 2,
    badgeVi: 'Frontend, Mobile & Thiết kế UI/UX',
    badgeEn: 'Frontend, Mobile & UI/UX',
    titleVi: 'React, Next.js, Flutter & Figma',
    titleEn: 'React, Next.js, Flutter & Figma',
    subtitleVi: 'Xây dựng giao diện sản phẩm chuyên nghiệp đa nền tảng từ Web đến Mobile và Design System.',
    subtitleEn: 'Craft production Web and Mobile applications with modern frameworks and scalable Design Systems.',
    category: 'Frontend',
    fallbackCover: coverFor({ title: 'Frontend Hero', category: 'Frontend', kind: 'class', id: 202 })
  },
  {
    id: 3,
    badgeVi: 'Data, AI & DevOps Cloud',
    badgeEn: 'Data, AI & DevOps Cloud',
    titleVi: 'Phân tích Dữ liệu, ML & Cloud AWS',
    titleEn: 'Data Analytics, ML & AWS Cloud',
    subtitleVi: 'Từ Python, Machine Learning đến Docker, Kubernetes và triển khai hệ thống tự động lên Cloud.',
    subtitleEn: 'From Python and Machine Learning to Docker, Kubernetes, and automated cloud deployments.',
    category: 'Data & AI',
    fallbackCover: coverFor({ title: 'Data AI Hero', category: 'Data & AI', kind: 'class', id: 303 })
  }
];

// Pick up to `limit` items evenly spread across categories (prioritizing featured first)
function pickBalanced(items, limit) {
  const ordered = [...items].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const buckets = new Map();
  for (const item of ordered) {
    const key = item.category_name || 'General';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  }
  const picked = [];
  let added = true;
  while (picked.length < limit && added) {
    added = false;
    for (const list of buckets.values()) {
      if (list.length > 0 && picked.length < limit) {
        picked.push(list.shift());
        added = true;
      }
    }
  }
  return picked;
}

export function HomePage() {
  const { courses, classes, settings, currentUser, isEnrolled } = useApp();
  const { tr } = useLanguage();
  const [slideIdx, setSlideIdx] = useState(0);
  const navigate = useNavigate();

  const activeCourses = useMemo(() => courses.filter((c) => c.status === 1), [courses]);
  const activeClasses = useMemo(() => classes.filter((cls) => cls.status === 1), [classes]);

  const categories = useMemo(() => {
    const counts = new Map();
    for (const c of activeCourses) {
      counts.set(c.category_name, (counts.get(c.category_name) || 0) + 1);
    }
    const base = settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);
    if (base.length > 0) {
      return base
        .map((cat) => ({ name: cat.setting_name, count: counts.get(cat.setting_name) || 0 }))
        .filter((cat) => cat.count > 0);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [settings, activeCourses]);

  const highlightedCourses = useMemo(() => pickBalanced(activeCourses, 8), [activeCourses]);
  const featuredClasses = useMemo(() => pickBalanced(activeClasses, 6), [activeClasses]);
  const instructorCount = useMemo(
    () => new Set(activeCourses.map((c) => c.instructor_name).filter(Boolean)).size,
    [activeCourses]
  );

  const currentSlide = HERO_SLIDES[slideIdx];
  const prevSlide = () => setSlideIdx((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  const nextSlide = () => setSlideIdx((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));

  return (
    <PublicLayout>
      <div className="container-main">
        {/* Hero Banner Carousel */}
        <div
          style={{
            position: 'relative',
            borderRadius: '20px',
            overflow: 'hidden',
            minHeight: '330px',
            marginBottom: '26px',
            boxShadow: '0 14px 36px rgba(15, 23, 42, 0.16)',
            background: '#0f172a'
          }}
        >
          <img
            src={currentSlide.fallbackCover}
            alt={tr(currentSlide.titleVi, currentSlide.titleEn)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              minHeight: '330px',
              background: 'linear-gradient(100deg, rgba(11, 20, 50, 0.90) 0%, rgba(15, 32, 82, 0.62) 60%, rgba(15, 23, 42, 0.38) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '32px 26px',
              gap: '16px'
            }}
          >
            <button type="button" onClick={prevSlide} style={carouselArrowStyle} aria-label="Previous slide">
              <ChevronLeft size={20} />
            </button>

            <div style={{ flex: 1, maxWidth: '680px', padding: '0 16px', color: '#ffffff' }}>
              <span
                className="badge-pill"
                style={{
                  background: 'rgba(255, 255, 255, 0.16)',
                  color: '#e0f2fe',
                  border: '1px solid rgba(255,255,255,0.24)',
                  fontSize: '12px',
                  marginBottom: '12px'
                }}
              >
                <Sparkles size={12} /> {tr(currentSlide.badgeVi, currentSlide.badgeEn)}
              </span>
              <h1 style={{ fontSize: '36px', fontWeight: 800, marginBottom: '10px', letterSpacing: '-0.5px', lineHeight: 1.2, color: '#ffffff' }}>
                {tr(currentSlide.titleVi, currentSlide.titleEn)}
              </h1>
              <p style={{ fontSize: '15.5px', color: '#dbeafe', marginBottom: '22px', lineHeight: 1.55, maxWidth: '580px' }}>
                {tr(currentSlide.subtitleVi, currentSlide.subtitleEn)}
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => navigate(`/public-courses?category=${encodeURIComponent(currentSlide.category)}`)}
                  className="btn"
                  style={{
                    background: '#ffffff',
                    color: '#1d4ed8',
                    borderRadius: '10px',
                    padding: '10px 22px',
                    fontSize: '14px',
                    fontWeight: 700,
                    border: 'none'
                  }}
                >
                  {tr('Khám phá khóa học', 'Explore Courses')} <ArrowRight size={15} />
                </button>
                <Link
                  to="/public-classes"
                  className="btn"
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    color: '#ffffff',
                    border: '1px solid rgba(255,255,255,0.38)',
                    borderRadius: '10px',
                    padding: '10px 20px',
                    fontSize: '14px',
                    fontWeight: 700
                  }}
                >
                  {tr('Xem lớp lộ trình', 'Browse Class Tracks')}
                </Link>
              </div>
            </div>

            <button type="button" onClick={nextSlide} style={carouselArrowStyle} aria-label="Next slide">
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Slide Dots */}
          <div style={{ position: 'absolute', bottom: '14px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 2 }}>
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlideIdx(idx)}
                style={{
                  width: idx === slideIdx ? '24px' : '8px',
                  height: '8px',
                  borderRadius: '999px',
                  border: 'none',
                  background: idx === slideIdx ? '#ffffff' : 'rgba(255,255,255,0.45)',
                  cursor: 'pointer',
                  transition: 'width 0.2s ease'
                }}
              />
            ))}
          </div>
        </div>

        {/* Platform Summary & Quick Category Filter Strip */}
        <div
          className="card"
          style={{
            padding: '18px 22px',
            marginBottom: '42px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap', fontSize: '13.5px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <BookOpen size={15} color="var(--primary)" />
                <strong style={{ color: 'var(--text-main)' }}>{activeCourses.length}</strong> {tr('khóa học', 'courses')}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Layers size={15} color="var(--class-accent)" />
                <strong style={{ color: 'var(--text-main)' }}>{activeClasses.length}</strong> {tr('lớp lộ trình', 'class tracks')}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <GraduationCap size={15} color="var(--primary)" />
                <strong style={{ color: 'var(--text-main)' }}>{instructorCount}</strong> {tr('giảng viên phụ trách', 'instructors')}
              </span>
            </div>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--primary)' }}>
              {tr('Chọn lĩnh vực để lọc nhanh:', 'Jump to a topic:')}
            </span>
          </div>

          <div className="category-chip-bar">
            <button type="button" className="category-chip active" onClick={() => navigate('/public-courses')}>
              {tr('Tất cả', 'All')} <span className="category-chip-count">{activeCourses.length}</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className="category-chip"
                onClick={() => navigate(`/public-courses?category=${encodeURIComponent(cat.name)}`)}
              >
                {cat.name} <span className="category-chip-count">{cat.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Highlighted Courses (Balanced across categories — 4x2 grid) */}
        <div style={{ marginBottom: '50px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '22px', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
                {tr('Khóa học nổi bật đa lĩnh vực', 'Featured Courses Across Topics')}
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
                {tr('Tuyển chọn các khóa học trọng tâm từ Backend, Frontend, Data & AI, Mobile đến Design & DevOps.', 'Curated instructor-led courses across Backend, Frontend, Data & AI, Mobile, Design, and DevOps.')}
              </p>
            </div>
            <Link to="/public-courses" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              {tr(`Xem tất cả ${activeCourses.length} khóa học`, `View All ${activeCourses.length} Courses`)} <ArrowRight size={15} />
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))',
              gap: '20px'
            }}
          >
            {highlightedCourses.map((course) => {
              const owned = currentUser?.role === 'Student' && isEnrolled('course', course.id);
              const discountPct =
                course.listed_price > course.sale_price && course.listed_price > 0
                  ? Math.round(((course.listed_price - course.sale_price) / course.listed_price) * 100)
                  : 0;
              return (
                <div
                  key={course.id}
                  className="highlight-course-card"
                  style={{ height: '238px' }}
                  onClick={() => navigate(owned ? `/learn/${course.id}` : `/public-course-details/${course.id}`)}
                >
                  <img src={course.thumbnail_url} alt={course.title} />
                  <div className="highlight-course-overlay" style={{ justifyContent: 'space-between', padding: '16px 18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span className="badge-pill" style={{ background: 'rgba(15, 23, 42, 0.72)', color: '#ffffff', fontSize: '11px' }}>
                        {course.category_name}
                      </span>
                      {discountPct > 0 && !owned && (
                        <span className="badge-pill" style={{ background: '#16a34a', color: '#ffffff', fontSize: '11px' }}>
                          -{discountPct}%
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="line-clamp-2" style={{ fontSize: '15.5px', fontWeight: 700, marginBottom: '4px', color: '#ffffff', lineHeight: 1.35, minHeight: '42px' }}>
                        {course.title}
                      </h3>
                      <div style={{ fontSize: '12px', color: '#cbd5e1', marginBottom: '8px', height: '18px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {course.instructor_name} • {course.durationHours || Math.round((course.duration || 0) / 60)} {tr('giờ', 'hrs')}
                      </div>
                      <div style={{ height: '24px', display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                        <RatingBadge averageRating={course.averageRating} reviewCount={course.reviewCount} dark />
                      </div>
                      <div style={{ height: '26px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', whiteSpace: 'nowrap' }}>
                        {owned ? (
                          <span className="badge-pill" style={{ background: 'rgba(22, 163, 74, 0.92)', color: '#ffffff', fontSize: '11.5px' }}>
                            {tr('✓ Vào học', '✓ Learn')}
                          </span>
                        ) : course.sale_price === 0 ? (
                          <span style={{ color: '#86efac', fontWeight: 800 }}>{tr('MIỄN PHÍ', 'FREE')}</span>
                        ) : (
                          <>
                            {course.listed_price > course.sale_price && (
                              <span style={{ textDecoration: 'line-through', color: '#cbd5e1', fontSize: '12px' }}>
                                {formatVND(course.listed_price)}
                              </span>
                            )}
                            <span style={{ color: '#fde047', fontWeight: 800 }}>
                              {formatVND(course.sale_price)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Featured Classes Section (Balanced 6 tracks — 2 tidy rows of 3) */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '22px', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <h2 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
                {tr('Lớp học & Lộ trình Đào tạo nổi bật', 'Featured Classes & Learning Tracks')}
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
                {tr('Lộ trình bài bản kết hợp các khóa học chuyên sâu, đồ án thực chiến và hướng dẫn trực tiếp từ giảng viên.', 'Structured roadmaps combining instructor-led courses, hands-on projects, and code reviews.')}
              </p>
            </div>
            <Link to="/public-classes" style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              {tr(`Khám phá tất cả ${activeClasses.length} lớp học`, `Explore All ${activeClasses.length} Classes`)} <ArrowRight size={15} />
            </Link>
          </div>

          <div className="catalog-grid">
            {featuredClasses.map((cls) => {
              const ownedClass = currentUser?.role === 'Student' && isEnrolled('class', cls.id);
              const coursesCount = cls.courses?.length || cls.included_course_ids?.length || 0;
              const discountPct =
                cls.listed_price > cls.sale_price && cls.listed_price > 0
                  ? Math.round(((cls.listed_price - cls.sale_price) / cls.listed_price) * 100)
                  : 0;
              return (
                <div key={cls.id} className="course-card">
                  <div className="course-card-thumb-wrap">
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
                  </div>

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
                      {cls.title}
                    </h3>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                      <User size={13} color="var(--class-accent)" /> <strong>{cls.instructor_name}</strong>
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
                        {ownedClass ? tr('Vào học', 'Learn') : tr('Xem chi tiết', 'Details')} <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

const carouselArrowStyle = {
  width: '42px',
  height: '42px',
  borderRadius: '50%',
  border: '1.5px solid rgba(255,255,255,0.55)',
  background: 'rgba(15, 23, 42, 0.35)',
  color: '#ffffff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  flexShrink: 0
};
