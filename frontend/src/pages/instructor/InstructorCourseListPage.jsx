<<<<<<< HEAD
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
=======
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  Search,
  ChevronDown,
  ChevronUp,
  User,
  Tag,
  Users,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Ban,
  Wrench,
  UserPlus,
  Upload,
  ArrowLeft,
  X,
  FileSpreadsheet,
  Download
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

export function InstructorCourseListPage() {
  const { isLive, courses, chapters, setChapters, users, currentUser, notify, addAuditLog } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedIds, setExpandedIds] = useState([]);
  const didInitExpandRef = useRef(false);

  // Live backend state
  const [liveCourses, setLiveCourses] = useState([]);
  const [liveChaptersMap, setLiveChaptersMap] = useState({});
  const [liveCourseStudents, setLiveCourseStudents] = useState([]);

  const [chapterModal, setChapterModal] = useState(null);
  const [chapterName, setChapterName] = useState('');
  const [chapterDesc, setChapterDesc] = useState('');
  const [chapterStatus, setChapterStatus] = useState('PUBLISHED');
  const [courseStudentsModal, setCourseStudentsModal] = useState(null);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  const loadLiveCourses = useCallback(async () => {
    if (!isLive) return;
    try {
      const res = await api.instructor.myCourses({ page: 1, limit: 50 });
<<<<<<< HEAD
      setLiveCourses(res.items || []);
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, notify]);
=======
      const list = (res.items || []).map((c) => ({
        id: c.id,
        label: `Course ${c.id}: ${c.title}`,
        instructor: currentUser?.fullName || 'Instructor',
        category: c.category?.name || 'General',
        status: c.isActive ? 1 : 0,
        chaptersCount: c.chaptersCount,
        activeEnrollments: c.activeEnrollments
      }));
      setLiveCourses(list);
      if (list.length > 0 && !didInitExpandRef.current) {
        didInitExpandRef.current = true;
        setExpandedIds([list[0].id]);
        const chRes = await api.instructor.listChapters(list[0].id);
        setLiveChaptersMap((prev) => ({ ...prev, [list[0].id]: chRes.chapters || [] }));
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, currentUser, notify]);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  useEffect(() => {
    void loadLiveCourses();
  }, [loadLiveCourses]);

<<<<<<< HEAD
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
=======
  const loadCourseChapters = async (courseId) => {
    if (!isLive) return;
    try {
      const chRes = await api.instructor.listChapters(courseId);
      setLiveChaptersMap((prev) => ({ ...prev, [courseId]: chRes.chapters || [] }));
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleExpand = async (id) => {
    const willOpen = !expandedIds.includes(id);
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    if (willOpen && isLive) {
      await loadCourseChapters(id);
    }
  };

  const openCourseStudents = async (course) => {
    setCourseStudentsModal(course);
    if (isLive) {
      try {
        const res = await api.instructor.courseStudents(course.id, { page: 1, limit: 50 });
        setLiveCourseStudents(res.items || []);
      } catch (err) {
        notify(err.message, 'error');
      }
    }
  };

  const openAddChapter = (courseId) => {
    setChapterModal({ mode: 'add', courseId });
    setChapterName('');
    setChapterDesc('');
    setChapterStatus('PUBLISHED');
  };

  const openEditChapter = (ch) => {
    setChapterModal({ mode: 'edit', courseId: ch.courseId || ch.course_id, chapter: ch });
    setChapterName(ch.title || ch.chapter_name);
    setChapterDesc(ch.description || '');
    setChapterStatus(ch.status || 'PUBLISHED');
  };

  const handleSaveChapter = async (e) => {
    e.preventDefault();
    if (!chapterName.trim()) return;

    if (isLive) {
      try {
        const payload = { title: chapterName.trim(), description: chapterDesc.trim() || undefined, status: chapterStatus };
        if (chapterModal.mode === 'add') {
          await api.instructor.createChapter(chapterModal.courseId, payload);
          notify('Chapter created successfully!', 'success');
        } else {
          await api.instructor.updateChapter(chapterModal.chapter.id, payload);
          notify('Chapter updated successfully!', 'success');
        }
        await loadCourseChapters(chapterModal.courseId);
        setChapterModal(null);
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    if (chapterModal.mode === 'add') {
      const courseChapters = chapters.filter((c) => c.course_id === chapterModal.courseId);
      const newCh = {
        chapter_id: Math.max(500, ...chapters.map((c) => c.chapter_id)) + 1,
        course_id: chapterModal.courseId,
        chapter_name: chapterName.trim(),
        description: chapterDesc.trim(),
        order_index: courseChapters.length + 1,
        status: 1,
        created_at: new Date().toISOString().slice(0, 10)
      };
      setChapters((prev) => [...prev, newCh]);
      addAuditLog('CONTENT_UPDATE', 'INFO', `Created chapter "${newCh.chapter_name}"`);
      notify('New chapter added successfully!', 'success');
    } else {
      setChapters((prev) =>
        prev.map((c) =>
          c.chapter_id === chapterModal.chapter.chapter_id
            ? { ...c, chapter_name: chapterName.trim(), description: chapterDesc.trim() }
            : c
        )
      );
      notify('Chapter updated successfully!', 'success');
    }
    setChapterModal(null);
  };

  const handleDeleteChapter = async (courseId, chapterId) => {
    if (isLive) {
      try {
        await api.instructor.deleteChapter(chapterId);
        await loadCourseChapters(courseId);
        notify('Chapter deleted.', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setChapters((prev) => prev.filter((c) => c.chapter_id !== chapterId));
    notify('Chapter removed.', 'info');
  };

  const demoCourses = courses
    .filter((c) => {
      if (!currentUser || currentUser.role === 'Admin') return true;
      return Number(c.instructor_id) === Number(currentUser.id);
    })
    .map((c) => {
      const inst = users.find((u) => Number(u.id) === Number(c.instructor_id));
      return {
        id: c.id,
        label: `Course ${c.id}: ${c.title}`,
        instructor: inst?.fullName || c.instructor_name || 'Instructor',
        category: c.category_name || 'General',
        status: c.status
      };
    });

  const sourceCourses = isLive ? liveCourses : demoCourses;

  useEffect(() => {
    if (!isLive && demoCourses.length > 0 && !didInitExpandRef.current) {
      didInitExpandRef.current = true;
      setExpandedIds([demoCourses[0].id]);
    }
  }, [isLive, demoCourses]);
  const filteredCourses = sourceCourses.filter((c) => {
    const matchCat = categoryFilter === 'All' || c.category === categoryFilter;
    const matchStatus =
      statusFilter === 'All' || (statusFilter === 'Active' && c.status === 1) || (statusFilter === 'Inactive' && c.status === 0);
    const matchSearch = c.label.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchStatus && matchSearch;
  });

  return (
    <DashboardLayout mode="instructor">
      <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <BookOpen size={28} /> Course List
      </h1>

      <div className="card" style={{ padding: '18px 22px', marginBottom: '22px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <select className="form-control" style={{ width: '190px' }} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {Array.from(new Set(sourceCourses.map((c) => c.category))).map((cat) => (
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

<<<<<<< HEAD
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
=======
        <select className="form-control" style={{ width: '165px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <div style={{ display: 'flex', gap: '6px', flex: 1, maxWidth: '420px' }}>
          <input type="text" className="form-control" placeholder="Search course..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="button" style={{ background: '#6c757d', color: '#fff', border: 'none', borderRadius: '6px', padding: '0 14px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <Search size={16} />
          </button>
        </div>

        <button
          type="button"
          className="btn btn-light btn-sm"
          style={{ marginLeft: 'auto' }}
          onClick={() => {
            if (expandedIds.length > 0) {
              setExpandedIds([]);
            } else {
              setExpandedIds(filteredCourses.map((c) => c.id));
            }
          }}
        >
          {expandedIds.length > 0 ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {filteredCourses.length === 0 ? (
          <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No assigned courses found.
          </div>
        ) : (
          filteredCourses.map((course) => {
            const isExpanded = expandedIds.includes(course.id);
            const displayChapters = isLive
              ? (liveChaptersMap[course.id] || []).map((ch) => ({
                  ...ch,
                  chapter_id: ch.id,
                  chapter_name: `${ch.position}. ${ch.title}`
                }))
              : chapters
                  .filter((ch) => Number(ch.course_id) === Number(course.id))
                  .sort((a, b) => a.order_index - b.order_index);

            return (
              <div key={course.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <div
                  onClick={() => toggleExpand(course.id)}
                  style={{
                    padding: '16px 22px',
                    background: isExpanded ? 'rgba(148, 163, 184, 0.12)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className={`badge-pill ${course.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                      {course.status === 1 ? 'Active' : 'Hidden'}
                    </span>
                    <span style={{ fontSize: '15.5px', fontWeight: 500 }}>{course.label}</span>
                  </div>
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>

                {isExpanded && (
                  <div style={{ padding: '18px 24px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><User size={13} /> {course.instructor}</span>
                        <span>|</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Tag size={13} /> {course.category}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => openCourseStudents(course)}
                          style={{ background: 'transparent', color: '#198754', border: '1px solid #198754', borderRadius: '5px', padding: '6px 12px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Users size={14} /> Student List
                        </button>
                        <button
                          type="button"
                          onClick={() => openAddChapter(course.id)}
                          style={{ background: '#0d6efd', color: '#fff', border: 'none', borderRadius: '5px', padding: '6px 12px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Plus size={14} /> Add Chapter
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {displayChapters.map((ch) => (
                        <div
                          key={ch.chapter_id}
                          style={{
                            padding: '14px 18px',
                            borderRadius: '7px',
                            border: '1px solid var(--border-color)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Link to={`/instructor/chapter/${ch.chapter_id}`} style={{ color: '#0d6efd', fontWeight: 700, fontSize: '14px' }}>
                              {ch.chapter_name}
                            </Link>
                            {ch.status === 'DRAFT' && (
                              <span className="badge-pill" style={{ background: '#fef3c7', color: '#b45309' }}>DRAFT</span>
                            )}
                          </div>

                          <div className="action-btn-group">
                            <button type="button" className="action-icon-btn edit" onClick={() => openEditChapter(ch)} title="Edit Chapter">
                              <Edit3 size={14} />
                            </button>
                            <button type="button" className="action-icon-btn delete" onClick={() => handleDeleteChapter(course.id, ch.chapter_id)} title="Delete Chapter">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {chapterModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{chapterModal.mode === 'add' ? 'Add New Chapter' : 'Update Chapter Details'}</h3>
              <button type="button" onClick={() => setChapterModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveChapter}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Chapter Title</label>
                  <input type="text" className="form-control" value={chapterName} onChange={(e) => setChapterName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Chapter Description</label>
                  <textarea rows={3} className="form-control" value={chapterDesc} onChange={(e) => setChapterDesc(e.target.value)} />
                </div>
                {isLive && (
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={chapterStatus} onChange={(e) => setChapterStatus(e.target.value)}>
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setChapterModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Chapter</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {courseStudentsModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Enrolled Students — {courseStudentsModal.label}</h3>
              <button type="button" onClick={() => setCourseStudentsModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>STUDENT NAME</th>
                    <th>EMAIL</th>
                    <th>PROGRESS</th>
                    <th>SOURCE</th>
                  </tr>
                </thead>
                <tbody>
                  {(isLive ? liveCourseStudents : users.filter((u) => u.role === 'Student').slice(0, 5)).map((stu, i) => (
                    <tr key={stu.id}>
                      <td>{i + 1}</td>
                      <td style={{ fontWeight: 700 }}>{stu.fullName}</td>
                      <td>{stu.email}</td>
                      <td>{stu.percent !== undefined ? `${stu.percent}%` : `${60 + i * 8}%`}</td>
                      <td><span className="badge-pill badge-active">{stu.source || 'DIRECT'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-primary" onClick={() => setCourseStudentsModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// Chapter Details: Lessons, Document File Upload, Quizzes, Questions & Excel Import
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
