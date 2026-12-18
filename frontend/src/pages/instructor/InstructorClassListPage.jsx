import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Layers,
  BookOpen,
  Video,
  Search,
  ArrowRight
} from 'lucide-react';
import InstructorShell from '../../components/layout/InstructorShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { coverFor, classCover } from '../../utils/coverArt';

export function InstructorClassListPage() {
  const { isLive, classes, courses, currentUser, notify } = useApp();
  const { tr, localizeText } = useLanguage();
  const [liveClasses, setLiveClasses] = useState([]);
  const [liveCourses, setLiveCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [videoFilter, setVideoFilter] = useState('All');

  const loadLiveClasses = useCallback(async () => {
    if (!isLive) return;
    try {
      const [clsRes, crsRes] = await Promise.all([
        api.instructor.myClasses({ page: 1, limit: 50 }),
        api.instructor.myCourses({ page: 1, limit: 50 }).catch(() => ({ items: [] }))
      ]);
      setLiveClasses(clsRes.items || []);
      setLiveCourses(crsRes.items || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, notify]);

  useEffect(() => {
    void loadLiveClasses();
  }, [loadLiveClasses]);

  const availableCoursesCount = isLive
    ? liveCourses.length
    : courses.filter((c) => !currentUser || currentUser.role === 'Admin' || Number(c.instructor_id) === Number(currentUser.id)).length;

  const displayList = (isLive
    ? liveClasses.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description || '',
        thumbnail_url: c.thumbnailUrl || coverFor({ title: c.title, category: c.category?.name, kind: 'class', id: c.id }),
        category_name: c.category?.name || 'General',
        activeStudents: c.activeStudents || 0,
        sessionsCount: c.sessionsCount ?? (c.syllabus?.length || 0),
        recordedSessionsCount:
          c.recordedSessionsCount ?? (c.syllabus || []).filter((s) => Boolean(s.recordUrl)).length,
        includedCourses: c.courses || []
      }))
    : classes
        .filter((c) => {
          if (!currentUser || currentUser.role === 'Admin') return true;
          return Number(c.instructor_id) === Number(currentUser.id);
        })
        .map((c) => {
          const sess = c.syllabus?.lessons || [];
          return {
            id: c.id,
            title: c.title,
            description: c.description || '',
            thumbnail_url: classCover(c),
            category_name: c.category_name || 'General',
            activeStudents: c.activeStudents || 0,
            sessionsCount: sess.length,
            recordedSessionsCount: sess.filter((s) => Boolean(s.record_url)).length,
            includedCourses: courses.filter((cr) => (c.included_course_ids || []).includes(Number(cr.id)))
          };
        })
  ).filter((cls) => {
    const q = search.trim().toLowerCase();
    const matchText =
      !q || localizeText(cls.title).toLowerCase().includes(q) || (cls.category_name || '').toLowerCase().includes(q);
    const total = Number(cls.sessionsCount || 0);
    const rec = Number(cls.recordedSessionsCount || 0);
    const isComplete = total > 0 && rec >= total;
    const matchVideo =
      videoFilter === 'All' || (videoFilter === 'Complete' && isComplete) || (videoFilter === 'Missing' && !isComplete);
    return matchText && matchVideo;
  });

  const totalSessionsAll = displayList.reduce((sum, c) => sum + Number(c.sessionsCount || 0), 0);
  const totalRecordedAll = displayList.reduce((sum, c) => sum + Number(c.recordedSessionsCount || 0), 0);
  const totalClassStudentsAll = displayList.reduce((sum, c) => sum + Number(c.activeStudents || 0), 0);
  const totalCourseStudentsAll = liveCourses.reduce((sum, c) => sum + Number(c.activeEnrollments || 0), 0);
  const totalCourseLessonsAll = liveCourses.reduce((sum, c) => sum + Number(c.lessonsCount || 0), 0);

  return (
    <InstructorShell>
      {/* Header — Harmonious Blue identity for Classes / Learning Tracks */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--class-soft)', color: 'var(--class-accent)', border: '1px solid var(--class-border)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
            <Layers size={13} /> {tr('LỚP HỌC / LỘ TRÌNH ĐÀO TẠO • BÀI HỌC + KHÓA HỌC PHỤ TRÁCH', 'CLASSES / LEARNING TRACKS • LESSONS + ASSIGNED COURSES')}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {tr('Lớp của tôi', 'My Teaching Classes')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
            {tr(
              'Chọn một lớp học bên dưới để xem danh sách Bài 1, 2, 3..., thêm video bài giảng và các khóa học bạn trực tiếp giảng dạy theo đúng mục tiêu học viên đăng ký.',
              'Click any class below to view its Lesson 1, 2, 3... list, attach videos, and manage the instructor-led courses aligned with students’ learning goals.'
            )}
          </p>
        </div>
      </div>

      {/* Compact Teaching Overview Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '22px' }}>
        <div className="card" style={{ padding: '16px 20px', borderTop: '3px solid var(--class-accent)' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--class-accent)', marginBottom: '4px' }}>
            {tr('Lớp / Lộ trình phụ trách', 'Assigned Classes')}
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.15 }}>{displayList.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {totalSessionsAll} {tr('bài học trong lộ trình', 'lessons in roadmap')}
          </div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderTop: '3px solid #16a34a' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--badge-green-text)', marginBottom: '4px' }}>
            {tr('Video bài học đã đăng', 'Published Lesson Videos')}
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.15 }}>
            {totalRecordedAll}/{totalSessionsAll}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {totalSessionsAll > 0
              ? `${Math.round((totalRecordedAll / totalSessionsAll) * 100)}% ${tr('bài đã có video', 'lessons with video')}`
              : tr('Chưa có bài học', 'No lessons yet')}
          </div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderTop: '3px solid #0284c7' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--badge-blue-text)', marginBottom: '4px' }}>
            {tr('Học viên đang theo học', 'Active Learners')}
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.15 }}>{totalClassStudentsAll + totalCourseStudentsAll}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {totalClassStudentsAll} {tr('theo học lớp', 'in classes')} • {totalCourseStudentsAll} {tr('theo học khóa', 'in courses')}
          </div>
        </div>

        <Link to="/instructor/courses" className="card" style={{ padding: '16px 20px', color: 'var(--text-main)', display: 'block', borderTop: '3px solid var(--primary)' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--primary)', marginBottom: '4px' }}>
            {tr('Khóa học phụ trách giảng dạy', 'Assigned Teaching Courses')}
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.15 }}>{availableCoursesCount}</div>
          <div style={{ fontSize: '12px', color: 'var(--primary)', marginTop: '4px', fontWeight: 600 }}>
            {totalCourseLessonsAll > 0
              ? `${totalCourseLessonsAll} ${tr('bài giảng • Mở quản lý →', 'lessons • Manage →')}`
              : tr('Mở quản lý khóa học →', 'Manage courses →')}
          </div>
        </Link>
      </div>

      {/* Search & Video Status Filter Bar */}
      <div className="card" style={{ padding: '14px 18px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '240px' }}>
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            className="form-control"
            placeholder={tr('Tìm lớp học theo tên hoặc danh mục...', 'Search classes by title or category...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="form-control" style={{ width: '195px' }} value={videoFilter} onChange={(e) => setVideoFilter(e.target.value)}>
          <option value="All">{tr('Tất cả tiến độ video', 'All Video Status')}</option>
          <option value="Missing">{tr('Chưa đủ video', 'Missing Videos')}</option>
          <option value="Complete">{tr('Đã đủ video', 'Videos Complete')}</option>
        </select>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>
          {displayList.length} {tr('lớp phụ trách', 'assigned class(es)')}
        </span>
      </div>

      {/* Clean Class Cards — Click to open class lessons & video manager */}
      {displayList.length === 0 ? (
        <div className="card" style={{ padding: '44px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {tr('Không tìm thấy lớp học nào được phân công cho bạn.', 'No assigned classes found.')}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '22px' }}>
          {displayList.map((cls) => {
            const totalSess = cls.sessionsCount || 0;
            const recSess = cls.recordedSessionsCount || 0;
            const pct = totalSess > 0 ? Math.round((recSess / totalSess) * 100) : 0;

            return (
              <div key={cls.id} className="course-card" style={{ borderTop: '3px solid var(--class-accent)' }}>
                <Link to={`/instructor/class/${cls.id}`} style={{ display: 'block', position: 'relative', height: '156px' }}>
                  <img
                    src={cls.thumbnail_url}
                    alt={cls.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(15,23,42,0.14) 0%, rgba(15,23,42,0.82) 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: '12px 16px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span className="badge-pill" style={{ background: 'var(--class-solid)', color: '#ffffff', fontSize: '11.5px' }}>
                        🎓 {tr('Lớp lộ trình', 'Class Track')} • {cls.category_name}
                      </span>
                      <span className="badge-pill" style={{ background: 'rgba(15,23,42,0.78)', color: '#ffffff', fontSize: '11.5px' }}>
                        👥 {cls.activeStudents} {tr('học viên', 'students')}
                      </span>
                    </div>
                    <h3 style={{ color: '#ffffff', fontSize: '17.5px', fontWeight: 800, margin: 0, lineHeight: 1.3 }}>
                      {localizeText(cls.title)}
                    </h3>
                  </div>
                </Link>

                <div className="course-card-body">
                  {/* Compact Video Progress Bar */}
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                      marginBottom: '14px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Video size={13} color="var(--class-accent)" /> {totalSess} {tr('bài học', 'lessons')}
                      </span>
                      <span style={{ fontWeight: 700, color: pct === 100 ? 'var(--badge-green-text)' : 'var(--class-accent)' }}>
                        {recSess}/{totalSess} {tr('đã có video', 'with video')}
                      </span>
                    </div>
                    <div style={{ height: '6px', borderRadius: '999px', background: 'var(--border-color)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? '#16a34a' : 'var(--class-solid)' }} />
                    </div>
                  </div>

                  {/* Included courses compact chips */}
                  {cls.includedCourses?.length > 0 && (
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '5px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <BookOpen size={12} /> {tr('Khóa học giảng dạy trong lộ trình:', 'Instructor-led courses in track:')}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {cls.includedCourses.slice(0, 3).map((c) => (
                          <span
                            key={c.id}
                            style={{
                              fontSize: '11.5px',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: 'var(--class-soft)',
                              color: 'var(--class-accent)',
                              border: '1px solid var(--class-border)',
                              fontWeight: 600
                            }}
                          >
                            {localizeText(c.title)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Primary Action -> Opens Class Lessons & Video Detail Page */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                    <Link
                      to={`/instructor/class/${cls.id}`}
                      className="btn"
                      style={{ flex: 1, background: 'var(--class-solid)', color: '#ffffff', fontWeight: 700, border: 'none' }}
                    >
                      {tr('Xem bài học & Thêm video', 'Lessons & Videos')} <ArrowRight size={15} />
                    </Link>
                    <Link
                      to={`/instructor/class/${cls.id}/students`}
                      className="btn btn-light"
                      title={tr('Danh sách học viên', 'Class Students')}
                    >
                      <Users size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </InstructorShell>
  );
}
