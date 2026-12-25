import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
<<<<<<< HEAD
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
=======
  Plus,
  Edit3,
  Trash2,
  X,
  Bell,
  Layers,
  BookOpen
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

const EMPTY_SESSION = {
  title: '',
  objective: '',
  status: 'UPCOMING',
  recordUrl: '',
  materialUrl: '',
  assignment: ''
};

export function InstructorClassListPage() {
  const { isLive, classes, setClasses, courses, currentUser, notify } = useApp();
  const [liveClasses, setLiveClasses] = useState([]);
  const [liveCourses, setLiveCourses] = useState([]);

  const [syllabusModal, setSyllabusModal] = useState(null);
  const [sylForm, setSylForm] = useState({
    objectives: '',
    schedule: '',
    assessment: '',
    totalHours: 30,
    courseIds: [],
    sessions: []
  });

  const [announceModal, setAnnounceModal] = useState(null);
  const [announceForm, setAnnounceForm] = useState({ title: '', content: '' });
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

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

<<<<<<< HEAD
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
=======
  const availableCourses = isLive
    ? liveCourses.map((c) => ({ id: c.id, title: c.title }))
    : courses
        .filter((c) => !currentUser || currentUser.role === 'Admin' || Number(c.instructor_id) === Number(currentUser.id))
        .map((c) => ({ id: c.id, title: c.title }));

  const openSyllabusModal = async (cls) => {
    if (isLive) {
      try {
        const detail = await api.instructor.getClass(cls.id);
        setSyllabusModal(detail);
        setSylForm({
          objectives: detail.objectives || '',
          schedule: detail.schedule || '',
          assessment: detail.assessment || '',
          totalHours: detail.totalHours || 30,
          courseIds: (detail.courses || []).map((c) => Number(c.id)),
          sessions: (detail.syllabus || []).map((s) => ({
            title: s.title || `Session ${s.sessionNo}`,
            objective: s.objective || '',
            status: s.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
            recordUrl: s.recordUrl || '',
            materialUrl: s.materialUrl || '',
            assignment: s.assignment || ''
          }))
        });
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    setSyllabusModal(cls);
    setSylForm({
      objectives: cls.syllabus?.objectives || '',
      schedule: cls.schedule || `${(cls.syllabus?.days_of_week || ['Mon', 'Wed']).join(', ')} ${cls.syllabus?.start_time || '19:30'}`,
      assessment: cls.assessment || '10% Attendance, 30% Labs, 60% Final',
      totalHours: cls.total_hours || 40,
      courseIds: (cls.included_course_ids || []).map(Number),
      sessions: (cls.syllabus?.lessons || []).map((l, idx) => ({
        title: l.title || `Session ${idx + 1}`,
        objective: l.objectives || '',
        status: l.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
        recordUrl: l.record_url || '',
        materialUrl: l.material_url || '',
        assignment: l.assignment || ''
      }))
    });
  };

  const toggleCourseSelection = (cid) => {
    setSylForm((prev) => ({
      ...prev,
      courseIds: prev.courseIds.includes(cid)
        ? prev.courseIds.filter((id) => id !== cid)
        : [...prev.courseIds, cid]
    }));
  };

  const updateSessionRow = (idx, field, val) => {
    setSylForm((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s, i) => (i === idx ? { ...s, [field]: val } : s))
    }));
  };

  const addSessionRow = () => {
    setSylForm((prev) => ({
      ...prev,
      sessions: [...prev.sessions, { ...EMPTY_SESSION, title: `Session ${prev.sessions.length + 1}` }]
    }));
  };

  const removeSessionRow = (idx) => {
    setSylForm((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((_, i) => i !== idx)
    }));
  };

  const handleSaveSyllabus = async (e) => {
    e.preventDefault();
    const cleanedSessions = sylForm.sessions
      .filter((s) => s.objective.trim() || s.title.trim())
      .map((s, idx) => ({
        title: s.title.trim() || `Session ${idx + 1}`,
        objective: s.objective.trim() || s.title.trim(),
        status: s.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
        recordUrl: s.recordUrl.trim() || undefined,
        materialUrl: s.materialUrl.trim() || undefined,
        assignment: s.assignment.trim() || undefined
      }));

    if (isLive) {
      try {
        await api.instructor.updateSyllabus(syllabusModal.id, {
          objectives: sylForm.objectives,
          schedule: sylForm.schedule,
          assessment: sylForm.assessment,
          totalHours: Number(sylForm.totalHours),
          sessions: cleanedSessions
        });
        await api.instructor.setClassCourses(syllabusModal.id, sylForm.courseIds);
        await loadLiveClasses();
        setSyllabusModal(null);
        notify('Class syllabus, sessions & included courses updated!', 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    setClasses((prev) =>
      prev.map((c) =>
        Number(c.id) === Number(syllabusModal.id)
          ? {
              ...c,
              schedule: sylForm.schedule,
              assessment: sylForm.assessment,
              total_hours: Number(sylForm.totalHours),
              included_course_ids: sylForm.courseIds,
              syllabus: {
                ...(c.syllabus || {}),
                objectives: sylForm.objectives,
                total_hours: Number(sylForm.totalHours),
                lessons: cleanedSessions.map((s, idx) => ({
                  lesson_id: c.syllabus?.lessons?.[idx]?.lesson_id || Date.now() + idx,
                  sessionNo: idx + 1,
                  title: s.title,
                  objectives: s.objective,
                  status: s.status,
                  record_url: s.recordUrl || '',
                  material_url: s.materialUrl || '',
                  assignment: s.assignment || ''
                }))
              }
            }
          : c
      )
    );
    setSyllabusModal(null);
    notify('Class syllabus, sessions & included courses updated!', 'success');
  };

  const openAnnounceModal = async (cls) => {
    setAnnounceForm({ title: '', content: '' });
    if (isLive) {
      try {
        const detail = await api.instructor.getClass(cls.id);
        setAnnounceModal(detail);
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setAnnounceModal(cls);
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!announceForm.title.trim() || !announceForm.content.trim()) return;
    if (isLive) {
      try {
        await api.instructor.createAnnouncement(announceModal.id, {
          title: announceForm.title.trim(),
          content: announceForm.content.trim()
        });
        const refreshed = await api.instructor.getClass(announceModal.id);
        setAnnounceModal(refreshed);
        setAnnounceForm({ title: '', content: '' });
        notify('Announcement posted to class!', 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    const newItem = {
      id: Date.now(),
      title: announceForm.title.trim(),
      content: announceForm.content.trim(),
      author_name: currentUser?.fullName || 'Instructor',
      created_at: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setClasses((prev) =>
      prev.map((c) =>
        Number(c.id) === Number(announceModal.id)
          ? { ...c, announcements: [newItem, ...(c.announcements || [])] }
          : c
      )
    );
    setAnnounceModal((prev) => (prev ? { ...prev, announcements: [newItem, ...(prev.announcements || [])] } : prev));
    setAnnounceForm({ title: '', content: '' });
    notify('Announcement posted to class!', 'success');
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    if (isLive) {
      try {
        await api.instructor.deleteAnnouncement(announceModal.id, announcementId);
        const refreshed = await api.instructor.getClass(announceModal.id);
        setAnnounceModal(refreshed);
        notify('Announcement deleted.', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setClasses((prev) =>
      prev.map((c) =>
        Number(c.id) === Number(announceModal.id)
          ? { ...c, announcements: (c.announcements || []).filter((a) => a.id !== announcementId) }
          : c
      )
    );
    setAnnounceModal((prev) =>
      prev ? { ...prev, announcements: (prev.announcements || []).filter((a) => a.id !== announcementId) } : prev
    );
    notify('Announcement deleted.', 'info');
  };

  const displayList = isLive
    ? liveClasses.map((c) => ({
        class_id: c.id,
        id: c.id,
        class_name: c.title,
        full_title: c.title,
        category_name: c.category?.name || 'General',
        start_date: String(c.startDate).slice(0, 10),
        end_date: String(c.endDate).slice(0, 10),
        schedule: c.schedule || '',
        activeStudents: c.activeStudents,
        sessionsCount: c.sessionsCount,
        coursesCount: c.coursesCount,
        isActive: c.isActive
      }))
    : classes.filter((c) => {
        if (!currentUser || currentUser.role === 'Admin') return true;
        return Number(c.instructor_id) === Number(currentUser.id);
      });

  return (
    <DashboardLayout mode="instructor">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff' }}>Assigned Class List</h1>
        <Link to="/flashcards" className="btn btn-outline-primary btn-sm">
          <Layers size={15} /> Manage Class Flashcards
        </Link>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>CLASS TITLE</th>
              <th>CATEGORY</th>
              <th>DATES &amp; SCHEDULE</th>
              <th>CONTENT</th>
              <th>STUDENTS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {displayList.map((cls) => (
              <tr key={cls.id}>
                <td>{cls.id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{cls.title}</td>
                <td>{cls.category_name}</td>
                <td style={{ fontSize: '12.5px' }}>
                  {cls.start_date} → {cls.end_date}
                  <br />
                  <span style={{ color: 'var(--text-muted)' }}>{cls.schedule}</span>
                </td>
                <td style={{ fontSize: '12.5px' }}>
                  <div>{cls.sessionsCount ?? cls.syllabus?.lessons?.length ?? 0} sessions</div>
                  <div style={{ color: 'var(--text-muted)' }}>
                    {cls.coursesCount ?? cls.included_course_ids?.length ?? 0} included courses
                  </div>
                </td>
                <td>
                  <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>
                    {cls.activeStudents ?? cls.enrolled_students?.length ?? 0}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap' }}>
                    <Link to={`/instructor/class/${cls.id}/students`} className="btn btn-outline-primary btn-sm">
                      <Users size={14} /> Students
                    </Link>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => void openSyllabusModal(cls)}>
                      <Edit3 size={14} /> Sessions &amp; Syllabus
                    </button>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => void openAnnounceModal(cls)}>
                      <Bell size={14} /> Announce
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Manage Syllabus, Sessions & Included Courses Modal */}
      {syllabusModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '780px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Manage Syllabus, Sessions &amp; Included Courses</h3>
              <button type="button" onClick={() => setSyllabusModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSyllabus}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Learning Objectives</label>
                  <textarea rows={2} className="form-control" value={sylForm.objectives} onChange={(e) => setSylForm({ ...sylForm, objectives: e.target.value })} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Weekly Schedule</label>
                    <input type="text" className="form-control" value={sylForm.schedule} onChange={(e) => setSylForm({ ...sylForm, schedule: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assessment Policy</label>
                    <input type="text" className="form-control" value={sylForm.assessment} onChange={(e) => setSylForm({ ...sylForm, assessment: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Total Hours</label>
                    <input type="number" className="form-control" value={sylForm.totalHours} onChange={(e) => setSylForm({ ...sylForm, totalHours: e.target.value })} />
                  </div>
                </div>

                {/* Included Courses Multi-Select */}
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <BookOpen size={14} color="#0066ff" /> Included Courses (Auto-unlocked for enrolled students)
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    {availableCourses.length === 0 ? (
                      <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>No assignable courses found.</span>
                    ) : (
                      availableCourses.map((c) => {
                        const checked = sylForm.courseIds.includes(Number(c.id));
                        return (
                          <label
                            key={c.id}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: `1px solid ${checked ? '#0066ff' : 'var(--border-color)'}`,
                              background: checked ? 'rgba(0,102,255,0.08)' : 'transparent',
                              fontSize: '12.5px',
                              cursor: 'pointer'
                            }}
                          >
                            <input type="checkbox" checked={checked} onChange={() => toggleCourseSelection(Number(c.id))} />
                            {c.title}
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Sessions Editor */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700 }}>Class Sessions ({sylForm.sessions.length})</h4>
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={addSessionRow}>
                    <Plus size={14} /> Add Session
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {sylForm.sessions.map((s, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '14px',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        background: 'rgba(148,163,184,0.05)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#0066ff' }}>Session #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeSessionRow(idx)}
                          style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                        >
                          Remove
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '8px', marginBottom: '8px' }}>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Session Title"
                          value={s.title}
                          onChange={(e) => updateSessionRow(idx, 'title', e.target.value)}
                          required
                        />
                        <select
                          className="form-control"
                          value={s.status}
                          onChange={(e) => updateSessionRow(idx, 'status', e.target.value)}
                        >
                          <option value="UPCOMING">UPCOMING</option>
                          <option value="COMPLETED">COMPLETED</option>
                        </select>
                      </div>

                      <input
                        type="text"
                        className="form-control"
                        style={{ marginBottom: '8px' }}
                        placeholder="Session Objective / Topics Covered"
                        value={s.objective}
                        onChange={(e) => updateSessionRow(idx, 'objective', e.target.value)}
                        required
                      />

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                        <input
                          type="url"
                          className="form-control"
                          placeholder="Recording Video URL (.mp4)"
                          value={s.recordUrl}
                          onChange={(e) => updateSessionRow(idx, 'recordUrl', e.target.value)}
                        />
                        <input
                          type="url"
                          className="form-control"
                          placeholder="Slides / PDF URL"
                          value={s.materialUrl}
                          onChange={(e) => updateSessionRow(idx, 'materialUrl', e.target.value)}
                        />
                      </div>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Lab / Assignment Prompt (Optional)"
                        value={s.assignment}
                        onChange={(e) => updateSessionRow(idx, 'assignment', e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setSyllabusModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Class Content</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Class Announcements Modal */}
      {announceModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '620px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Class Announcements</h3>
              <button type="button" onClick={() => setAnnounceModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'rgba(0,102,255,0.06)',
                  border: '1px solid rgba(0,102,255,0.2)',
                  fontSize: '12.5px',
                  marginBottom: '14px'
                }}
              >
                Use announcements to share external meeting links (Google Meet / Zoom / Teams), schedule updates, and assignment deadlines with students.
              </div>
              <form onSubmit={handlePostAnnouncement} style={{ marginBottom: '20px' }}>
                <div className="form-group">
                  <label className="form-label">Announcement Title</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Lab 2 Deadline Extended to Friday"
                    value={announceForm.title}
                    onChange={(e) => setAnnounceForm({ ...announceForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    placeholder="Write instructions or reminders for students..."
                    value={announceForm.content}
                    onChange={(e) => setAnnounceForm({ ...announceForm, content: e.target.value })}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={14} /> Post Announcement
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(announceModal.announcements || []).map((a) => (
                  <div
                    key={a.id}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '10px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14px' }}>{a.title}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{a.content}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      style={{ alignSelf: 'flex-start', padding: '5px 8px' }}
                      onClick={() => void handleDeleteAnnouncement(a.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  );
}
