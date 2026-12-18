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
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptCourse, adaptClass } from '../../services/adapters';

export function PublicClassDetailsPage() {
  const { id } = useParams();
  const { isLive, classes, courses, currentUser, isEnrolled } = useApp();
  const { tr, localizeClass } = useLanguage();
  const [liveCls, setLiveCls] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    if (isLive && id) {
      api.public
        .getClass(Number(id))
        .then((res) => {
          if (active) setLiveCls(adaptClass(res));
        })
        .catch(() => setLiveCls(null));
    }
    return () => {
      active = false;
    };
  }, [isLive, id]);

  const localizedLiveCls = liveCls ? localizeClass(liveCls) : null;
  const cls = (isLive && localizedLiveCls) || classes.find((c) => Number(c.id) === Number(id)) || classes[0];

  if (!cls) {
    return (
      <PublicLayout>
        <div className="container-main">
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {tr('Đang tải chi tiết lớp học...', 'Loading class details...')}
          </div>
        </div>
      </PublicLayout>
    );
  }

  const enrolled = isEnrolled('class', cls.id);
  const syl = cls.syllabus || {};

  const handleEnroll = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (enrolled) {
      navigate(`/my-class-details/${cls.id}`);
      return;
    }
    navigate(`/enrollment?type=class&id=${cls.id}`);
  };

  return (
    <PublicLayout>
      <div className="container-main">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '32px', alignItems: 'start' }}>
          <div>
            <div className="card" style={{ padding: '28px', marginBottom: '24px' }}>
              <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', marginBottom: '10px' }}>
                {cls.category_name}
              </span>
              <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '10px' }}>
                {cls.title}
              </h1>
              <p style={{ fontSize: '15px', marginBottom: '18px' }}>{cls.description}</p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '14px',
                  background: 'rgba(148, 163, 184, 0.08)',
                  padding: '16px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  fontSize: '13.5px'
                }}
              >
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>{tr('Giảng viên', 'Instructor')}</div>
                  <div style={{ fontWeight: 700 }}>{cls.instructor_name}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>{tr('Thời lượng & Thời gian', 'Duration & Dates')}</div>
                  <div style={{ fontWeight: 700 }}>
                    {cls.total_hours} {tr('giờ', 'hrs')} ({cls.start_date} {tr('đến', 'to')} {cls.end_date})
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>{tr('Lịch học hàng tuần', 'Weekly Schedule')}</div>
                  <div style={{ fontWeight: 700, color: '#0066ff' }}>
                    {cls.schedule || `${syl.days_of_week?.join(', ')} (${syl.start_time} - ${syl.end_time})`}
                  </div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0066ff', marginBottom: '12px' }}>
                {tr('Giáo trình & Đánh giá lớp học', 'Class Syllabus & Assessment')}
              </h2>
              <p style={{ fontSize: '14.5px', marginBottom: '12px' }}>
                <strong>{tr('Mục tiêu học tập', 'Learning Objectives')}:</strong> {syl.objectives || cls.objectives}
              </p>
              {cls.assessment && (
                <p style={{ fontSize: '14.5px', marginBottom: '18px', color: 'var(--text-muted)' }}>
                  <strong>{tr('Tiêu chí đánh giá', 'Assessment')}:</strong> {cls.assessment}
                </p>
              )}

              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '12px' }}>
                {tr('Lộ trình chi tiết từng buổi học', 'Session-by-Session Curriculum Roadmap')}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(syl.lessons || []).map((item, idx) => (
                  <div
                    key={item.lesson_id || idx}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '14.5px' }}>{item.title}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '3px' }}>{item.objectives}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card" style={{ overflow: 'hidden', position: 'sticky', top: '90px' }}>
            <img src={cls.thumbnail_url} alt={cls.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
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
                  <CheckCircle2 size={18} /> {tr('Đã sở hữu', 'Owned')}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '18px' }}>
                  {cls.listed_price > cls.sale_price && (
                    <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '18px' }}>
                      {formatVND(cls.listed_price)}
                    </span>
                  )}
                  <span style={{ color: '#198754', fontSize: '30px', fontWeight: 800 }}>
                    {cls.sale_price === 0 ? tr('MIỄN PHÍ', 'FREE') : formatVND(cls.sale_price)}
                  </span>
                </div>
              )}

              <button type="button" onClick={handleEnroll} className="btn btn-success btn-block btn-lg" style={{ marginBottom: '20px' }}>
                {enrolled ? tr('Vào học ngay', 'Learn') : tr('🛒 Đăng ký lớp ngay', '🛒 Enroll Class Now')}
              </button>

              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px' }}>
                <li>✓ {tr('Học viên đang học', 'Active Students')}: {cls.number_of_students}</li>
                <li>✓ {tr('Tổng thời lượng', 'Total Hours')}: {cls.total_hours} {tr('giờ hướng dẫn theo lịch', 'hours scheduled instruction')}</li>
                <li>✓ {tr('Thông báo lịch học trực tuyến từ giảng viên + Bản ghi & Slide', 'Instructor Announcements (External Meet/Zoom Links) + HD Recordings & Slides')}</li>
                <li>
                  ✓ {tr('Khóa học đi kèm', 'Included Courses')}:{' '}
                  <strong>
                    {(cls.courses?.length || cls.included_course_ids?.length || 0)} {tr('khóa tự học được mở khóa miễn phí', 'self-paced course(s) unlocked free')}
                  </strong>
                </li>
                <li>✓ {tr('Flashcard lớp học, nộp bài thực hành & chứng nhận hoàn thành', 'Class Flashcards, Lab Submissions & Certificate')}</li>
              </ul>

              {(cls.courses?.length > 0 || (cls.included_course_ids?.length || 0) > 0) && (
                <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0066ff', marginBottom: '8px' }}>
                    {tr('Các khóa học được mở khóa cùng lớp này:', 'Courses Unlocked With This Class:')}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px' }}>
                    {(isLive && cls.courses?.length > 0
                      ? cls.courses.map((c) => ({ id: c.id, name: c.title }))
                      : (cls.included_course_ids || [])
                          .map((cid) => courses.find((c) => Number(c.id) === Number(cid)))
                          .filter(Boolean)
                          .map((c) => ({ id: c.id, name: c.title }))
                    ).map((c) => (
                      <Link key={c.id} to={`/public-course-details/${c.id}`} style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                        • {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
