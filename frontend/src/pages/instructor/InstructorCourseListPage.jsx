import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Users,
  FolderOpen,
  ArrowRight,
  Video
} from 'lucide-react';
import InstructorShell from '../../components/layout/InstructorShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { coverFor, courseCover } from '../../utils/coverArt';

export function InstructorCourseListPage() {
  const { isLive, courses, chapters, currentUser, notify } = useApp();
  const { tr, localizeText } = useLanguage();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [videoFilter, setVideoFilter] = useState('All');
  const [liveCourses, setLiveCourses] = useState([]);

  const loadLiveCourses = useCallback(async () => {
    if (!isLive) return;
    try {
      const res = await api.instructor.myCourses({ page: 1, limit: 50 });
      setLiveCourses(res.items || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, notify]);

  useEffect(() => {
    void loadLiveCourses();
  }, [loadLiveCourses]);

  const displayCourses = (isLive
    ? liveCourses.map((c) => ({
        id: c.id,
        title: localizeText(c.title),
        thumbnail_url: c.thumbnailUrl || coverFor({ title: c.title, category: c.category?.name, kind: 'course', id: c.id }),
        category: c.category?.name || 'General',
        status: c.isActive ? 1 : 0,
        chaptersCount: c.chaptersCount ?? (c.chapters?.length || 0),
        chaptersWithVideoCount: c.chaptersWithVideoCount ?? 0,
        chaptersMissingVideoCount: c.chaptersMissingVideoCount ?? 0,
        lessonsCount: c.lessonsCount ?? 0,
        videosCount: c.videosCount ?? 0,
        missingVideosCount: c.missingVideosCount ?? 0,
        activeEnrollments: c.activeEnrollments ?? 0,
        reviewsCount: c.reviewsCount ?? 0
      }))
    : courses
        .filter((c) => !currentUser || currentUser.role === 'Admin' || Number(c.instructor_id) === Number(currentUser.id))
        .map((c) => {
          const chList = chapters.filter((ch) => Number(ch.course_id) === Number(c.id));
          return {
            id: c.id,
            title: localizeText(c.title),
            thumbnail_url: courseCover(c),
            category: c.category_name || 'General',
            status: c.status,
            chaptersCount: chList.length,
            chaptersWithVideoCount: 0,
            chaptersMissingVideoCount: chList.length,
            lessonsCount: 0,
            videosCount: 0,
            missingVideosCount: 0,
            activeEnrollments: 0,
            reviewsCount: 0
          };
        })
  ).filter((c) => {
    const matchCat = categoryFilter === 'All' || c.category === categoryFilter;
    const matchStatus =
      statusFilter === 'All' || (statusFilter === 'Active' && c.status === 1) || (statusFilter === 'Inactive' && c.status === 0);
    const isComplete = c.lessonsCount > 0 && c.missingVideosCount === 0 && c.chaptersMissingVideoCount === 0;
    const matchVideo =
      videoFilter === 'All' || (videoFilter === 'Complete' && isComplete) || (videoFilter === 'Missing' && !isComplete);
    const matchSearch = !search.trim() || c.title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchStatus && matchVideo && matchSearch;
  });

  const totalChaptersAll = displayCourses.reduce((sum, c) => sum + Number(c.chaptersCount || 0), 0);
  const totalChaptersWithVideo = displayCourses.reduce((sum, c) => sum + Number(c.chaptersWithVideoCount || 0), 0);
  const totalChaptersMissingVideo = Math.max(0, totalChaptersAll - totalChaptersWithVideo);
  const totalLessonsAll = displayCourses.reduce((sum, c) => sum + Number(c.lessonsCount || 0), 0);
  const totalVideosAll = displayCourses.reduce((sum, c) => sum + Number(c.videosCount || 0), 0);
  const totalMissingVideosAll = Math.max(0, totalLessonsAll - totalVideosAll);
  const totalStudentsAll = displayCourses.reduce((sum, c) => sum + Number(c.activeEnrollments || 0), 0);

  return (
    <InstructorShell>
      {/* Header — Clean Blue identity for Instructor-Led Courses */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
            <BookOpen size={13} /> {tr('KHÓA HỌC GIẢNG DẠY • CHIA THEO CHƯƠNG & BÀI GIẢNG', 'INSTRUCTOR-LED COURSES • CHAPTERS & LESSONS')}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {tr('Khóa học giảng dạy', 'My Teaching Courses')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
            {tr(
              'Các khóa học bạn trực tiếp phụ trách giảng dạy theo đúng mục tiêu học viên đăng ký. Bấm vào từng khóa để xem chương, bài giảng và thêm video.',
              'Courses you teach directly toward students’ enrolled goals. Click any course to manage chapters, lessons, and videos.'
            )}
          </p>
        </div>
      </div>

      {/* 4-Card Course Overview Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '22px' }}>
        <div className="card" style={{ padding: '16px 20px', borderTop: '3px solid var(--primary)' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--primary)', marginBottom: '4px' }}>
            {tr('Khóa học phụ trách giảng dạy', 'Assigned Teaching Courses')}
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.15 }}>{displayCourses.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {tr('Khóa học giảng viên trực tiếp phụ trách', 'Instructor-led courses')}
          </div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderTop: '3px solid #0284c7' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--badge-blue-text)', marginBottom: '4px' }}>
            {tr('Học phần (Chương) có video', 'Chapters With Video')}
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.15 }}>
            {totalChaptersWithVideo}/{totalChaptersAll}
          </div>
          <div style={{ fontSize: '12px', color: totalChaptersMissingVideo > 0 ? 'var(--badge-amber-text)' : 'var(--badge-green-text)', marginTop: '4px', fontWeight: 600 }}>
            {totalChaptersMissingVideo > 0
              ? `${totalChaptersMissingVideo} ${tr('chương chưa có video', 'chapters missing video')}`
              : tr('Tất cả chương đã có video', 'All chapters have video')}
          </div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderTop: '3px solid #16a34a' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--badge-green-text)', marginBottom: '4px' }}>
            {tr('Bài giảng đã thêm video', 'Lessons With Video')}
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.15 }}>
            {totalVideosAll}/{totalLessonsAll}
          </div>
          <div style={{ fontSize: '12px', color: totalMissingVideosAll > 0 ? 'var(--badge-amber-text)' : 'var(--badge-green-text)', marginTop: '4px', fontWeight: 600 }}>
            {totalMissingVideosAll > 0
              ? `${totalMissingVideosAll} ${tr('bài chưa thêm video', 'lessons missing video')}`
              : tr('100% bài đã có video', '100% lessons have video')}
          </div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderTop: '3px solid var(--class-accent)' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--class-accent)', marginBottom: '4px' }}>
            {tr('Học viên đang theo học', 'Active Learners')}
          </div>
          <div style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.15 }}>{totalStudentsAll}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {tr('Gồm đăng ký khóa & qua lớp lộ trình', 'Direct & via class tracks')}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card" style={{ padding: '14px 18px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 2, minWidth: '220px' }}>
          <Search size={16} color="var(--text-muted)" />
          <input
            type="text"
            className="form-control"
            placeholder={tr('Tìm khóa học theo tên...', 'Search courses by title...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select className="form-control" style={{ width: '175px' }} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="All">{tr('Tất cả danh mục', 'All Categories')}</option>
          {Array.from(new Set(displayCourses.map((c) => c.category))).map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select className="form-control" style={{ width: '160px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">{tr('Tất cả trạng thái', 'All Statuses')}</option>
          <option value="Active">{tr('Đang mở bán', 'Active')}</option>
          <option value="Inactive">{tr('Đang ẩn', 'Hidden')}</option>
        </select>

        <select className="form-control" style={{ width: '190px' }} value={videoFilter} onChange={(e) => setVideoFilter(e.target.value)}>
          <option value="All">{tr('Tất cả tiến độ video', 'All Video Status')}</option>
          <option value="Missing">{tr('Chưa đủ video', 'Missing Videos')}</option>
          <option value="Complete">{tr('Đã đủ video', 'Videos Complete')}</option>
        </select>
      </div>

      {/* Clean Course Cards — Click to open course lessons & video manager */}
      {displayCourses.length === 0 ? (
        <div className="card" style={{ padding: '44px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {tr('Chưa có khóa học nào được phân công cho bạn.', 'No assigned courses found.')}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '22px' }}>
          {displayCourses.map((course) => (
            <div key={course.id} className="course-card" style={{ borderTop: '3px solid var(--primary)' }}>
              <Link to={`/instructor/course/${course.id}`} style={{ display: 'block', position: 'relative', height: '156px' }}>
                <img
                  src={course.thumbnail_url}
                  alt={course.title}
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
                    <span className="badge-pill" style={{ background: 'var(--primary)', color: '#ffffff', fontSize: '11.5px' }}>
                      📖 {course.category}
                    </span>
                    <span
                      className="badge-pill"
                      style={{
                        background: course.status === 1 ? 'rgba(22, 163, 74, 0.88)' : 'rgba(100, 116, 139, 0.88)',
                        color: '#ffffff',
                        fontSize: '11px'
                      }}
                    >
                      {course.status === 1 ? tr('Đang mở bán', 'Active') : tr('Đang ẩn', 'Hidden')}
                    </span>
                  </div>
                  <h3 style={{ color: '#ffffff', fontSize: '17.5px', fontWeight: 800, margin: 0, lineHeight: 1.3 }}>
                    {course.title}
                  </h3>
                </div>
              </Link>

              <div className="course-card-body">
                {(() => {
                  const vPct = course.lessonsCount > 0 ? Math.round((course.videosCount / course.lessonsCount) * 100) : 0;
                  const allDone = course.lessonsCount > 0 && course.missingVideosCount === 0 && course.chaptersMissingVideoCount === 0;
                  return (
                    <>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, 1fr)',
                          gap: '8px',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          background: 'var(--bg-subtle)',
                          border: '1px solid var(--border-color)',
                          marginBottom: '12px',
                          textAlign: 'center'
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>{course.chaptersCount}</div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <FolderOpen size={11} /> {tr('Chương', 'Chapters')}
                          </div>
                        </div>
                        <div style={{ borderLeft: '1px solid var(--border-color)', borderRight: '1px solid var(--border-color)' }}>
                          <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--primary)' }}>
                            {course.videosCount}/{course.lessonsCount}
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <Video size={11} /> {tr('Có video', 'Videos')}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)' }}>{course.activeEnrollments}</div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <Users size={11} /> {tr('Học viên', 'Learners')}
                          </div>
                        </div>
                      </div>

                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', marginBottom: '5px' }}>
                          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                            {course.chaptersWithVideoCount}/{course.chaptersCount} {tr('chương đã có video', 'chapters with video')}
                          </span>
                          <span
                            className="badge-pill"
                            style={{
                              fontSize: '11px',
                              background: allDone ? 'var(--badge-green-bg)' : 'var(--badge-amber-bg)',
                              color: allDone ? 'var(--badge-green-text)' : 'var(--badge-amber-text)'
                            }}
                          >
                            {allDone
                              ? tr('✓ Đủ video', '✓ Complete')
                              : course.missingVideosCount > 0
                                ? `${tr('Thiếu', 'Missing')} ${course.missingVideosCount} ${tr('video', 'video(s)')}`
                                : tr('Chưa có bài', 'No lessons')}
                          </span>
                        </div>
                        <div style={{ height: '6px', borderRadius: '999px', background: 'var(--border-color)', overflow: 'hidden' }}>
                          <div style={{ width: `${vPct}%`, height: '100%', background: allDone ? '#16a34a' : 'var(--primary)' }} />
                        </div>
                      </div>
                    </>
                  );
                })()}

                <Link
                  to={`/instructor/course/${course.id}`}
                  className="btn btn-primary btn-block"
                  style={{ marginTop: 'auto', fontWeight: 700 }}
                >
                  {tr('Xem bài giảng & Thêm video', 'View Lessons & Add Video')} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </InstructorShell>
  );
}
