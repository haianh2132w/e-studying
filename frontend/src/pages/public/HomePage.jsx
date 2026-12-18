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

const HERO_SLIDES = [
  {
    id: 1,
    titleVi: 'Kỹ thuật Backend & API Hiện đại',
    titleEn: 'Python & Backend Engineering',
    subtitleVi: 'Làm chủ thiết kế REST API, cơ sở dữ liệu và kiến trúc sạch từ con số 0.',
    subtitleEn: 'Master modern APIs, databases, and clean architecture from scratch.',
    courseId: 1,
    image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=1400&auto=format&fit=crop&q=80'
  },
  {
    id: 2,
    titleVi: 'NestJS, React & Bảo mật Web',
    titleEn: 'NestJS, React & Web Security',
    subtitleVi: 'Xây dựng ứng dụng web toàn diện với phân quyền RBAC, HttpOnly JWT Cookie và chống CSRF.',
    subtitleEn: 'Build full-stack web applications with RBAC, JWT HttpOnly cookies, and CSRF protection.',
    courseId: 2,
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1400&auto=format&fit=crop&q=80'
  },
  {
    id: 3,
    titleVi: 'An toàn thông tin & Phòng thủ OWASP',
    titleEn: 'Cyber Security & OWASP Defense',
    subtitleVi: 'Thực hành phòng chống chuyên sâu SQLi, XSS, CSRF, IDOR và lỗ hổng tải tệp.',
    subtitleEn: 'Hands-on defense-in-depth against SQLi, XSS, CSRF, IDOR, and Zip Bombs.',
    courseId: 3,
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1400&auto=format&fit=crop&q=80'
  }
];

export function HomePage() {
  const { isLive, courses, classes, currentUser, isEnrolled } = useApp();
  const { tr } = useLanguage();
  const [slideIdx, setSlideIdx] = useState(0);
  const navigate = useNavigate();

  const activeCourses = courses.filter((c) => c.status === 1);
  const highlightedCourses = isLive
    ? activeCourses.slice(0, 8)
    : ([6, 7, 5, 8, 9, 3, 10, 11]
        .map((id) => activeCourses.find((c) => c.id === id))
        .filter(Boolean).length > 0
        ? [6, 7, 5, 8, 9, 3, 10, 11].map((id) => activeCourses.find((c) => c.id === id)).filter(Boolean)
        : activeCourses.slice(0, 8));

  const currentSlide = HERO_SLIDES[slideIdx];
  const targetCourseId = activeCourses[slideIdx]?.id || activeCourses[0]?.id || currentSlide.courseId;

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
            height: '340px',
            marginBottom: '44px',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.16)'
          }}
        >
          <img
            src={currentSlide.image}
            alt={tr(currentSlide.titleVi, currentSlide.titleEn)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, rgba(10, 18, 42, 0.88) 0%, rgba(10, 25, 65, 0.55) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 32px'
            }}
          >
            <button type="button" onClick={prevSlide} style={carouselArrowStyle} aria-label="Previous slide">
              <ChevronLeft size={22} />
            </button>

            <div style={{ flex: 1, maxWidth: '650px', padding: '0 28px', color: '#ffffff' }}>
              <h1 style={{ fontSize: '42px', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.5px' }}>
                {tr(currentSlide.titleVi, currentSlide.titleEn)}
              </h1>
              <p style={{ fontSize: '16px', color: '#cbd5e1', marginBottom: '24px' }}>
                {tr(currentSlide.subtitleVi, currentSlide.subtitleEn)}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/public-course-details/${targetCourseId}`)}
                style={{
                  background: 'transparent',
                  color: '#ffffff',
                  border: '2px solid #ffffff',
                  borderRadius: '30px',
                  padding: '10px 32px',
                  fontSize: '14px',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  cursor: 'pointer'
                }}
              >
                {tr('XEM THÊM', 'MORE')}
              </button>
            </div>

            <button type="button" onClick={nextSlide} style={carouselArrowStyle} aria-label="Next slide">
              <ChevronRight size={22} />
            </button>
          </div>
        </div>

        {/* Highlighted Courses */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '30px', fontWeight: 800 }}>{tr('Khóa học nổi bật', 'Highlighted Courses')}</h2>
            <Link to="/public-courses" style={{ color: '#0066ff', fontWeight: 600, fontSize: '14.5px' }}>
              {tr('Xem tất cả khóa học →', 'View All Courses →')}
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))',
              gap: '22px'
            }}
          >
            {highlightedCourses.map((course) => {
              const owned = currentUser?.role === 'Student' && isEnrolled('course', course.id);
              return (
                <div
                  key={course.id}
                  className="highlight-course-card"
                  onClick={() => navigate(owned ? `/learn/${course.id}` : `/public-course-details/${course.id}`)}
                >
                  <img src={course.thumbnail_url} alt={course.title} />
                  <div className="highlight-course-overlay">
                    <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '4px', color: '#fff' }}>
                      {course.title}
                    </h3>
                    <div style={{ marginBottom: '6px' }}>
                      <RatingBadge
                        averageRating={course.averageRating}
                        reviewCount={course.reviewCount}
                        dark
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                      {owned ? (
                        <span
                          className="badge-pill"
                          style={{ background: 'rgba(22, 163, 74, 0.92)', color: '#ffffff', fontSize: '12px' }}
                        >
                          {tr('✓ Đã sở hữu • Vào học', '✓ Owned • Learn')}
                        </span>
                      ) : course.sale_price === 0 ? (
                        <span style={{ color: '#86efac', fontWeight: 800 }}>{tr('MIỄN PHÍ', 'FREE')}</span>
                      ) : course.listed_price > course.sale_price ? (
                        <>
                          <span style={{ textDecoration: 'line-through', color: '#cbd5e1', fontWeight: 600 }}>
                            {formatVND(course.listed_price)}
                          </span>
                          <span style={{ color: '#facc15', fontWeight: 800, textDecoration: 'underline' }}>
                            {formatVND(course.sale_price)}
                          </span>
                        </>
                      ) : (
                        <span style={{ color: '#ffffff', fontWeight: 800 }}>
                          {formatVND(course.sale_price)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Public Classes Section */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '26px', fontWeight: 800 }}>{tr('Lớp học nổi bật', 'Featured Live Classes')}</h2>
            <Link to="/public-classes" style={{ color: '#0066ff', fontWeight: 600, fontSize: '14.5px' }}>
              {tr('Khám phá tất cả lớp học →', 'Explore All Classes →')}
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
            {classes.filter((cls) => cls.status === 1).map((cls) => {
              const ownedClass = currentUser?.role === 'Student' && isEnrolled('class', cls.id);
              return (
                <div key={cls.id} className="course-card">
                  <img src={cls.thumbnail_url} alt={cls.title} className="course-card-thumb" />
                  <div className="course-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>
                        {cls.category_name}
                      </span>
                      <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                        {tr('Khai giảng', 'Starts')}: {cls.start_date}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>
                      {cls.title}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                      <User size={14} color="#0066ff" /> {cls.instructor_name} • {cls.total_hours} {tr('giờ', 'hrs')}
                    </div>
                    <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '16px', flex: 1 }}>
                      {cls.description || cls.schedule}
                    </p>
                    {ownedClass ? (
                      <div style={{ marginBottom: '14px' }}>
                        <span className="badge-pill badge-active" style={{ fontSize: '13px', padding: '6px 12px' }}>
                          {tr('✓ Đã sở hữu', '✓ Owned')}
                        </span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '14px' }}>
                        {cls.listed_price > cls.sale_price && (
                          <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '14px' }}>
                            {formatVND(cls.listed_price)}
                          </span>
                        )}
                        <span style={{ color: '#16a34a', fontSize: '20px', fontWeight: 800 }}>
                          {cls.sale_price === 0 ? tr('MIỄN PHÍ', 'FREE') : formatVND(cls.sale_price)}
                        </span>
                      </div>
                    )}
                    <Link
                      to={ownedClass ? `/my-class-details/${cls.id}` : `/public-class-details/${cls.id}`}
                      className={`btn ${ownedClass ? 'btn-success' : 'btn-primary'} btn-block`}
                    >
                      {ownedClass ? tr('VÀO HỌC', 'LEARN') : tr('XEM CHI TIẾT LỚP HỌC', 'VIEW CLASS DETAILS')}
                    </Link>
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
  width: '44px',
  height: '44px',
  borderRadius: '50%',
  border: '1.5px solid rgba(255,255,255,0.65)',
  background: 'rgba(15, 23, 42, 0.35)',
  color: '#ffffff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer'
};
