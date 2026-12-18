import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  FolderOpen,
  Video,
  Plus,
  Edit3,
  Trash2,
  Users,
  X,
  CheckCircle2,
  ExternalLink,
  FileText,
  PlayCircle,
  ClipboardList,
  Eye
} from 'lucide-react';
import InstructorShell from '../../components/layout/InstructorShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { coverFor, courseCover } from '../../utils/coverArt';
import { getVideoEmbedInfo, normalizeExternalUrl, isVideoFileName } from '../../utils/videoEmbed';

const DEFAULT_COURSE_THUMB =
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80';

export function InstructorCourseDetailsPage() {
  const { courseId } = useParams();
  const { isLive, courses, chapters, setChapters, lessons, setLessons, currentUser, notify } = useApp();
  const { tr, localizeText } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [courseInfo, setCourseInfo] = useState(null);
  const [chapterDetails, setChapterDetails] = useState([]);
  const [previewLessonId, setPreviewLessonId] = useState(null);
  const [videoFilter, setVideoFilter] = useState('all'); // 'all' | 'has_video' | 'missing_video'

  // Add / Edit Lesson & Video Modal
  const [lessonModal, setLessonModal] = useState(null); // { mode: 'add' | 'edit', lessonId?: number }
  const [lessonForm, setLessonForm] = useState({
    chapterId: '',
    title: '',
    type: 'VIDEO',
    resourceUrl: '',
    fileName: '',
    durationMin: 15,
    isPreview: 0,
    status: 'PUBLISHED',
    content: ''
  });
  const [pendingFile, setPendingFile] = useState(null);
  const [savingLesson, setSavingLesson] = useState(false);

  // Add / Edit Chapter Modal
  const [chapterModal, setChapterModal] = useState(null);
  const [chapterName, setChapterName] = useState('');
  const [chapterDesc, setChapterDesc] = useState('');
  const [chapterStatus, setChapterStatus] = useState('PUBLISHED');

  // Students Modal
  const [studentsModal, setStudentsModal] = useState(false);
  const [students, setStudents] = useState([]);

  const loadCourseData = useCallback(async () => {
    if (!courseId) return;
    if (!isLive) {
      const found = courses.find((c) => Number(c.id) === Number(courseId));
      setCourseInfo(found || null);
      const chs = chapters
        .filter((ch) => Number(ch.course_id) === Number(courseId))
        .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
        .map((ch) => ({
          id: ch.chapter_id,
          title: ch.chapter_name,
          description: ch.description || '',
          position: ch.order_index,
          status: ch.status === 1 ? 'PUBLISHED' : 'DRAFT',
          lessons: lessons
            .filter((l) => Number(l.chapter_id) === Number(ch.chapter_id))
            .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
            .map((l) => ({
              id: l.lesson_id,
              title: l.lesson_name,
              type: l.lesson_type || 'VIDEO',
              resourceUrl: l.video_url || '',
              fileName: '',
              durationMin: l.duration || 0,
              position: l.order_index,
              isPreview: Boolean(l.is_preview),
              status: l.status === 1 ? 'PUBLISHED' : 'DRAFT',
              content: l.content || ''
            })),
          quizzes: []
        }));
      setChapterDetails(chs);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await api.instructor.myCourses({ page: 1, limit: 50 });
      let found = (res.items || []).find((c) => Number(c.id) === Number(courseId));

      if (!found && (res.totalPages || 1) > 1) {
        for (let p = 2; p <= res.totalPages; p += 1) {
          const nextRes = await api.instructor.myCourses({ page: p, limit: 50 });
          found = (nextRes.items || []).find((c) => Number(c.id) === Number(courseId));
          if (found) break;
        }
      }

      if (!found) {
        setCourseInfo(null);
        setChapterDetails([]);
        return;
      }
      setCourseInfo({
        id: found.id,
        title: found.title,
        thumbnailUrl: found.thumbnailUrl || coverFor({ title: found.title, category: found.category?.name, kind: 'course', id: found.id }),
        categoryName: found.category?.name || 'General',
        isActive: found.isActive,
        activeEnrollments: found.activeEnrollments || 0,
        chaptersCount: found.chaptersCount || (found.chapters?.length || 0),
        lessonsCount: found.lessonsCount || 0
      });

      const chList = found.chapters || [];
      if (chList.length > 0) {
        const details = await Promise.all(
          chList.map((ch) => api.instructor.getChapter(ch.id).catch(() => ({ ...ch, lessons: [], quizzes: [] })))
        );
        setChapterDetails(details.sort((a, b) => (a.position || 0) - (b.position || 0)));
      } else {
        setChapterDetails([]);
      }
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [courseId, isLive, courses, chapters, lessons, notify]);

  useEffect(() => {
    void loadCourseData();
  }, [loadCourseData]);

  const openStudentsModal = async () => {
    setStudentsModal(true);
    if (isLive && courseId) {
      try {
        const res = await api.instructor.courseStudents(Number(courseId), { page: 1, limit: 50 });
        setStudents(res.items || []);
      } catch (err) {
        notify(err.message, 'error');
      }
    }
  };

  // === Chapter CRUD ===
  const openAddChapter = () => {
    setChapterName('');
    setChapterDesc('');
    setChapterStatus('PUBLISHED');
    setChapterModal({ mode: 'add' });
  };

  const openEditChapter = (ch) => {
    setChapterName(ch.title || '');
    setChapterDesc(ch.description || '');
    setChapterStatus(ch.status || 'PUBLISHED');
    setChapterModal({ mode: 'edit', chapterId: ch.id });
  };

  const handleSaveChapter = async (e) => {
    e.preventDefault();
    if (!chapterName.trim()) return;
    if (isLive) {
      try {
        if (chapterModal.mode === 'add') {
          await api.instructor.createChapter(Number(courseId), {
            title: chapterName.trim(),
            description: chapterDesc.trim() || undefined,
            status: chapterStatus
          });
          notify(tr('Đã thêm chương mới thành công!', 'Chapter created successfully!'), 'success');
        } else {
          await api.instructor.updateChapter(chapterModal.chapterId, {
            title: chapterName.trim(),
            description: chapterDesc.trim() || undefined,
            status: chapterStatus
          });
          notify(tr('Đã cập nhật chương thành công!', 'Chapter updated successfully!'), 'success');
        }
        setChapterModal(null);
        await loadCourseData();
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    if (chapterModal.mode === 'add') {
      const nextId = Math.max(100, ...chapters.map((c) => c.chapter_id)) + 1;
      setChapters((prev) => [
        ...prev,
        {
          chapter_id: nextId,
          course_id: Number(courseId),
          chapter_name: chapterName.trim(),
          description: chapterDesc.trim(),
          order_index: chapterDetails.length + 1,
          status: 1
        }
      ]);
      notify(tr('Đã thêm chương mới!', 'Chapter created!'), 'success');
    } else {
      setChapters((prev) =>
        prev.map((c) =>
          Number(c.chapter_id) === Number(chapterModal.chapterId)
            ? { ...c, chapter_name: chapterName.trim(), description: chapterDesc.trim() }
            : c
        )
      );
      notify(tr('Đã cập nhật chương!', 'Chapter updated!'), 'success');
    }
    setChapterModal(null);
  };

  const handleDeleteChapter = async (chapterId) => {
    if (isLive) {
      try {
        await api.instructor.deleteChapter(chapterId);
        notify(tr('Đã xóa chương.', 'Chapter deleted.'), 'info');
        await loadCourseData();
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setChapters((prev) => prev.filter((c) => Number(c.chapter_id) !== Number(chapterId)));
    notify(tr('Đã xóa chương.', 'Chapter deleted.'), 'info');
  };

  // === Lesson & Video CRUD ===
  const openAddLesson = (presetChapterId = null) => {
    if (chapterDetails.length === 0) {
      notify(
        tr('Khóa học chưa có chương nào. Hãy tạo Chương 1 trước khi thêm bài giảng.', 'This course has no chapters yet. Create Chapter 1 first.'),
        'info'
      );
      openAddChapter();
      return;
    }
    const targetChId = presetChapterId || chapterDetails[0].id;
    const targetCh = chapterDetails.find((ch) => Number(ch.id) === Number(targetChId)) || chapterDetails[0];
    setPendingFile(null);
    setLessonForm({
      chapterId: String(targetCh.id),
      title: `${tr('Bài', 'Lesson')} ${(targetCh.lessons?.length || 0) + 1}`,
      type: 'VIDEO',
      resourceUrl: '',
      fileName: '',
      durationMin: 15,
      isPreview: 0,
      status: 'PUBLISHED',
      content: ''
    });
    setLessonModal({ mode: 'add' });
  };

  const openEditLesson = async (chId, lesson) => {
    let detail = lesson;
    if (isLive) {
      try {
        detail = await api.instructor.getLesson(lesson.id);
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }
    setPendingFile(null);
    setLessonForm({
      chapterId: String(chId),
      title: detail.title || '',
      type: detail.type || 'VIDEO',
      resourceUrl: detail.resourceUrl || '',
      fileName: detail.fileName || '',
      durationMin: detail.durationMin || 0,
      isPreview: detail.isPreview ? 1 : 0,
      status: detail.status || 'PUBLISHED',
      content: detail.content || ''
    });
    setLessonModal({ mode: 'edit', lessonId: detail.id });
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    const normalizedUrl = normalizeExternalUrl(lessonForm.resourceUrl);

    if (lessonForm.type === 'LINK' && !normalizedUrl) {
      notify(tr('Vui lòng nhập đường dẫn (URL) hợp lệ.', 'Please enter a valid URL.'), 'error');
      return;
    }
    if (
      lessonForm.type === 'VIDEO' &&
      !normalizedUrl &&
      !pendingFile &&
      !lessonForm.fileName &&
      !lessonForm.content.trim()
    ) {
      notify(
        tr(
          'Vui lòng dán link video (YouTube/Google Drive/MP4) hoặc chọn file video (.mp4/.webm) để tải lên.',
          'Please paste a video URL (YouTube/Google Drive/MP4) or choose a video file (.mp4/.webm).'
        ),
        'error'
      );
      return;
    }

    if (isLive) {
      setSavingLesson(true);
      try {
        const payload = {
          title: lessonForm.title.trim(),
          type: lessonForm.type,
          resourceUrl: normalizedUrl || (lessonModal.mode === 'edit' ? null : undefined),
          durationMin: Number(lessonForm.durationMin) || 0,
          isPreview: Boolean(Number(lessonForm.isPreview)),
          status: lessonForm.status,
          content:
            lessonForm.content.trim() ||
            (pendingFile && !normalizedUrl ? `<p>${lessonForm.title.trim()}</p>` : undefined)
        };

        let savedId;
        if (lessonModal.mode === 'add') {
          const created = await api.instructor.createLesson(Number(lessonForm.chapterId), payload);
          savedId = created?.id;
        } else {
          await api.instructor.updateLesson(lessonModal.lessonId, payload);
          savedId = lessonModal.lessonId;
        }

        if (pendingFile && savedId && (lessonForm.type === 'VIDEO' || lessonForm.type === 'DOCUMENT')) {
          await api.instructor.uploadLessonFile(savedId, pendingFile);
        }

        notify(
          lessonModal.mode === 'add'
            ? tr('Đã thêm bài giảng & video thành công!', 'Lesson & video added successfully!')
            : tr('Đã cập nhật bài giảng thành công!', 'Lesson updated successfully!'),
          'success'
        );
        setLessonModal(null);
        setPendingFile(null);
        await loadCourseData();
      } catch (err) {
        notify(err.message, 'error');
      } finally {
        setSavingLesson(false);
      }
      return;
    }

    if (lessonModal.mode === 'add') {
      const targetCh = chapterDetails.find((c) => Number(c.id) === Number(lessonForm.chapterId));
      const nextId = Math.max(5000, ...lessons.map((l) => l.lesson_id)) + 1;
      setLessons((prev) => [
        ...prev,
        {
          lesson_id: nextId,
          chapter_id: Number(lessonForm.chapterId),
          lesson_name: lessonForm.title.trim(),
          lesson_type: lessonForm.type,
          video_url: normalizedUrl,
          content: lessonForm.content,
          duration: Number(lessonForm.durationMin) || 15,
          order_index: (targetCh?.lessons?.length || 0) + 1,
          is_preview: Number(lessonForm.isPreview),
          status: 1
        }
      ]);
      notify(tr('Đã thêm bài giảng mới!', 'Lesson added!'), 'success');
    } else {
      setLessons((prev) =>
        prev.map((l) =>
          Number(l.lesson_id) === Number(lessonModal.lessonId)
            ? {
                ...l,
                lesson_name: lessonForm.title.trim(),
                lesson_type: lessonForm.type,
                video_url: normalizedUrl,
                content: lessonForm.content,
                duration: Number(lessonForm.durationMin) || 15,
                is_preview: Number(lessonForm.isPreview)
              }
            : l
        )
      );
      notify(tr('Đã cập nhật bài giảng!', 'Lesson updated!'), 'success');
    }
    setLessonModal(null);
  };

  const handleDeleteLesson = async (lessonId) => {
    if (isLive) {
      try {
        await api.instructor.deleteLesson(lessonId);
        notify(tr('Đã xóa bài giảng.', 'Lesson deleted.'), 'info');
        await loadCourseData();
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setLessons((prev) => prev.filter((l) => Number(l.lesson_id) !== Number(lessonId)));
    notify(tr('Đã xóa bài giảng.', 'Lesson deleted.'), 'info');
  };

  const lessonHasVideo = (l) => Boolean(l.resourceUrl?.trim()) || isVideoFileName(l.fileName);
  const totalLessonsCount = chapterDetails.reduce((sum, ch) => sum + (ch.lessons?.length || 0), 0);
  const totalVideosCount = chapterDetails.reduce(
    (sum, ch) => sum + (ch.lessons || []).filter(lessonHasVideo).length,
    0
  );
  const totalMissingVideosCount = Math.max(0, totalLessonsCount - totalVideosCount);
  const chaptersWithVideoCount = chapterDetails.filter((ch) => (ch.lessons || []).some(lessonHasVideo)).length;
  const chaptersMissingVideoCount = Math.max(0, chapterDetails.length - chaptersWithVideoCount);
  const detectedEmbed = lessonForm.resourceUrl ? getVideoEmbedInfo(lessonForm.resourceUrl) : null;

  return (
    <InstructorShell>
      {/* Back navigation */}
      <div style={{ marginBottom: '16px' }}>
        <Link
          to={currentUser?.role === 'Admin' ? '/admin/courses' : '/instructor/courses'}
          style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={16} />{' '}
          {currentUser?.role === 'Admin'
            ? tr('Quay lại Quản lý Khóa học', 'Back to Course Management')
            : tr('Quay lại Khóa học giảng dạy', 'Back to My Teaching Courses')}
        </Link>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '44px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {tr('Đang tải danh sách bài giảng...', 'Loading course lessons...')}
        </div>
      ) : !courseInfo ? (
        <div className="card" style={{ padding: '44px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {tr('Không tìm thấy khóa học hoặc bạn không có quyền truy cập.', 'Course not found or access denied.')}
        </div>
      ) : (
        <>
          {/* Course Summary Header Card */}
          <div className="card" style={{ overflow: 'hidden', marginBottom: '24px', borderTop: '3px solid var(--primary)' }}>
            <div style={{ padding: '22px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flex: 1, minWidth: '280px' }}>
                <img
                  src={courseInfo.thumbnailUrl || courseCover(courseInfo)}
                  alt={courseInfo.title}
                  style={{ width: '96px', height: '70px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                />
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '999px', background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '11.5px', fontWeight: 700, marginBottom: '6px' }}>
                    <BookOpen size={12} /> {tr('Khóa học', 'Course')} • {courseInfo.categoryName || courseInfo.category_name || 'General'}
                  </div>
                  <h1 style={{ fontSize: '23px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px' }}>
                    {localizeText(courseInfo.title)}
                  </h1>
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--text-muted)' }}>
                    <span><strong>{chapterDetails.length}</strong> {tr('chương', 'chapters')}</span>
                    <span>•</span>
                    <span><strong>{totalLessonsCount}</strong> {tr('bài giảng', 'lessons')}</span>
                    <span>•</span>
                    <span style={{ color: 'var(--badge-green-text)', fontWeight: 600 }}>
                      {totalVideosCount} {tr('bài có video', 'videos ready')}
                    </span>
                    <span>•</span>
                    <span><strong>{courseInfo.activeEnrollments || 0}</strong> {tr('học viên', 'learners')}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={() => openAddLesson()}>
                  <Video size={15} /> {tr('Thêm bài giảng & Video', 'Add Lesson & Video')}
                </button>
                <button type="button" className="btn btn-outline-primary" onClick={openAddChapter}>
                  <Plus size={15} /> {tr('Thêm chương', 'Add Chapter')}
                </button>
                <button type="button" className="btn btn-light" onClick={() => void openStudentsModal()}>
                  <Users size={15} /> {tr('Học viên', 'Students')}
                </button>
              </div>
            </div>
          </div>

          {/* Video Coverage Monitoring Filter Bar */}
          {chapterDetails.length > 0 && (
            <div
              className="card"
              style={{
                padding: '12px 18px',
                marginBottom: '18px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${videoFilter === 'all' ? 'btn-primary' : 'btn-light'}`}
                  onClick={() => setVideoFilter('all')}
                >
                  {tr('Tất cả bài giảng', 'All Lessons')} ({totalLessonsCount})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${videoFilter === 'has_video' ? 'btn-primary' : 'btn-light'}`}
                  onClick={() => setVideoFilter('has_video')}
                >
                  ✓ {tr('Đã thêm video', 'With Video')} ({totalVideosCount})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${videoFilter === 'missing_video' ? 'btn-primary' : 'btn-light'}`}
                  onClick={() => setVideoFilter('missing_video')}
                >
                  ⚠ {tr('Chưa thêm video', 'Missing Video')} ({totalMissingVideosCount})
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', flexWrap: 'wrap' }}>
                <span className="badge-pill" style={{ background: 'var(--badge-green-bg)', color: 'var(--badge-green-text)' }}>
                  ✓ {chaptersWithVideoCount}/{chapterDetails.length} {tr('chương đã có video', 'chapters with video')}
                </span>
                {chaptersMissingVideoCount > 0 && (
                  <span className="badge-pill" style={{ background: 'var(--badge-amber-bg)', color: 'var(--badge-amber-text)' }}>
                    ⚠ {chaptersMissingVideoCount} {tr('chương chưa có video', 'chapters missing video')}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Chapters & Lessons Curriculum List */}
          {chapterDetails.length === 0 ? (
            <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
              <FolderOpen size={42} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
              <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>
                {tr('Khóa học chưa có chương nào', 'No chapters in this course yet')}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '18px' }}>
                {tr('Hãy tạo Chương 1 để bắt đầu thêm danh sách bài giảng và đăng video.', 'Create Chapter 1 to start adding lessons and uploading videos.')}
              </p>
              <button type="button" className="btn btn-primary" onClick={openAddChapter}>
                <Plus size={15} /> {tr('Tạo chương đầu tiên', 'Create First Chapter')}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              {chapterDetails.map((ch) => {
                const allChLessons = ch.lessons || [];
                const chVideoCount = allChLessons.filter(lessonHasVideo).length;
                const chMissingCount = Math.max(0, allChLessons.length - chVideoCount);
                const chLessons = allChLessons.filter((l) => {
                  if (videoFilter === 'has_video') return lessonHasVideo(l);
                  if (videoFilter === 'missing_video') return !lessonHasVideo(l);
                  return true;
                });
                const chQuizzes = ch.quizzes || [];
                if (videoFilter === 'has_video' && chLessons.length === 0) return null;
                if (videoFilter === 'missing_video' && allChLessons.length > 0 && chLessons.length === 0) return null;

                return (
                  <div
                    key={ch.id}
                    className="card"
                    style={{
                      overflow: 'hidden',
                      borderLeft: '4px solid var(--primary)',
                      borderColor: 'var(--fc-answer-border)'
                    }}
                  >
                    {/* Prominent Chapter Header Banner */}
                    <div
                      style={{
                        padding: '18px 22px',
                        background: 'var(--fc-answer-bg)',
                        borderBottom: '1px solid var(--fc-answer-border)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '14px',
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ flex: 1, minWidth: '240px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '5px 12px',
                              borderRadius: '8px',
                              background: 'var(--primary)',
                              color: '#ffffff',
                              fontSize: '12px',
                              fontWeight: 800,
                              letterSpacing: '0.3px',
                              textTransform: 'uppercase'
                            }}
                          >
                            <FolderOpen size={13} /> {tr('Chương', 'Chapter')} {ch.position}
                          </span>
                          <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                            {localizeText(ch.title)}
                          </h2>
                          <span
                            className="badge-pill"
                            style={{
                              background: 'var(--bg-card)',
                              color: 'var(--fc-answer-accent)',
                              border: '1px solid var(--fc-answer-border)',
                              fontSize: '12px',
                              fontWeight: 700
                            }}
                          >
                            {allChLessons.length} {tr('bài giảng', 'lessons')} • {chQuizzes.length} quiz
                          </span>
                          <span
                            className="badge-pill"
                            style={{
                              background:
                                allChLessons.length > 0 && chMissingCount === 0
                                  ? 'var(--badge-green-bg)'
                                  : chVideoCount === 0
                                    ? 'var(--badge-red-bg)'
                                    : 'var(--badge-amber-bg)',
                              color:
                                allChLessons.length > 0 && chMissingCount === 0
                                  ? 'var(--badge-green-text)'
                                  : chVideoCount === 0
                                    ? 'var(--badge-red-text)'
                                    : 'var(--badge-amber-text)',
                              fontSize: '11.5px',
                              fontWeight: 700
                            }}
                          >
                            {allChLessons.length === 0
                              ? tr('⚠ Chưa có bài & video', '⚠ No lessons/videos')
                              : chMissingCount === 0
                                ? `✓ ${tr('Đủ video', 'Complete')} (${chVideoCount}/${allChLessons.length})`
                                : chVideoCount === 0
                                  ? `⚠ ${tr('Chưa thêm video', 'No videos')} (0/${allChLessons.length})`
                                  : `📹 ${tr('Đã thêm', 'Added')} ${chVideoCount}/${allChLessons.length} • ${tr('Thiếu', 'Missing')} ${chMissingCount}`}
                          </span>
                        </div>
                        {ch.description && (
                          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', margin: '6px 0 0' }}>
                            {localizeText(ch.description)}
                          </p>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openAddLesson(ch.id)}>
                          <Plus size={13} /> {tr('Thêm video / bài giảng', 'Add Video / Lesson')}
                        </button>
                        <Link to={`/instructor/chapter/${ch.id}`} className="btn btn-outline-primary btn-sm" style={{ background: 'var(--bg-card)' }}>
                          <ClipboardList size={13} /> {tr('Quiz & Nâng cao', 'Quizzes & More')}
                        </Link>
                        <button
                          type="button"
                          className="btn btn-light btn-sm"
                          onClick={() => openEditChapter(ch)}
                          title={tr('Sửa chương', 'Edit Chapter')}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-light btn-sm"
                          style={{ color: '#dc2626' }}
                          onClick={() => void handleDeleteChapter(ch.id)}
                          title={tr('Xóa chương', 'Delete Chapter')}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Lessons List inside Chapter */}
                    {chLessons.length === 0 ? (
                      <div style={{ padding: '24px 22px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                        {tr('Chưa có bài giảng nào trong chương này.', 'No lessons in this chapter yet.')}{' '}
                        <button
                          type="button"
                          onClick={() => openAddLesson(ch.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          {tr('+ Thêm bài giảng ngay', '+ Add a lesson now')}
                        </button>
                      </div>
                    ) : (
                      <div style={{ background: 'var(--bg-card)' }}>
                        {chLessons.map((lesson, idx) => {
                          const hasUploadedVideo = isVideoFileName(lesson.fileName);
                          const embed = lesson.resourceUrl ? getVideoEmbedInfo(lesson.resourceUrl) : null;
                          const canPreviewVideo =
                            lesson.type === 'VIDEO' && (hasUploadedVideo || (embed && (embed.kind === 'iframe' || embed.kind === 'video')));
                          const isPreviewOpen = previewLessonId === lesson.id;

                          return (
                            <div
                              key={lesson.id}
                              style={{
                                borderBottom: idx < chLessons.length - 1 ? '1px solid var(--border-color)' : 'none',
                                padding: '14px 22px 14px 28px'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '240px' }}>
                                  <span
                                    style={{
                                      width: '30px',
                                      height: '30px',
                                      borderRadius: '8px',
                                      background: 'var(--primary-light)',
                                      color: 'var(--primary)',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontWeight: 800,
                                      fontSize: '12.5px',
                                      flexShrink: 0
                                    }}
                                  >
                                    {idx + 1}
                                  </span>
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-main)', marginBottom: '3px' }}>
                                      {localizeText(lesson.title)}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '12px' }}>
                                      <span className="badge-pill" style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', border: '1px solid var(--border-color)', fontSize: '11px' }}>
                                        {lesson.type}
                                      </span>
                                      {lesson.durationMin > 0 && (
                                        <span style={{ color: 'var(--text-muted)' }}>{lesson.durationMin} {tr('phút', 'min')}</span>
                                      )}
                                      {lesson.isPreview && (
                                        <span className="badge-pill" style={{ background: 'var(--badge-blue-bg)', color: 'var(--badge-blue-text)', fontSize: '11px' }}>
                                          {tr('Học thử', 'Free Preview')}
                                        </span>
                                      )}
                                      {hasUploadedVideo ? (
                                        <span className="badge-pill" style={{ background: 'var(--badge-green-bg)', color: 'var(--badge-green-text)', fontSize: '11px' }}>
                                          ✓ Video MP4 ({lesson.fileName})
                                        </span>
                                      ) : lesson.resourceUrl ? (
                                        <span className="badge-pill" style={{ background: 'var(--badge-green-bg)', color: 'var(--badge-green-text)', fontSize: '11px' }}>
                                          ✓ {embed?.platform || 'URL'}
                                        </span>
                                      ) : lesson.fileName ? (
                                        <span className="badge-pill" style={{ background: 'var(--badge-blue-bg)', color: 'var(--badge-blue-text)', fontSize: '11px' }}>
                                          <FileText size={11} /> {lesson.fileName}
                                        </span>
                                      ) : lesson.type === 'VIDEO' ? (
                                        <span className="badge-pill" style={{ background: 'var(--badge-amber-bg)', color: 'var(--badge-amber-text)', fontSize: '11px' }}>
                                          {tr('Chưa gắn video', 'No video yet')}
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                  {canPreviewVideo && (
                                    <button
                                      type="button"
                                      className={`btn btn-sm ${isPreviewOpen ? 'btn-primary' : 'btn-light'}`}
                                      onClick={() => setPreviewLessonId(isPreviewOpen ? null : lesson.id)}
                                    >
                                      <PlayCircle size={13} /> {isPreviewOpen ? tr('Ẩn video', 'Hide Video') : tr('Xem video', 'Preview')}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="btn btn-outline-primary btn-sm"
                                    onClick={() => void openEditLesson(ch.id, lesson)}
                                  >
                                    <Edit3 size={13} /> {tr('Sửa / Gắn Video', 'Edit / Video')}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-light btn-sm"
                                    style={{ color: '#dc2626' }}
                                    onClick={() => void handleDeleteLesson(lesson.id)}
                                    title={tr('Xóa bài giảng', 'Delete Lesson')}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>

                              {/* Inline Video Preview */}
                              {isPreviewOpen && canPreviewVideo && (
                                <div style={{ marginTop: '12px', maxWidth: '640px' }}>
                                  {hasUploadedVideo ? (
                                    <video
                                      controls
                                      src={api.student.lessonFileUrl(lesson.id)}
                                      style={{ width: '100%', maxHeight: '320px', borderRadius: '10px', background: '#000' }}
                                    />
                                  ) : embed?.kind === 'iframe' ? (
                                    <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: '10px', overflow: 'hidden', background: '#000' }}>
                                      <iframe
                                        src={embed.embedUrl}
                                        title={lesson.title}
                                        allowFullScreen
                                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                                      />
                                    </div>
                                  ) : embed?.kind === 'video' ? (
                                    <video
                                      controls
                                      src={embed.src}
                                      style={{ width: '100%', maxHeight: '320px', borderRadius: '10px', background: '#000' }}
                                    />
                                  ) : null}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Add / Edit Lesson & Video Modal */}
      {lessonModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '660px', maxHeight: '92vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Video size={18} color="var(--primary)" />
                {lessonModal.mode === 'add'
                  ? tr('Thêm bài giảng & Video mới', 'Add New Lesson & Video')
                  : tr('Cập nhật bài giảng & Video', 'Update Lesson & Video')}
              </h3>
              <button type="button" onClick={() => setLessonModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveLesson}>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">{tr('Thuộc chương', 'Chapter')}</label>
                    <select
                      className="form-control"
                      value={lessonForm.chapterId}
                      disabled={lessonModal.mode === 'edit'}
                      onChange={(e) => setLessonForm({ ...lessonForm, chapterId: e.target.value })}
                    >
                      {chapterDetails.map((ch) => (
                        <option key={ch.id} value={String(ch.id)}>
                          {tr('Chương', 'Chapter')} {ch.position}: {localizeText(ch.title)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Loại bài giảng', 'Lesson Type')}</label>
                    <select
                      className="form-control"
                      value={lessonForm.type}
                      onChange={(e) => {
                        setPendingFile(null);
                        setLessonForm({ ...lessonForm, type: e.target.value });
                      }}
                    >
                      <option value="VIDEO">{tr('Video bài giảng', 'VIDEO')}</option>
                      <option value="LINK">{tr('Link tài nguyên', 'LINK')}</option>
                      <option value="DOCUMENT">{tr('Tài liệu (PDF/Slide)', 'DOCUMENT')}</option>
                      <option value="TEXT">{tr('Bài đọc (Text)', 'TEXT')}</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">{tr('Tên bài giảng', 'Lesson Title')}</label>
                    <input
                      type="text"
                      className="form-control"
                      value={lessonForm.title}
                      onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Thời lượng (phút)', 'Duration (min)')}</label>
                    <input
                      type="number"
                      min={0}
                      className="form-control"
                      value={lessonForm.durationMin}
                      onChange={(e) => setLessonForm({ ...lessonForm, durationMin: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Quyền xem', 'Access')}</label>
                    <select
                      className="form-control"
                      value={lessonForm.isPreview}
                      onChange={(e) => setLessonForm({ ...lessonForm, isPreview: e.target.value })}
                    >
                      <option value={0}>{tr('Đã mua khóa', 'Enrolled')}</option>
                      <option value={1}>{tr('Học thử miễn phí', 'Free Preview')}</option>
                    </select>
                  </div>
                </div>

                {(lessonForm.type === 'VIDEO' || lessonForm.type === 'LINK') && (
                  <div className="form-group">
                    <label className="form-label">
                      {lessonForm.type === 'VIDEO'
                        ? tr('Link Video (YouTube, Google Drive, Vimeo hoặc .mp4)', 'Video URL (YouTube, Google Drive, Vimeo, or .mp4)')
                        : tr('Đường dẫn tài nguyên (https://...)', 'Resource URL (https://...)')}
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="https://www.youtube.com/watch?v=... hoặc https://drive.google.com/file/d/.../view"
                      value={lessonForm.resourceUrl}
                      onChange={(e) => setLessonForm({ ...lessonForm, resourceUrl: e.target.value })}
                    />
                    {detectedEmbed && (
                      <div style={{ marginTop: '10px' }}>
                        <div style={{ fontSize: '12px', color: 'var(--badge-green-text)', fontWeight: 700, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <CheckCircle2 size={14} /> {tr('Xem trước:', 'Preview:')} ({detectedEmbed.platform})
                        </div>
                        {detectedEmbed.kind === 'iframe' ? (
                          <div style={{ position: 'relative', paddingTop: '50%', borderRadius: '8px', overflow: 'hidden', background: '#000' }}>
                            <iframe src={detectedEmbed.embedUrl} title="Preview" allowFullScreen style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
                          </div>
                        ) : detectedEmbed.kind === 'video' ? (
                          <video controls src={detectedEmbed.src} style={{ width: '100%', maxHeight: '220px', borderRadius: '8px', background: '#000' }} />
                        ) : (
                          <a href={detectedEmbed.href} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12.5px', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <ExternalLink size={13} /> {detectedEmbed.href}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {isLive && (lessonForm.type === 'VIDEO' || lessonForm.type === 'DOCUMENT') && (
                  <div className="form-group" style={{ padding: '12px 14px', borderRadius: '8px', border: '1px dashed var(--border-color)', background: 'var(--bg-subtle)' }}>
                    <label className="form-label" style={{ marginBottom: '6px' }}>
                      {lessonForm.type === 'VIDEO'
                        ? tr('Hoặc tải file Video từ máy tính (.mp4 / .webm, tối đa 100MB)', 'Or upload a Video file from computer (.mp4 / .webm, max 100MB)')
                        : tr('Tải tệp tài liệu (.pdf, .docx, .pptx)', 'Upload document file (.pdf, .docx, .pptx)')}
                    </label>
                    <input
                      type="file"
                      accept={lessonForm.type === 'VIDEO' ? '.mp4,.webm,video/mp4,video/webm' : '.pdf,.docx,.pptx'}
                      onChange={(e) => setPendingFile(e.target.files?.[0] || null)}
                      style={{ fontSize: '13px' }}
                    />
                    {pendingFile ? (
                      <div style={{ fontSize: '12px', color: 'var(--primary)', marginTop: '6px', fontWeight: 600 }}>
                        ✓ {pendingFile.name} ({Math.round(pendingFile.size / 1024)} KB)
                      </div>
                    ) : lessonForm.fileName ? (
                      <div style={{ fontSize: '12px', color: 'var(--badge-green-text)', marginTop: '6px', fontWeight: 600 }}>
                        ✓ {tr('Tệp hiện tại:', 'Current file:')} {lessonForm.fileName}
                      </div>
                    ) : null}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">{tr('Nội dung / Ghi chú bài giảng', 'Lesson Content / Notes')}</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    value={lessonForm.content}
                    onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                    placeholder={tr('Mô tả tóm tắt nội dung bài học hoặc ghi chú cho học viên...', 'Summary or notes for students...')}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setLessonModal(null)}>
                  {tr('Hủy', 'Cancel')}
                </button>
                <button type="submit" disabled={savingLesson} className="btn btn-primary">
                  <Video size={15} /> {savingLesson ? tr('Đang lưu...', 'Saving...') : tr('Lưu bài giảng', 'Save Lesson')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Chapter Modal */}
      {chapterModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
                {chapterModal.mode === 'add' ? tr('Thêm Chương mới', 'Add New Chapter') : tr('Cập nhật Chương', 'Update Chapter')}
              </h3>
              <button type="button" onClick={() => setChapterModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveChapter}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">{tr('Tên chương', 'Chapter Title')}</label>
                  <input type="text" className="form-control" value={chapterName} onChange={(e) => setChapterName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{tr('Mô tả ngắn', 'Chapter Description')}</label>
                  <textarea rows={3} className="form-control" value={chapterDesc} onChange={(e) => setChapterDesc(e.target.value)} />
                </div>
                {isLive && (
                  <div className="form-group">
                    <label className="form-label">{tr('Trạng thái', 'Status')}</label>
                    <select className="form-control" value={chapterStatus} onChange={(e) => setChapterStatus(e.target.value)}>
                      <option value="PUBLISHED">{tr('Công khai', 'PUBLISHED')}</option>
                      <option value="DRAFT">{tr('Bản nháp', 'DRAFT')}</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setChapterModal(null)}>
                  {tr('Hủy', 'Cancel')}
                </button>
                <button type="submit" className="btn btn-primary">
                  {tr('Lưu chương', 'Save Chapter')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enrolled Students Modal */}
      {studentsModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
                {tr('Học viên đã đăng ký —', 'Enrolled Students —')} {localizeText(courseInfo?.title || '')}
              </h3>
              <button type="button" onClick={() => setStudentsModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th style={{ textAlign: 'left' }}>{tr('HỌ VÀ TÊN', 'FULL NAME')}</th>
                    <th style={{ textAlign: 'left' }}>EMAIL</th>
                    <th>{tr('HÌNH THỨC ĐĂNG KÝ', 'ENROLLMENT')}</th>
                    <th>{tr('TIẾN ĐỘ HỌC', 'PROGRESS')}</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '24px', color: 'var(--text-muted)' }}>
                        {tr('Chưa có học viên nào đăng ký khóa này.', 'No enrolled students yet.')}
                      </td>
                    </tr>
                  ) : (
                    students.map((stu, idx) => (
                      <tr key={stu.id || idx}>
                        <td>{idx + 1}</td>
                        <td style={{ textAlign: 'left', fontWeight: 600 }}>{stu.fullName}</td>
                        <td style={{ textAlign: 'left' }}>{stu.email}</td>
                        <td>
                          <span
                            className="badge-pill"
                            style={{
                              background: stu.source === 'CLASS' ? 'var(--class-soft)' : 'var(--primary-light)',
                              color: stu.source === 'CLASS' ? 'var(--class-accent)' : 'var(--primary)',
                              fontSize: '11.5px'
                            }}
                          >
                            {stu.source === 'CLASS' ? tr('Qua lớp lộ trình', 'Via Class Track') : tr('Đăng ký trực tiếp', 'Direct Course')}
                          </span>
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--badge-green-text)' }}>
                          {typeof stu.percent === 'number' ? `${stu.percent}% (${stu.completedLessons || 0} ${tr('bài', 'lessons')})` : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={() => setStudentsModal(false)}>
                {tr('Đóng', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </InstructorShell>
  );
}
