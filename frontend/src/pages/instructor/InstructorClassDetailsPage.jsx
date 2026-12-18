import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Layers,
  Video,
  Plus,
  Edit3,
  Trash2,
  Users,
  Bell,
  BookOpen,
  X,
  CheckCircle2,
  ExternalLink,
  FileText,
  PlayCircle
} from 'lucide-react';
import InstructorShell from '../../components/layout/InstructorShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { coverFor, classCover } from '../../utils/coverArt';
import { getVideoEmbedInfo, normalizeExternalUrl } from '../../utils/videoEmbed';

const DEFAULT_CLASS_THUMB =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80';

export function InstructorClassDetailsPage() {
  const { classId } = useParams();
  const { isLive, classes, setClasses, courses, currentUser, notify } = useApp();
  const { tr, localizeText } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [classDetail, setClassDetail] = useState(null);
  const [liveCourses, setLiveCourses] = useState([]);
  const [previewIdx, setPreviewIdx] = useState(null);
  const [videoFilter, setVideoFilter] = useState('all'); // 'all' | 'has_video' | 'missing_video'

  // Add / Edit Lesson & Video Modal
  const [lessonModal, setLessonModal] = useState(null); // { mode: 'add' | 'edit', index?: number }
  const [lessonForm, setLessonForm] = useState({
    title: '',
    objective: '',
    status: 'COMPLETED',
    recordUrl: '',
    materialUrl: '',
    assignment: ''
  });
  const [savingLesson, setSavingLesson] = useState(false);

  // Edit Class Settings / Bundled Courses Modal
  const [settingsModal, setSettingsModal] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    objectives: '',
    assessment: '',
    totalHours: 30,
    courseIds: []
  });

  // Announcements Modal
  const [announceModal, setAnnounceModal] = useState(null);
  const [announceForm, setAnnounceForm] = useState({ title: '', content: '' });

  const loadClassData = useCallback(async () => {
    if (!classId) return;
    if (!isLive) {
      const found = classes.find((c) => Number(c.id) === Number(classId));
      if (found) {
        setClassDetail({
          id: found.id,
          title: found.title,
          description: found.description || '',
          thumbnailUrl: classCover(found),
          categoryName: found.category_name || 'General',
          objectives: found.syllabus?.objectives || '',
          assessment: found.assessment || '',
          totalHours: found.total_hours || 30,
          activeStudents: found.activeStudents || 0,
          includedCourses: courses.filter((c) => (found.included_course_ids || []).includes(Number(c.id))),
          sessions: (found.syllabus?.lessons || []).map((s, idx) => ({
            id: s.lesson_id || idx + 1,
            sessionNo: idx + 1,
            title: s.title || `${tr('Bài', 'Lesson')} ${idx + 1}`,
            objective: s.objectives || s.objective || '',
            status: s.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
            recordUrl: s.record_url || '',
            materialUrl: s.material_url || '',
            assignment: s.assignment || ''
          })),
          announcements: found.announcements || []
        });
      } else {
        setClassDetail(null);
      }
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [detail, crsRes] = await Promise.all([
        api.instructor.getClass(Number(classId)),
        api.instructor.myCourses({ page: 1, limit: 50 }).catch(() => ({ items: [] }))
      ]);
      setLiveCourses(crsRes.items || []);
      setClassDetail({
        id: detail.id,
        title: detail.title,
        description: detail.description || '',
        thumbnailUrl: detail.thumbnailUrl || coverFor({ title: detail.title, category: detail.category?.name, kind: 'class', id: detail.id }),
        categoryName: detail.category?.name || 'General',
        objectives: detail.objectives || '',
        assessment: detail.assessment || '',
        totalHours: detail.totalHours || 30,
        activeStudents: detail.activeStudents || 0,
        includedCourses: detail.courses || [],
        sessions: (detail.syllabus || []).map((s, idx) => ({
          id: s.id || idx + 1,
          sessionNo: s.sessionNo ?? idx + 1,
          title: s.title || `${tr('Bài', 'Lesson')} ${s.sessionNo ?? idx + 1}`,
          objective: s.objective || '',
          status: s.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
          recordUrl: s.recordUrl || '',
          materialUrl: s.materialUrl || '',
          assignment: s.assignment || ''
        }))
      });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [classId, isLive, classes, courses, notify, tr]);

  useEffect(() => {
    void loadClassData();
  }, [loadClassData]);

  const availableCourses = isLive
    ? liveCourses.map((c) => ({ id: c.id, title: localizeText(c.title) }))
    : courses
        .filter((c) => !currentUser || currentUser.role === 'Admin' || Number(c.instructor_id) === Number(currentUser.id))
        .map((c) => ({ id: c.id, title: c.title }));

  // Persist sessions helper
  const persistSessions = async (nextSessions, successMsg) => {
    if (isLive) {
      await api.instructor.updateSyllabus(Number(classId), {
        sessions: nextSessions.map((s) => ({
          title: s.title,
          objective: s.objective,
          status: s.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
          recordUrl: s.recordUrl || undefined,
          materialUrl: s.materialUrl || undefined,
          assignment: s.assignment || undefined
        }))
      });
      notify(successMsg, 'success');
      await loadClassData();
      return;
    }

    setClasses((prev) =>
      prev.map((c) =>
        Number(c.id) === Number(classId)
          ? {
              ...c,
              syllabus: {
                ...(c.syllabus || {}),
                lessons: nextSessions.map((s, idx) => ({
                  lesson_id: s.id || Date.now() + idx,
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
    notify(successMsg, 'success');
  };

  // === Add / Edit / Delete Lesson ===
  const openAddLesson = () => {
    const nextNo = (classDetail?.sessions?.length || 0) + 1;
    setLessonForm({
      title: `${tr('Bài', 'Lesson')} ${nextNo}`,
      objective: '',
      status: 'COMPLETED',
      recordUrl: '',
      materialUrl: '',
      assignment: ''
    });
    setLessonModal({ mode: 'add' });
  };

  const openEditLesson = (sess, index) => {
    setLessonForm({
      title: sess.title || `${tr('Bài', 'Lesson')} ${index + 1}`,
      objective: sess.objective || '',
      status: sess.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
      recordUrl: sess.recordUrl || '',
      materialUrl: sess.materialUrl || '',
      assignment: sess.assignment || ''
    });
    setLessonModal({ mode: 'edit', index });
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (!classDetail) return;

    const normalizedRecord = normalizeExternalUrl(lessonForm.recordUrl);
    const normalizedMaterial = normalizeExternalUrl(lessonForm.materialUrl);

    const nextItem = {
      title: lessonForm.title.trim() || `${tr('Bài', 'Lesson')} ${classDetail.sessions.length + 1}`,
      objective: lessonForm.objective.trim() || lessonForm.title.trim() || tr('Nội dung bài học', 'Lesson topic'),
      status: lessonForm.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
      recordUrl: normalizedRecord || '',
      materialUrl: normalizedMaterial || '',
      assignment: lessonForm.assignment.trim() || ''
    };

    const updated = [...classDetail.sessions];
    if (lessonModal.mode === 'add') {
      updated.push(nextItem);
    } else {
      updated[lessonModal.index] = { ...updated[lessonModal.index], ...nextItem };
    }

    setSavingLesson(true);
    try {
      await persistSessions(
        updated,
        lessonModal.mode === 'add'
          ? tr('Đã thêm bài học & video vào lớp thành công!', 'Lesson & video added to class!')
          : tr('Đã cập nhật bài học & video thành công!', 'Lesson & video updated!')
      );
      setLessonModal(null);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (index) => {
    if (!classDetail) return;
    const updated = classDetail.sessions.filter((_, i) => i !== index);
    try {
      await persistSessions(updated, tr('Đã xóa bài học khỏi lớp.', 'Lesson removed from class.'));
      if (previewIdx === index) setPreviewIdx(null);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  // === Edit Class Overview & Included Courses ===
  const openSettingsModal = () => {
    if (!classDetail) return;
    setSettingsForm({
      objectives: classDetail.objectives || '',
      assessment: classDetail.assessment || '',
      totalHours: classDetail.totalHours || 30,
      courseIds: (classDetail.includedCourses || []).map((c) => Number(c.id))
    });
    setSettingsModal(true);
  };

  const toggleCourseId = (cid) => {
    setSettingsForm((prev) => ({
      ...prev,
      courseIds: prev.courseIds.includes(cid)
        ? prev.courseIds.filter((id) => id !== cid)
        : [...prev.courseIds, cid]
    }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!classDetail) return;
    if (isLive) {
      try {
        await api.instructor.updateSyllabus(Number(classId), {
          objectives: settingsForm.objectives,
          assessment: settingsForm.assessment,
          totalHours: Number(settingsForm.totalHours) || 0,
          sessions: classDetail.sessions.map((s) => ({
            title: s.title,
            objective: s.objective,
            status: s.status,
            recordUrl: s.recordUrl || undefined,
            materialUrl: s.materialUrl || undefined,
            assignment: s.assignment || undefined
          }))
        });
        await api.instructor.setClassCourses(Number(classId), settingsForm.courseIds);
        notify(tr('Đã cập nhật giáo trình & khóa học thuộc lớp!', 'Class syllabus & courses updated!'), 'success');
        setSettingsModal(false);
        await loadClassData();
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    setClasses((prev) =>
      prev.map((c) =>
        Number(c.id) === Number(classId)
          ? {
              ...c,
              assessment: settingsForm.assessment,
              total_hours: Number(settingsForm.totalHours) || 0,
              included_course_ids: settingsForm.courseIds,
              syllabus: { ...(c.syllabus || {}), objectives: settingsForm.objectives }
            }
          : c
      )
    );
    notify(tr('Đã cập nhật thông tin lớp học!', 'Class info updated!'), 'success');
    setSettingsModal(false);
  };

  // === Announcements ===
  const openAnnounceModal = async () => {
    if (!classDetail) return;
    if (isLive) {
      try {
        const res = await api.instructor.listAnnouncements(classDetail.id);
        setAnnounceModal({ items: res.items || [] });
      } catch {
        setAnnounceModal({ items: [] });
      }
    } else {
      setAnnounceModal({ items: classDetail.announcements || [] });
    }
    setAnnounceForm({ title: '', content: '' });
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!announceForm.title.trim() || !announceForm.content.trim()) return;
    if (isLive) {
      try {
        const created = await api.instructor.createAnnouncement(classDetail.id, {
          title: announceForm.title.trim(),
          content: announceForm.content.trim()
        });
        setAnnounceModal((prev) => ({ items: [created, ...(prev?.items || [])] }));
        setAnnounceForm({ title: '', content: '' });
        notify(tr('Đã đăng thông báo lớp!', 'Announcement posted!'), 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    const created = {
      id: Date.now(),
      title: announceForm.title.trim(),
      content: announceForm.content.trim(),
      created_at: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setAnnounceModal((prev) => ({ items: [created, ...(prev?.items || [])] }));
    setAnnounceForm({ title: '', content: '' });
    notify(tr('Đã đăng thông báo!', 'Announcement posted!'), 'success');
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    if (isLive) {
      try {
        await api.instructor.deleteAnnouncement(classDetail.id, announcementId);
        setAnnounceModal((prev) => ({ items: (prev?.items || []).filter((a) => a.id !== announcementId) }));
        notify(tr('Đã xóa thông báo.', 'Announcement deleted.'), 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setAnnounceModal((prev) => ({ items: (prev?.items || []).filter((a) => a.id !== announcementId) }));
  };

  const sessions = classDetail?.sessions || [];
  const recordedCount = sessions.filter((s) => Boolean(s.recordUrl)).length;
  const missingCount = Math.max(0, sessions.length - recordedCount);
  const filteredSessions = sessions
    .map((sess, originalIdx) => ({ sess, originalIdx }))
    .filter(({ sess }) => {
      if (videoFilter === 'has_video') return Boolean(sess.recordUrl);
      if (videoFilter === 'missing_video') return !sess.recordUrl;
      return true;
    });
  const videoPreviewEmbed = lessonForm.recordUrl ? getVideoEmbedInfo(lessonForm.recordUrl) : null;

  return (
    <InstructorShell>
      {/* Back Navigation */}
      <div style={{ marginBottom: '16px' }}>
        <Link
          to={currentUser?.role === 'Admin' ? '/admin/classes' : '/instructor/classes'}
          style={{ color: 'var(--class-accent)', fontWeight: 600, fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={16} />{' '}
          {currentUser?.role === 'Admin'
            ? tr('Quay lại Quản lý Lớp học', 'Back to Class Management')
            : tr('Quay lại Lớp của tôi', 'Back to My Teaching Classes')}
        </Link>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '44px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {tr('Đang tải danh sách bài học của lớp...', 'Loading class lessons...')}
        </div>
      ) : !classDetail ? (
        <div className="card" style={{ padding: '44px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {tr('Không tìm thấy lớp học hoặc bạn không có quyền truy cập.', 'Class not found or access denied.')}
        </div>
      ) : (
        <>
          {/* Class Header Card (Calm Teal identity) */}
          <div className="card" style={{ overflow: 'hidden', marginBottom: '24px', borderTop: '3px solid var(--class-accent)' }}>
            <div style={{ padding: '22px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flex: 1, minWidth: '280px' }}>
                <img
                  src={classDetail.thumbnailUrl}
                  alt={classDetail.title}
                  style={{ width: '96px', height: '70px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                />
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '999px', background: 'var(--class-soft)', color: 'var(--class-accent)', border: '1px solid var(--class-border)', fontSize: '11.5px', fontWeight: 700, marginBottom: '6px' }}>
                    <Layers size={12} /> {tr('Lớp lộ trình', 'Class Track')} • {classDetail.categoryName}
                  </div>
                  <h1 style={{ fontSize: '23px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px' }}>
                    {localizeText(classDetail.title)}
                  </h1>
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--text-muted)' }}>
                    <span><strong>{sessions.length}</strong> {tr('bài học', 'lessons')}</span>
                    <span>•</span>
                    <span style={{ color: 'var(--badge-green-text)', fontWeight: 600 }}>
                      {recordedCount}/{sessions.length} {tr('đã có video', 'with video')}
                    </span>
                    <span>•</span>
                    <span><strong>{classDetail.includedCourses?.length || 0}</strong> {tr('khóa học trong lộ trình', 'courses in track')}</span>
                    <span>•</span>
                    <span><strong>{classDetail.activeStudents}</strong> {tr('học viên', 'students')}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn"
                  style={{ background: 'var(--class-solid)', color: '#ffffff', fontWeight: 700, border: 'none' }}
                  onClick={openAddLesson}
                >
                  <Video size={15} /> {tr('Thêm bài học & Video', 'Add Lesson & Video')}
                </button>
                <button type="button" className="btn btn-outline-primary" onClick={openSettingsModal}>
                  <Edit3 size={14} /> {tr('Giáo trình & Khóa kèm', 'Syllabus & Courses')}
                </button>
                <Link to={`/instructor/class/${classDetail.id}/students`} className="btn btn-light">
                  <Users size={14} /> {tr('Học viên', 'Students')}
                </Link>
                <button type="button" className="btn btn-light" onClick={() => void openAnnounceModal()}>
                  <Bell size={14} /> {tr('Thông báo', 'Announce')}
                </button>
              </div>
            </div>
          </div>

          {/* Lessons & Videos List */}
          <div className="card" style={{ overflow: 'hidden', marginBottom: '24px' }}>
            <div
              style={{
                padding: '16px 20px',
                background: 'var(--fc-answer-bg)',
                borderBottom: '1px solid var(--fc-answer-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <div>
                <h2 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {tr('Danh sách Bài học & Video trong lớp', 'Class Lessons & Videos')} ({sessions.length})
                </h2>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${videoFilter === 'all' ? 'btn-primary' : 'btn-light'}`}
                    onClick={() => setVideoFilter('all')}
                  >
                    {tr('Tất cả', 'All')} ({sessions.length})
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${videoFilter === 'has_video' ? 'btn-primary' : 'btn-light'}`}
                    onClick={() => setVideoFilter('has_video')}
                  >
                    ✓ {tr('Đã thêm video', 'With Video')} ({recordedCount})
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${videoFilter === 'missing_video' ? 'btn-primary' : 'btn-light'}`}
                    onClick={() => setVideoFilter('missing_video')}
                  >
                    ⚠ {tr('Chưa thêm video', 'Missing Video')} ({missingCount})
                  </button>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: 'var(--class-solid)', color: '#ffffff', fontWeight: 700, border: 'none' }}
                onClick={openAddLesson}
              >
                <Plus size={14} /> {tr('Thêm bài mới', 'Add Lesson')}
              </button>
            </div>

            {sessions.length === 0 ? (
              <div style={{ padding: '44px 24px', textAlign: 'center' }}>
                <Video size={40} color="var(--text-muted)" style={{ marginBottom: '10px' }} />
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '6px' }}>
                  {tr('Lớp học chưa có bài học nào', 'No lessons in this class yet')}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', marginBottom: '16px' }}>
                  {tr('Bấm "Thêm bài học & Video" để tạo Bài 1 và gắn video bài giảng cho học viên.', 'Click "Add Lesson & Video" to create Lesson 1 and attach a video.')}
                </p>
                <button
                  type="button"
                  className="btn"
                  style={{ background: 'var(--class-solid)', color: '#ffffff', fontWeight: 700, border: 'none' }}
                  onClick={openAddLesson}
                >
                  <Plus size={15} /> {tr('Thêm Bài 1 ngay', 'Add Lesson 1')}
                </button>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div style={{ padding: '32px 24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                {tr('Không có bài học nào khớp với bộ lọc video này.', 'No lessons match this video filter.')}
              </div>
            ) : (
              <div>
                {filteredSessions.map(({ sess, originalIdx: idx }, rowPos) => {
                  const hasVideo = Boolean(sess.recordUrl);
                  const embed = hasVideo ? getVideoEmbedInfo(sess.recordUrl) : null;
                  const canInlinePlay = embed && (embed.kind === 'iframe' || embed.kind === 'video');
                  const isPreviewOpen = previewIdx === idx;

                  return (
                    <div
                      key={sess.id || idx}
                      style={{
                        padding: '16px 20px',
                        borderBottom: rowPos < filteredSessions.length - 1 ? '1px solid var(--border-color)' : 'none'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', gap: '12px', flex: 1, minWidth: '260px' }}>
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: '8px',
                              background: 'var(--class-soft)',
                              color: 'var(--class-accent)',
                              border: '1px solid var(--class-border)',
                              fontWeight: 800,
                              fontSize: '12px',
                              height: 'fit-content',
                              flexShrink: 0
                            }}
                          >
                            {tr('Bài', 'Lesson')} {idx + 1}
                          </span>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-main)', marginBottom: '3px' }}>
                              {localizeText(sess.title)}
                            </div>
                            {sess.objective && (
                              <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                                {localizeText(sess.objective)}
                              </div>
                            )}
                            {sess.assignment && (
                              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                                📝 <strong>{tr('Bài tập:', 'Assignment:')}</strong> {localizeText(sess.assignment)}
                              </div>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                              <span
                                className="badge-pill"
                                style={{
                                  fontSize: '11px',
                                  background: hasVideo ? 'var(--badge-green-bg)' : 'var(--badge-amber-bg)',
                                  color: hasVideo ? 'var(--badge-green-text)' : 'var(--badge-amber-text)'
                                }}
                              >
                                {hasVideo ? `✓ Video (${embed?.platform || 'URL'})` : tr('Chưa gắn video', 'No video yet')}
                              </span>
                              <span
                                className="badge-pill"
                                style={{
                                  fontSize: '11px',
                                  background: 'var(--bg-subtle)',
                                  color: 'var(--text-muted)',
                                  border: '1px solid var(--border-color)'
                                }}
                              >
                                {sess.status === 'COMPLETED' ? tr('Đã xuất bản', 'Published') : tr('Sắp ra mắt', 'Upcoming')}
                              </span>
                              {sess.materialUrl && (
                                <a
                                  href={sess.materialUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="badge-pill"
                                  style={{
                                    fontSize: '11px',
                                    background: 'var(--badge-blue-bg)',
                                    color: 'var(--badge-blue-text)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                  }}
                                >
                                  <FileText size={11} /> {tr('Slide / Tài liệu', 'Slides / Material')}
                                </a>
                              )}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          {canInlinePlay && (
                            <button
                              type="button"
                              className={`btn btn-sm ${isPreviewOpen ? 'btn-primary' : 'btn-light'}`}
                              onClick={() => setPreviewIdx(isPreviewOpen ? null : idx)}
                            >
                              <PlayCircle size={13} /> {isPreviewOpen ? tr('Ẩn video', 'Hide Video') : tr('Xem video', 'Watch')}
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => openEditLesson(sess, idx)}
                          >
                            <Edit3 size={13} /> {hasVideo ? tr('Sửa bài / Video', 'Edit / Video') : tr('+ Gắn Video', '+ Add Video')}
                          </button>
                          <button
                            type="button"
                            className="btn btn-light btn-sm"
                            style={{ color: '#dc2626' }}
                            onClick={() => void handleDeleteLesson(idx)}
                            title={tr('Xóa bài học', 'Delete Lesson')}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {isPreviewOpen && canInlinePlay && (
                        <div style={{ marginTop: '14px', maxWidth: '640px' }}>
                          {embed.kind === 'iframe' ? (
                            <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: '10px', overflow: 'hidden', background: '#000' }}>
                              <iframe
                                src={embed.embedUrl}
                                title={sess.title}
                                allowFullScreen
                                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                              />
                            </div>
                          ) : (
                            <video
                              controls
                              src={embed.src}
                              style={{ width: '100%', maxHeight: '320px', borderRadius: '10px', background: '#000' }}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Instructor-Led Courses Included in Track */}
          <div className="card" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '7px' }}>
                <BookOpen size={16} color="var(--class-accent)" />
                {tr('Khóa học phụ trách giảng dạy trong lộ trình lớp', 'Instructor-Led Courses in This Class Track')} ({classDetail.includedCourses?.length || 0})
              </h3>
              <button type="button" className="btn btn-light btn-sm" onClick={openSettingsModal}>
                <Edit3 size={13} /> {tr('Chỉnh sửa khóa thuộc lớp', 'Edit Track Courses')}
              </button>
            </div>
            {(classDetail.includedCourses || []).length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', margin: 0 }}>
                {tr('Chưa gắn khóa học giảng dạy nào cho lộ trình lớp này.', 'No courses attached to this class track yet.')}
              </p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {classDetail.includedCourses.map((c) => (
                  <Link
                    key={c.id}
                    to={`/instructor/course/${c.id}`}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: 'var(--class-soft)',
                      border: '1px solid var(--class-border)',
                      color: 'var(--class-accent)',
                      fontWeight: 700,
                      fontSize: '13px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <BookOpen size={14} /> {localizeText(c.title)} →
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Add / Edit Lesson & Video Modal */}
      {lessonModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '660px', maxHeight: '92vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Video size={18} color="var(--class-accent)" />
                {lessonModal.mode === 'add'
                  ? tr('Thêm bài học & Video mới', 'Add New Lesson & Video')
                  : tr('Sửa bài học & Gắn Video', 'Edit Lesson & Attach Video')}
              </h3>
              <button type="button" onClick={() => setLessonModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveLesson}>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">{tr('Tên bài học', 'Lesson Title')}</label>
                    <input
                      type="text"
                      className="form-control"
                      value={lessonForm.title}
                      onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Trạng thái bài', 'Status')}</label>
                    <select
                      className="form-control"
                      value={lessonForm.status}
                      onChange={(e) => setLessonForm({ ...lessonForm, status: e.target.value })}
                    >
                      <option value="COMPLETED">{tr('Đã xuất bản', 'PUBLISHED')}</option>
                      <option value="UPCOMING">{tr('Sắp ra mắt', 'UPCOMING')}</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">{tr('Nội dung / Mục tiêu bài học', 'Lesson Topic / Objective')}</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={tr('VD: Xây dựng REST API với NestJS & Prisma...', 'e.g., Building REST APIs with NestJS & Prisma...')}
                    value={lessonForm.objective}
                    onChange={(e) => setLessonForm({ ...lessonForm, objective: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {tr('Link Video bài giảng (YouTube, Google Drive, Vimeo hoặc .mp4)', 'Video URL (YouTube, Google Drive, Vimeo, or .mp4)')}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://www.youtube.com/watch?v=... hoặc https://drive.google.com/file/d/.../view"
                    value={lessonForm.recordUrl}
                    onChange={(e) => setLessonForm({ ...lessonForm, recordUrl: e.target.value })}
                  />
                  {videoPreviewEmbed && (
                    <div style={{ marginTop: '10px' }}>
                      <div style={{ fontSize: '12px', color: 'var(--badge-green-text)', fontWeight: 700, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <CheckCircle2 size={14} /> {tr('Xem trước video phát trực tiếp:', 'Live inline preview:')} ({videoPreviewEmbed.platform})
                      </div>
                      {videoPreviewEmbed.kind === 'iframe' ? (
                        <div style={{ position: 'relative', paddingTop: '50%', borderRadius: '8px', overflow: 'hidden', background: '#000' }}>
                          <iframe src={videoPreviewEmbed.embedUrl} title="Preview" allowFullScreen style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
                        </div>
                      ) : videoPreviewEmbed.kind === 'video' ? (
                        <video controls src={videoPreviewEmbed.src} style={{ width: '100%', maxHeight: '220px', borderRadius: '8px', background: '#000' }} />
                      ) : (
                        <a href={videoPreviewEmbed.href} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12.5px', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <ExternalLink size={13} /> {videoPreviewEmbed.href}
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">{tr('Link Slide / Tài liệu (tùy chọn)', 'Slide / Material URL (optional)')}</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="https://drive.google.com/... hoặc PDF URL"
                      value={lessonForm.materialUrl}
                      onChange={(e) => setLessonForm({ ...lessonForm, materialUrl: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Yêu cầu bài tập (tùy chọn)', 'Assignment Prompt (optional)')}</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder={tr('VD: Nộp link GitHub bài thực hành...', 'e.g., Submit GitHub repo link...')}
                      value={lessonForm.assignment}
                      onChange={(e) => setLessonForm({ ...lessonForm, assignment: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setLessonModal(null)}>
                  {tr('Hủy', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingLesson}
                  className="btn"
                  style={{ background: 'var(--class-solid)', color: '#ffffff', fontWeight: 700, border: 'none' }}
                >
                  <Video size={15} /> {savingLesson ? tr('Đang lưu...', 'Saving...') : tr('Lưu bài học & Video', 'Save Lesson & Video')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Class Syllabus & Bundled Courses Modal */}
      {settingsModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
                {tr('Cập nhật Giáo trình & Khóa học trong lộ trình', 'Update Syllabus & Track Courses')}
              </h3>
              <button type="button" onClick={() => setSettingsModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSettings}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">{tr('Mục tiêu lớp học', 'Learning Objectives')}</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={settingsForm.objectives}
                    onChange={(e) => setSettingsForm({ ...settingsForm, objectives: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">{tr('Tiêu chí đánh giá', 'Assessment Policy')}</label>
                    <input
                      type="text"
                      className="form-control"
                      value={settingsForm.assessment}
                      onChange={(e) => setSettingsForm({ ...settingsForm, assessment: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Tổng số giờ', 'Total Hours')}</label>
                    <input
                      type="number"
                      className="form-control"
                      value={settingsForm.totalHours}
                      onChange={(e) => setSettingsForm({ ...settingsForm, totalHours: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <BookOpen size={14} color="var(--class-accent)" />
                    {tr('Khóa học giảng viên phụ trách trong lớp (Tự mở đúng theo mục tiêu học viên đăng ký)', 'Instructor-Led Courses in Track (Auto-unlocked for enrolled class students)')}
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    {availableCourses.length === 0 ? (
                      <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{tr('Không có khóa học khả dụng.', 'No assignable courses found.')}</span>
                    ) : (
                      availableCourses.map((c) => {
                        const checked = settingsForm.courseIds.includes(Number(c.id));
                        return (
                          <label
                            key={c.id}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: `1px solid ${checked ? 'var(--class-accent)' : 'var(--border-color)'}`,
                              background: checked ? 'var(--class-soft)' : 'transparent',
                              fontSize: '12.5px',
                              cursor: 'pointer'
                            }}
                          >
                            <input type="checkbox" checked={checked} onChange={() => toggleCourseId(Number(c.id))} />
                            {c.title}
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setSettingsModal(false)}>
                  {tr('Hủy', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="btn"
                  style={{ background: 'var(--class-solid)', color: '#ffffff', fontWeight: 700, border: 'none' }}
                >
                  {tr('Lưu thay đổi', 'Save Changes')}
                </button>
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
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{tr('Thông báo lớp học', 'Class Announcements')}</h3>
              <button type="button" onClick={() => setAnnounceModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handlePostAnnouncement} style={{ marginBottom: '20px' }}>
                <div className="form-group">
                  <label className="form-label">{tr('Tiêu đề thông báo', 'Announcement Title')}</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={tr('VD: Đã cập nhật video Bài 3 & tài liệu mới', 'e.g., Lesson 3 video & slides uploaded')}
                    value={announceForm.title}
                    onChange={(e) => setAnnounceForm({ ...announceForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{tr('Nội dung chi tiết', 'Message Content')}</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    placeholder={tr('Gửi link họp Google Meet/Zoom hoặc ghi chú cho học viên...', 'Share meeting links or class notes...')}
                    value={announceForm.content}
                    onChange={(e) => setAnnounceForm({ ...announceForm, content: e.target.value })}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Bell size={14} /> {tr('Đăng thông báo', 'Post Announcement')}
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(announceModal.items || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>{tr('Chưa có thông báo nào.', 'No announcements yet.')}</p>
                ) : (
                  announceModal.items.map((a) => (
                    <div key={a.id} style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <strong style={{ fontSize: '14px' }}>{a.title}</strong>
                        <button
                          type="button"
                          onClick={() => void handleDeleteAnnouncement(a.id)}
                          style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '12px' }}
                        >
                          {tr('Xóa', 'Delete')}
                        </button>
                      </div>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px', whiteSpace: 'pre-wrap' }}>{a.content}</p>
                      <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        {a.createdAt ? String(a.createdAt).replace('T', ' ').slice(0, 16) : a.created_at}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </InstructorShell>
  );
}
