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
import CourseReviewsSection from '../../components/common/CourseReviewsSection';
import { RatingBadge } from '../../components/common/RatingStars';
import { useApp, formatVND } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';
import { adaptCourse, adaptClass } from '../../services/adapters';

export function PublicCourseDetailsPage() {
  const { id } = useParams();
  const { isLive, courses, chapters, lessons, quizzes, currentUser, isEnrolled } = useApp();
<<<<<<< HEAD
  const { tr, localizeCourse } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [liveDetail, setLiveDetail] = useState(null);
  const [openChapterIds, setOpenChapterIds] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    if (isLive && id) {
      api.public
        .getCourse(Number(id))
        .then((res) => {
          if (!active) return;
          const adapted = adaptCourse(res);
          setLiveDetail(adapted);
          if (adapted?.chapters?.length) {
            setOpenChapterIds([adapted.chapters[0].id]);
          }
        })
        .catch(() => setLiveDetail(null));
    }
    return () => {
      active = false;
    };
  }, [isLive, id]);

  const fallbackCourse = courses.find((c) => Number(c.id) === Number(id)) || courses[0];
<<<<<<< HEAD
  const localizedLiveDetail = liveDetail ? localizeCourse(liveDetail) : null;
  const course = isLive && localizedLiveDetail ? localizedLiveDetail : fallbackCourse;

  const courseChapters = isLive && localizedLiveDetail?.chapters
    ? localizedLiveDetail.chapters.map((ch) => ({
=======
  const course = isLive && liveDetail ? liveDetail : fallbackCourse;

  const courseChapters = isLive && liveDetail?.chapters
    ? liveDetail.chapters.map((ch) => ({
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        chapter_id: ch.id,
        chapter_name: ch.title,
        description: ch.description,
        lessons: (ch.lessons || []).map((l) => ({
          lesson_id: l.id,
          lesson_name: l.title,
          lesson_type: l.type,
          duration: l.durationMin,
          is_preview: l.isPreview ? 1 : 0
        })),
        quizzes: (ch.quizzes || []).map((q) => ({
          quiz_id: q.id,
          title: q.title
        }))
      }))
    : chapters
        .filter((ch) => Number(ch.course_id) === Number(course?.id) && ch.status === 1)
        .sort((a, b) => a.order_index - b.order_index)
        .map((ch) => ({
          ...ch,
          lessons: lessons
            .filter((l) => l.chapter_id === ch.chapter_id && l.status === 1)
            .sort((a, b) => a.order_index - b.order_index),
          quizzes: quizzes.filter((q) => q.chapter_id === ch.chapter_id)
        }));

  useEffect(() => {
    if (!isLive && courseChapters.length > 0 && openChapterIds.length === 0) {
      setOpenChapterIds([courseChapters[courseChapters.length > 1 ? 1 : 0].chapter_id]);
    }
  }, [isLive, courseChapters.length]);

  useEffect(() => {
    if (window.location.hash === '#reviews') {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [id]);

  if (!course) {
    return (
      <PublicLayout>
        <div className="container-main">
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
<<<<<<< HEAD
            {tr('Đang tải chi tiết khóa học...', 'Loading course details...')}
=======
            Loading course details...
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
        </div>
      </PublicLayout>
    );
  }

  const toggleChapter = (chapterId) => {
    setOpenChapterIds((prev) =>
      prev.includes(chapterId) ? prev.filter((cid) => cid !== chapterId) : [...prev, chapterId]
    );
  };

  const allCourseLessons = courseChapters.flatMap((ch) => ch.lessons || []);
  const totalMinutes =
    course.totalMinutes ??
    (allCourseLessons.reduce((acc, l) => acc + (Number(l.duration) || 0), 0) || course.duration);

  const enrolled = isEnrolled('course', course.id);

  const handleBuyNow = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (enrolled) {
      const firstLesson = allCourseLessons[0];
      navigate(`/learn/${course.id}${firstLesson ? `?lesson=${firstLesson.lesson_id}` : ''}`);
      return;
    }
    navigate(`/enrollment?type=course&id=${course.id}`);
  };

  return (
    <PublicLayout>
      <div className="container-main">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 370px',
            gap: '32px',
            alignItems: 'start'
          }}
        >
          <div>
            <div className="card" style={{ padding: '26px 28px', marginBottom: '28px' }}>
              <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', marginBottom: '10px' }}>
                {course.category_name}
              </span>
              <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '10px' }}>{course.title}</h1>
              <div style={{ marginBottom: '14px' }}>
                <RatingBadge
                  averageRating={reviewSummary?.averageRating ?? course.averageRating}
                  reviewCount={reviewSummary?.totalReviews ?? course.reviewCount}
                />
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0066ff', marginBottom: '10px' }}>
<<<<<<< HEAD
                {tr('Mô tả khóa học', 'Course Description')}
=======
                Course Description
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </h2>
              <p style={{ fontSize: '15px', lineHeight: 1.6 }}>{course.description}</p>
              {course.objectives && (
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '10px' }}>
<<<<<<< HEAD
                  <strong>{tr('Mục tiêu khóa học', 'Objectives')}:</strong> {course.objectives}
                </p>
              )}
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-color)', fontSize: '13.5px', color: 'var(--text-muted)' }}>
                <strong>{tr('Giảng viên', 'Instructor')}:</strong> {course.instructor_name} {course.instructor_bio ? `— ${course.instructor_bio}` : ''}
=======
                  <strong>Objectives:</strong> {course.objectives}
                </p>
              )}
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-color)', fontSize: '13.5px', color: 'var(--text-muted)' }}>
                <strong>Instructor:</strong> {course.instructor_name} {course.instructor_bio ? `— ${course.instructor_bio}` : ''}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </div>
            </div>

            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0066ff', marginBottom: '10px' }}>
<<<<<<< HEAD
                {tr('Nội dung khóa học (Giáo trình)', 'Course Content (Syllabus)')}
=======
                Course Content (Syllabus)
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </h2>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  fontSize: '14px',
                  color: 'var(--text-muted)',
                  marginBottom: '18px'
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
<<<<<<< HEAD
                  <Folder size={15} /> {courseChapters.length} {tr('Chương', 'Chapters')}
                </span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <PlayCircle size={15} /> {allCourseLessons.length} {tr('Bài học', 'Lessons')}
                </span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={15} /> {totalMinutes} {tr('phút tổng cộng', 'min total')}
=======
                  <Folder size={15} /> {courseChapters.length} Chapters
                </span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <PlayCircle size={15} /> {allCourseLessons.length} Lessons
                </span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={15} /> {totalMinutes} min total
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {courseChapters.map((ch) => {
                  const isOpen = openChapterIds.includes(ch.chapter_id);
                  const chLessons = ch.lessons || [];
                  const chQuizzes = ch.quizzes || [];

                  return (
                    <div
                      key={ch.chapter_id}
                      style={{
                        borderRadius: '10px',
                        overflow: 'hidden',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-card)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleChapter(ch.chapter_id)}
                        style={{
                          width: '100%',
                          padding: '15px 20px',
                          background: isOpen ? '#007bff' : 'var(--primary-light)',
                          color: isOpen ? '#ffffff' : '#0066ff',
                          border: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <Folder size={18} fill={isOpen ? '#ffffff' : '#0066ff'} />
                          <span style={{ fontSize: '16px', fontWeight: 700 }}>{ch.chapter_name}</span>
                          <span
                            style={{
                              background: '#6c757d',
                              color: '#ffffff',
                              fontSize: '11.5px',
                              fontWeight: 700,
                              padding: '2px 9px',
                              borderRadius: '12px'
                            }}
                          >
<<<<<<< HEAD
                            {chLessons.length} {tr('Bài học', 'Lessons')}
=======
                            {chLessons.length} Lessons
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                          </span>
                        </div>
                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>

                      {isOpen && (
                        <div>
                          {ch.description && (
                            <div
                              style={{
                                padding: '12px 20px',
                                background: 'rgba(148, 163, 184, 0.08)',
                                borderBottom: '1px solid var(--border-color)',
                                fontSize: '13.5px',
                                color: 'var(--text-muted)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                              }}
                            >
                              <Info size={15} />
                              <span>{ch.description}</span>
                            </div>
                          )}

                          {chLessons.map((lesson) => {
                            const canAccess = enrolled || lesson.is_preview === 1;
                            return (
                              <div
                                key={lesson.lesson_id}
                                onClick={() => {
                                  if (canAccess) {
                                    navigate(`/learn/${course.id}?lesson=${lesson.lesson_id}`);
                                  }
                                }}
                                style={{
                                  padding: '14px 20px',
                                  borderBottom: '1px solid var(--border-color)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  cursor: canAccess ? 'pointer' : 'default'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  {lesson.lesson_type === 'DOCUMENT' ? (
                                    <FileText size={17} color="#0066ff" />
                                  ) : lesson.lesson_type === 'LINK' ? (
                                    <ExternalLink size={17} color="#7c3aed" />
                                  ) : (
                                    <Video size={17} color="#dc2626" fill="#dc2626" />
                                  )}
                                  <span style={{ fontSize: '14.5px', fontWeight: 500 }}>{lesson.lesson_name}</span>
                                  {lesson.is_preview === 1 && !enrolled && (
                                    <span className="badge-pill" style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '11px' }}>
<<<<<<< HEAD
                                      {tr('Học thử miễn phí', 'Free Preview')}
=======
                                      Free Preview
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                                    </span>
                                  )}
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                                  {!canAccess && <Lock size={14} color="#94a3b8" />}
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
<<<<<<< HEAD
                                    <Clock size={14} /> {lesson.duration} {tr('phút', 'min')}
=======
                                    <Clock size={14} /> {lesson.duration} min
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                                  </span>
                                </div>
                              </div>
                            );
                          })}

                          {chQuizzes.map((qz) => (
                            <div
                              key={qz.quiz_id}
                              onClick={() => {
                                if (enrolled) navigate(`/learn/${course.id}?quiz=${qz.quiz_id}`);
                              }}
                              style={{
                                padding: '13px 20px',
                                borderBottom: '1px solid var(--border-color)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                cursor: enrolled ? 'pointer' : 'default',
                                background: 'rgba(245, 158, 11, 0.08)'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <HelpCircle size={17} color="#d97706" />
                                <span style={{ fontSize: '14px', fontWeight: 600, color: '#b45309' }}>
                                  {qz.title} {qz.questions?.length ? `(${qz.questions.length} MCQ Questions)` : ''}
                                </span>
                              </div>
                              {!enrolled && <Lock size={14} color="#94a3b8" />}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div id="reviews">
              <CourseReviewsSection courseId={course.id} onSummaryChange={setReviewSummary} />
            </div>
          </div>

          {/* Sticky Purchase Card */}
          <div className="card" style={{ overflow: 'hidden', position: 'sticky', top: '90px' }}>
            <img
              src={course.thumbnail_url}
              alt={course.title}
              style={{ width: '100%', height: '210px', objectFit: 'cover' }}
            />
            <div style={{ padding: '24px' }}>
              {enrolled && currentUser?.role === 'Student' ? (
                <div
                  style={{
                    background: '#dcfce7',
                    border: '1px solid #86efac',
                    color: '#166534',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '14.5px',
                    marginBottom: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
<<<<<<< HEAD
                  <CheckCircle2 size={18} /> {tr('Đã sở hữu', 'Owned')}
=======
                  <CheckCircle2 size={18} /> Owned
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '18px' }}>
                  {course.listed_price > course.sale_price && (
                    <span style={{ textDecoration: 'line-through', color: '#64748b', fontSize: '21px', fontWeight: 700 }}>
                      {formatVND(course.listed_price)}
                    </span>
                  )}
                  <span style={{ color: '#198754', fontSize: '34px', fontWeight: 800, textDecoration: 'underline' }}>
<<<<<<< HEAD
                    {course.sale_price === 0 ? tr('MIỄN PHÍ', 'FREE') : formatVND(course.sale_price)}
=======
                    {course.sale_price === 0 ? 'FREE' : formatVND(course.sale_price)}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleBuyNow}
                className="btn btn-success btn-block btn-lg"
                style={{ marginBottom: '24px', fontSize: '16px', fontWeight: 700, borderRadius: '8px' }}
              >
                {enrolled ? (
                  <>
<<<<<<< HEAD
                    <PlayCircle size={20} /> {tr('Vào học ngay', 'Learn')}
                  </>
                ) : course.sale_price === 0 ? (
                  <>
                    <CheckCircle2 size={20} /> {tr('Đăng ký miễn phí', 'Enroll for Free')}
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} /> {tr('Mua khóa học ngay', 'Buy Course Now')}
=======
                    <PlayCircle size={20} /> Learn
                  </>
                ) : course.sale_price === 0 ? (
                  <>
                    <CheckCircle2 size={20} /> Enroll for Free
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} /> Buy Course Now
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </>
                )}
              </button>

<<<<<<< HEAD
              <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px' }}>{tr('Khóa học này bao gồm:', 'This course includes:')}</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '14px' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>{totalMinutes} {tr('phút nội dung bài giảng', 'min of Content')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>{courseChapters.length} {tr('Chương học', 'Chapters')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>{allCourseLessons.length} {tr('Bài học chi tiết', 'Lessons')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>{tr('Video bài giảng & Tài liệu tải về', 'Video Lectures & Downloadable Docs')}</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>{tr('Bài kiểm tra trắc nghiệm tương tác', 'Interactive Quizzes')}</span>
=======
              <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px' }}>This course includes:</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '14px' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>{totalMinutes} min of Content</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>{courseChapters.length} Chapters</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>{allCourseLessons.length} Lessons</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>Video Lectures &amp; Downloadable Docs</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle2 size={17} color="#198754" fill="#dcfce7" />
                  <span>Interactive Quizzes</span>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
