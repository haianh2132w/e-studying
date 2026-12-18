import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Trash2,
  Upload,
  ArrowLeft,
  X,
  FileSpreadsheet,
  Download,
  Video,
  ExternalLink,
  FileText,
  PlayCircle
} from 'lucide-react';
import InstructorShell from '../../components/layout/InstructorShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { getVideoEmbedInfo, normalizeExternalUrl, isVideoFileName } from '../../utils/videoEmbed';

export function InstructorChapterDetailsPage() {
  const { chapterId } = useParams();
  const { isLive, chapters, lessons, setLessons, quizzes, setQuizzes, notify, addAuditLog } = useApp();
  const { tr, localizeText } = useLanguage();
  const [liveChapter, setLiveChapter] = useState(null);
  const quizFileRef = useRef(null);
  const docFileRef = useRef(null);
  const videoFileRef = useRef(null);
  const [uploadTargetLessonId, setUploadTargetLessonId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadLiveChapter = useCallback(async () => {
    if (!isLive || !chapterId) return;
    try {
      const res = await api.instructor.getChapter(Number(chapterId));
      setLiveChapter(res);
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, chapterId, notify]);

  useEffect(() => {
    void loadLiveChapter();
  }, [loadLiveChapter]);

  const fallbackChapter = chapters.find((c) => Number(c.chapter_id) === Number(chapterId)) || chapters[0];
  const chapter = isLive && liveChapter
    ? {
        chapter_id: liveChapter.id,
        course_id: liveChapter.courseId,
        chapter_name: localizeText(liveChapter.title),
        description: localizeText(liveChapter.description || '')
      }
    : fallbackChapter;

  const chLessons = isLive && liveChapter
    ? (liveChapter.lessons || []).map((l) => ({
        lesson_id: l.id,
        rawTitle: l.title,
        lesson_name: localizeText(l.title),
        lesson_type: l.type,
        resourceUrl: l.resourceUrl || '',
        fileName: l.fileName || '',
        duration: l.durationMin,
        order_index: l.position,
        is_preview: l.isPreview ? 1 : 0,
        statusRaw: l.status
      }))
    : chapter
    ? lessons.filter((l) => Number(l.chapter_id) === Number(chapter.chapter_id)).sort((a, b) => a.order_index - b.order_index)
    : [];

  const chQuizzes = isLive && liveChapter
    ? (liveChapter.quizzes || []).map((q) => ({
        quiz_id: q.id,
        title: localizeText(q.title),
        description: q.status,
        questionsCount: q.questionsCount
      }))
    : chapter
    ? quizzes.filter((q) => Number(q.chapter_id) === Number(chapter.chapter_id))
    : [];

  const [lessonModal, setLessonModal] = useState(null);
  const [savingLesson, setSavingLesson] = useState(false);
  const [pendingUploadFile, setPendingUploadFile] = useState(null);
  const [lessonForm, setLessonForm] = useState({
    lesson_name: '',
    type: 'VIDEO',
    duration: 15,
    video_url: '',
    fileName: '',
    content: '',
    is_preview: 1,
    status: 'PUBLISHED'
  });

  const [quizModal, setQuizModal] = useState(false);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDesc, setQuizDesc] = useState('');
  const [questions, setQuestions] = useState([
    {
      question_id: Date.now(),
      content: 'What is the time complexity of binary search on a sorted array?',
      answers: [
        { content: 'O(log n)', isCorrect: true },
        { content: 'O(n^2)', isCorrect: false },
        { content: 'O(n!)', isCorrect: false },
        { content: 'O(1)', isCorrect: false }
      ]
    }
  ]);

  const openAddLesson = (presetType = 'VIDEO') => {
    setPendingUploadFile(null);
    setLessonForm({
      lesson_name: `${tr('Bài', 'Lesson')} ${chLessons.length + 1}`,
      type: presetType,
      duration: 15,
      video_url: '',
      fileName: '',
      content: '',
      is_preview: 0,
      status: 'PUBLISHED'
    });
    setLessonModal({ mode: 'add' });
  };

  const openEditLesson = async (l) => {
    let detail = l;
    if (isLive) {
      try {
        const res = await api.instructor.getLesson(l.lesson_id);
        detail = {
          lesson_id: res.id,
          lesson_name: res.title,
          type: res.type,
          duration: res.durationMin,
          video_url: res.resourceUrl || '',
          fileName: res.fileName || '',
          content: res.content || '',
          is_preview: res.isPreview ? 1 : 0,
          status: res.status
        };
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }
    setPendingUploadFile(null);
    setLessonForm({
      lesson_name: detail.lesson_name,
      type: detail.type || 'VIDEO',
      duration: detail.duration || 10,
      video_url: detail.video_url || '',
      fileName: detail.fileName || '',
      content: detail.content || '',
      is_preview: detail.is_preview ? 1 : 0,
      status: detail.status || 'PUBLISHED'
    });
    setLessonModal({ mode: 'edit', lesson: detail });
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    const normalizedUrl = normalizeExternalUrl(lessonForm.video_url);

    if (lessonForm.type === 'LINK' && !normalizedUrl) {
      notify(tr('Vui lòng nhập đường dẫn (URL) cho bài học dạng Link.', 'Please enter a valid URL for a Link lesson.'), 'error');
      return;
    }
    if (
      lessonForm.type === 'VIDEO' &&
      !normalizedUrl &&
      !pendingUploadFile &&
      !lessonForm.fileName &&
      !lessonForm.content?.trim()
    ) {
      notify(
        tr('Vui lòng dán link video (YouTube/Google Drive/MP4) hoặc chọn file video (.mp4/.webm) để tải lên.', 'Please paste a video URL (YouTube/Google Drive/MP4) or choose a video file (.mp4/.webm) to upload.'),
        'error'
      );
      return;
    }

    if (isLive) {
      setSavingLesson(true);
      try {
        const payload = {
          title: lessonForm.lesson_name.trim(),
          type: lessonForm.type,
          content: lessonForm.content?.trim() || (pendingUploadFile && !normalizedUrl ? `<p>${lessonForm.lesson_name.trim()}</p>` : undefined),
          resourceUrl: normalizedUrl || (lessonModal.mode === 'edit' ? null : undefined),
          durationMin: Number(lessonForm.duration) || 0,
          isPreview: Boolean(Number(lessonForm.is_preview)),
          status: lessonForm.status
        };

        let savedLessonId;
        if (lessonModal.mode === 'add') {
          const created = await api.instructor.createLesson(chapter.chapter_id, payload);
          savedLessonId = created.id;
        } else {
          await api.instructor.updateLesson(lessonModal.lesson.lesson_id, payload);
          savedLessonId = lessonModal.lesson.lesson_id;
        }

        if (pendingUploadFile && savedLessonId && (lessonForm.type === 'VIDEO' || lessonForm.type === 'DOCUMENT')) {
          await api.instructor.uploadLessonFile(savedLessonId, pendingUploadFile);
        }

        notify(
          lessonModal.mode === 'add'
            ? tr('Đã thêm bài giảng thành công!', 'Lesson created successfully!')
            : tr('Đã cập nhật bài giảng thành công!', 'Lesson updated successfully!'),
          'success'
        );
        await loadLiveChapter();
        setPendingUploadFile(null);
        setLessonModal(null);
      } catch (err) {
        notify(err.message, 'error');
      } finally {
        setSavingLesson(false);
      }
      return;
    }

    if (lessonModal.mode === 'add') {
      const newLesson = {
        lesson_id: Math.max(5000, ...lessons.map((l) => l.lesson_id)) + 1,
        chapter_id: chapter.chapter_id,
        lesson_name: lessonForm.lesson_name,
        lesson_type: lessonForm.type,
        content: lessonForm.content,
        video_url: normalizedUrl,
        duration: Number(lessonForm.duration) || 15,
        order_index: chLessons.length + 1,
        is_preview: Number(lessonForm.is_preview),
        status: 1,
        resources: []
      };
      setLessons((prev) => [...prev, newLesson]);
      addAuditLog('FILE_VALIDATED', 'INFO', `Inserted Lesson #${newLesson.lesson_id}`);
      notify(tr('Đã lưu bài giảng!', 'Lesson saved!'), 'success');
    } else {
      setLessons((prev) =>
        prev.map((l) =>
          l.lesson_id === lessonModal.lesson.lesson_id
            ? {
                ...l,
                lesson_name: lessonForm.lesson_name,
                duration: Number(lessonForm.duration),
                video_url: normalizedUrl,
                content: lessonForm.content,
                is_preview: Number(lessonForm.is_preview)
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
        await loadLiveChapter();
        notify(tr('Đã xóa bài giảng.', 'Lesson deleted.'), 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setLessons((prev) => prev.filter((item) => item.lesson_id !== lessonId));
    notify(tr('Đã xóa bài giảng.', 'Lesson deleted.'), 'info');
  };

  const handleQuickUploadFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !uploadTargetLessonId) return;
    setUploading(true);
    try {
      const res = await api.instructor.uploadLessonFile(uploadTargetLessonId, file);
      notify(
        `${tr('Đã tải tệp lên:', 'File uploaded:')} ${res.fileName} (${Math.round(res.size / 1024)} KB)`,
        'success'
      );
      await loadLiveChapter();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    if (isLive) {
      try {
        const created = await api.instructor.createQuiz(chapter.chapter_id, {
          title: quizTitle || tr('Bài kiểm tra chương', 'Chapter Quiz'),
          instructions: quizDesc || undefined
        });
        for (const q of questions) {
          await api.instructor.addQuestion(created.id, {
            content: q.content,
            answers: q.answers.map((a) => ({ content: a.content, isCorrect: Boolean(a.isCorrect ?? a.is_correct) }))
          });
        }
        await api.instructor.updateQuiz(created.id, { status: 'PUBLISHED' });
        await loadLiveChapter();
        setQuizModal(false);
        notify(tr('Đã tạo và xuất bản bài kiểm tra!', 'Quiz created and published successfully!'), 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    const newQuiz = {
      quiz_id: Math.max(10, ...quizzes.map((q) => q.quiz_id)) + 1,
      chapter_id: chapter.chapter_id,
      course_id: chapter.course_id,
      title: quizTitle || 'Quiz: Chapter Assessment',
      description: quizDesc || 'Practice MCQ assessment.',
      questions: questions.map((q) => ({
        ...q,
        answers: q.answers.map((a, idx) => ({ answer_id: idx + 1, content: a.content, is_correct: Boolean(a.isCorrect) }))
      }))
    };
    setQuizzes((prev) => [...prev, newQuiz]);
    setQuizModal(false);
    notify(tr('Đã lưu bài kiểm tra mới!', 'New Quiz saved!'), 'success');
  };

  const handleImportQuizFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (isLive) {
      try {
        await api.instructor.importQuiz(chapter.chapter_id, `Imported Quiz (${file.name})`, 'Imported from Excel', file);
        await loadLiveChapter();
        notify(tr('Đã nhập quiz từ tệp .xlsx thành công!', 'Quiz imported from .xlsx successfully!'), 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
    }
  };

  const detectedEmbed = lessonForm.video_url ? getVideoEmbedInfo(lessonForm.video_url) : null;

  if (!chapter) {
    return (
      <InstructorShell>
        <Link to="/instructor/courses" style={{ color: '#0066ff', fontWeight: 600, fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
          <ArrowLeft size={16} /> {tr('Quay lại Danh sách Khóa học', 'Back to Course List')}
        </Link>
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {tr('Đang tải chi tiết chương...', 'Loading chapter details...')}
        </div>
      </InstructorShell>
    );
  }

  return (
    <InstructorShell>
      <Link
        to={chapter.course_id ? `/instructor/course/${chapter.course_id}` : '/instructor/courses'}
        style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}
      >
        <ArrowLeft size={16} /> {tr('Quay lại Danh sách bài giảng của khóa', 'Back to Course Lessons')}
      </Link>

      <input ref={docFileRef} type="file" accept=".pdf,.docx,.pptx" style={{ display: 'none' }} onChange={handleQuickUploadFile} />
      <input ref={videoFileRef} type="file" accept=".mp4,.webm,video/mp4,video/webm" style={{ display: 'none' }} onChange={handleQuickUploadFile} />
      <input ref={quizFileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportQuizFile} />

      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span className="badge-pill badge-active" style={{ marginBottom: '8px' }}>{tr('Chương học', 'Chapter')}</span>
            <h1 style={{ fontSize: '25px', fontWeight: 800 }}>{chapter.chapter_name}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>{chapter.description}</p>
          </div>
          <div style={{ display: 'flex', gap: '16px', textAlign: 'center' }}>
            <div style={{ background: 'var(--primary-light)', padding: '12px 18px', borderRadius: '8px' }}>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#0066ff' }}>{chLessons.length}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Tổng bài giảng', 'Total Lessons')}</div>
            </div>
            <div style={{ background: '#fef3c7', padding: '12px 18px', borderRadius: '8px' }}>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#d97706' }}>{chQuizzes.length}</div>
              <div style={{ fontSize: '12px', color: '#78350f' }}>{tr('Bài kiểm tra', 'Chapter Quizzes')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <h2 style={{ fontSize: '19px', fontWeight: 800, color: '#0066ff' }}>
            📹 {tr('Danh sách Bài giảng, Video & Link', 'Chapter Lessons, Videos & Links')}
          </h2>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openAddLesson('VIDEO')}>
              <Video size={15} /> {tr('Thêm Video bài giảng', 'Add Video Lesson')}
            </button>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => openAddLesson('LINK')}>
              <ExternalLink size={15} /> {tr('Thêm Link tài nguyên', 'Add External Link')}
            </button>
            <button type="button" className="btn btn-light btn-sm" onClick={() => openAddLesson('DOCUMENT')}>
              <FileText size={15} /> {tr('Thêm Tài liệu', 'Add Document')}
            </button>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th style={{ textAlign: 'left' }}>{tr('TÊN BÀI GIẢNG', 'LESSON NAME')}</th>
              <th>{tr('LOẠI', 'TYPE')}</th>
              <th style={{ textAlign: 'left' }}>{tr('VIDEO / LINK / TỆP', 'VIDEO / LINK / FILE')}</th>
              <th>{tr('THỜI LƯỢNG', 'DURATION')}</th>
              <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
              <th>{tr('THAO TÁC', 'ACTIONS')}</th>
            </tr>
          </thead>
          <tbody>
            {chLessons.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '28px', color: 'var(--text-muted)' }}>
                  {tr('Chưa có bài giảng nào. Bấm "Thêm Video bài giảng" hoặc "Thêm Link tài nguyên" ở trên.', 'No lessons yet. Click "Add Video Lesson" or "Add External Link" above.')}
                </td>
              </tr>
            ) : (
              chLessons.map((l) => {
                const embed = l.resourceUrl ? getVideoEmbedInfo(l.resourceUrl) : null;
                return (
                  <tr key={l.lesson_id}>
                    <td>#{l.order_index}</td>
                    <td style={{ textAlign: 'left', fontWeight: 700 }}>
                      <div>{l.lesson_name}</div>
                      {l.is_preview ? (
                        <span style={{ fontSize: '11px', color: '#0284c7', fontWeight: 600 }}>
                          {tr('Cho xem thử miễn phí', 'Free Preview')}
                        </span>
                      ) : null}
                    </td>
                    <td>
                      <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>
                        {l.lesson_type || 'VIDEO'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'left', fontSize: '12.5px', maxWidth: '240px' }}>
                      {l.fileName && (
                        <div style={{ color: '#16a34a', fontWeight: 600, marginBottom: '2px' }}>
                          {isVideoFileName(l.fileName) ? '🎬' : '📎'} {l.fileName}
                        </div>
                      )}
                      {l.resourceUrl ? (
                        <a
                          href={l.resourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#0066ff', display: 'inline-flex', alignItems: 'center', gap: '4px', wordBreak: 'break-all' }}
                        >
                          <ExternalLink size={12} />
                          {embed?.platform ? `[${embed.platform}] ` : ''}
                          {l.resourceUrl.length > 36 ? `${l.resourceUrl.slice(0, 36)}...` : l.resourceUrl}
                        </a>
                      ) : !l.fileName ? (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      ) : null}
                    </td>
                    <td>{l.duration} {tr('phút', 'min')}</td>
                    <td>
                      <span className={`badge-pill ${l.statusRaw === 'DRAFT' ? 'badge-inactive' : 'badge-active'}`}>
                        {l.statusRaw === 'DRAFT' ? tr('Nháp', 'DRAFT') : tr('Công khai', 'PUBLISHED')}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {isLive && l.lesson_type === 'VIDEO' && (
                          <button
                            type="button"
                            className="btn btn-light btn-sm"
                            disabled={uploading}
                            title={tr('Tải lên file video (.mp4 / .webm)', 'Upload video file (.mp4 / .webm)')}
                            onClick={() => {
                              setUploadTargetLessonId(l.lesson_id);
                              videoFileRef.current?.click();
                            }}
                          >
                            <Upload size={13} /> {tr('Tải Video', 'Video')}
                          </button>
                        )}
                        {isLive && l.lesson_type === 'DOCUMENT' && (
                          <button
                            type="button"
                            className="btn btn-light btn-sm"
                            disabled={uploading}
                            title={tr('Tải tài liệu (.pdf / .docx / .pptx)', 'Upload PDF/DOCX/PPTX')}
                            onClick={() => {
                              setUploadTargetLessonId(l.lesson_id);
                              docFileRef.current?.click();
                            }}
                          >
                            <Upload size={13} /> {tr('Tệp', 'File')}
                          </button>
                        )}
                        <Link
                          to={`/learn/${chapter.course_id}?lesson=${l.lesson_id}`}
                          className="btn btn-outline-primary btn-sm"
                          title={tr('Xem trước bài giảng', 'Preview lesson')}
                        >
                          <PlayCircle size={13} />
                        </Link>
                        <div className="action-btn-group">
                          <button type="button" className="action-icon-btn edit" onClick={() => openEditLesson(l)} title={tr('Chỉnh sửa', 'Edit')}>
                            <Edit3 size={14} />
                          </button>
                          <button type="button" className="action-icon-btn delete" onClick={() => handleDeleteLesson(l.lesson_id)} title={tr('Xóa', 'Delete')}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Quizzes */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <h2 style={{ fontSize: '19px', fontWeight: 800, color: '#d97706' }}>
            ❓ {tr('Bài kiểm tra & Trắc nghiệm chương', 'Chapter Assessments & Quizzes')}
          </h2>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {isLive && (
              <a href={api.instructor.templateUrl('quiz')} className="btn btn-light btn-sm">
                <Download size={14} /> {tr('Tệp mẫu .xlsx', 'Template .xlsx')}
              </a>
            )}
            <button
              type="button"
              className="btn btn-light btn-sm"
              onClick={() => {
                if (isLive) quizFileRef.current?.click();
                else notify('Imported demo quiz from .xlsx!', 'success');
              }}
            >
              <FileSpreadsheet size={15} color="#16a34a" /> {tr('Nhập Excel (.xlsx)', 'Import Quizzes (.xlsx)')}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setQuizTitle(`${tr('Kiểm tra', 'Quiz')}: ${chapter.chapter_name}`);
                setQuizDesc(tr('Bài kiểm tra ôn tập kiến thức chương.', 'Review assessment for chapter concepts.'));
                setQuizModal(true);
              }}
            >
              <Plus size={15} /> {tr('Thêm bài kiểm tra', 'Add New Quiz')}
            </button>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>{tr('TIÊU ĐỀ BÀI KIỂM TRA', 'QUIZ TITLE')}</th>
              <th>{tr('SỐ CÂU HỎI', 'QUESTIONS')}</th>
              <th>{tr('THAO TÁC', 'ACTIONS')}</th>
            </tr>
          </thead>
          <tbody>
            {chQuizzes.map((q) => (
              <tr key={q.quiz_id}>
                <td>#{q.quiz_id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{q.title}</td>
                <td>
                  <span className="badge-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
                    {q.questionsCount ?? q.questions?.length ?? 0} {tr('câu hỏi', 'Questions')}
                  </span>
                </td>
                <td>
                  <Link to={`/learn/${chapter.course_id}?quiz=${q.quiz_id}`} className="btn btn-outline-primary btn-sm">
                    {tr('Xem trước', 'Preview Quiz')}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Lesson Modal */}
      {lessonModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
                {lessonModal.mode === 'add'
                  ? tr('Thêm bài giảng mới', 'Add New Lesson')
                  : tr('Cập nhật bài giảng', 'Update Lesson Details')}
              </h3>
              <button type="button" onClick={() => setLessonModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveLesson}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">{tr('Tiêu đề bài giảng', 'Lesson Title')}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={lessonForm.lesson_name}
                    onChange={(e) => setLessonForm({ ...lessonForm, lesson_name: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label className="form-label">{tr('Loại bài giảng', 'Type')}</label>
                    <select
                      className="form-control"
                      value={lessonForm.type}
                      onChange={(e) => {
                        setPendingUploadFile(null);
                        setLessonForm({ ...lessonForm, type: e.target.value });
                      }}
                    >
                      <option value="VIDEO">{tr('Video bài giảng', 'VIDEO')}</option>
                      <option value="LINK">{tr('Đường dẫn (Link)', 'LINK')}</option>
                      <option value="DOCUMENT">{tr('Tài liệu (PDF/Doc)', 'DOCUMENT')}</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Thời lượng (phút)', 'Duration (min)')}</label>
                    <input
                      type="number"
                      min={0}
                      className="form-control"
                      value={lessonForm.duration}
                      onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Quyền xem', 'Access')}</label>
                    <select className="form-control" value={lessonForm.is_preview} onChange={(e) => setLessonForm({ ...lessonForm, is_preview: e.target.value })}>
                      <option value={1}>{tr('Xem thử miễn phí', 'Free Preview')}</option>
                      <option value={0}>{tr('Chỉ học viên đã mua', 'Enrolled Only')}</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Trạng thái', 'Status')}</label>
                    <select className="form-control" value={lessonForm.status} onChange={(e) => setLessonForm({ ...lessonForm, status: e.target.value })}>
                      <option value="PUBLISHED">{tr('Công khai', 'PUBLISHED')}</option>
                      <option value="DRAFT">{tr('Bản nháp', 'DRAFT')}</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {lessonForm.type === 'VIDEO'
                      ? tr('Link Video (YouTube, Google Drive, Vimeo hoặc .mp4)', 'Video URL (YouTube, Google Drive, Vimeo, or .mp4)')
                      : lessonForm.type === 'LINK'
                        ? tr('Đường dẫn liên kết (https://...)', 'External Resource URL (https://...)')
                        : tr('Link tài liệu online (tùy chọn)', 'External Document URL (optional)')}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={
                      lessonForm.type === 'VIDEO'
                        ? 'https://www.youtube.com/watch?v=... hoặc https://drive.google.com/file/d/.../view'
                        : 'https://...'
                    }
                    value={lessonForm.video_url}
                    onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                  />
                  {detectedEmbed && (
                    <div style={{ fontSize: '12px', color: '#16a34a', marginTop: '5px', fontWeight: 600 }}>
                      ✓ {tr('Đã nhận diện định dạng:', 'Detected format:')} {detectedEmbed.platform}
                    </div>
                  )}
                </div>

                {isLive && (lessonForm.type === 'VIDEO' || lessonForm.type === 'DOCUMENT') && (
                  <div
                    className="form-group"
                    style={{
                      padding: '12px 14px',
                      borderRadius: '8px',
                      border: '1px dashed var(--border-color)',
                      background: 'rgba(148,163,184,0.06)'
                    }}
                  >
                    <label className="form-label" style={{ marginBottom: '6px' }}>
                      {lessonForm.type === 'VIDEO'
                        ? tr('Hoặc tải file Video trực tiếp từ máy tính (.mp4 / .webm, tối đa 100MB)', 'Or upload a Video file from your computer (.mp4 / .webm, max 100MB)')
                        : tr('Tải file Tài liệu từ máy tính (.pdf / .docx / .pptx, tối đa 20MB)', 'Upload a Document file (.pdf / .docx / .pptx, max 20MB)')}
                    </label>
                    <input
                      type="file"
                      accept={lessonForm.type === 'VIDEO' ? '.mp4,.webm,video/mp4,video/webm' : '.pdf,.docx,.pptx'}
                      onChange={(e) => setPendingUploadFile(e.target.files?.[0] || null)}
                      style={{ fontSize: '13px' }}
                    />
                    {pendingUploadFile && (
                      <div style={{ fontSize: '12.5px', color: '#0066ff', marginTop: '6px', fontWeight: 600 }}>
                        ✓ {tr('Đã chọn tệp:', 'Selected file:')} {pendingUploadFile.name} ({Math.round(pendingUploadFile.size / 1024)} KB)
                      </div>
                    )}
                    {!pendingUploadFile && lessonForm.fileName && (
                      <div style={{ fontSize: '12.5px', color: '#16a34a', marginTop: '6px', fontWeight: 600 }}>
                        📎 {tr('Tệp đang đính kèm:', 'Currently attached:')} {lessonForm.fileName}
                      </div>
                    )}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">{tr('Ghi chú / Nội dung bài giảng (tùy chọn)', 'Lesson Notes / HTML Content (optional)')}</label>
                  <textarea
                    rows={4}
                    className="form-control"
                    placeholder={tr('Tóm tắt kiến thức, link bài tập hoặc ghi chú cho học viên...', 'Summary, reading notes, or homework instructions...')}
                    value={lessonForm.content}
                    onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setLessonModal(null)}>
                  {tr('Hủy', 'Cancel')}
                </button>
                <button type="submit" disabled={savingLesson} className="btn btn-primary">
                  {savingLesson ? tr('Đang lưu...', 'Saving...') : tr('Lưu bài giảng', 'Save Lesson')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {quizModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{tr('Tạo Bài kiểm tra & Câu hỏi', 'Create Quiz & Dynamic Questions')}</h3>
              <button type="button" onClick={() => setQuizModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveQuiz}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">{tr('Tiêu đề bài kiểm tra', 'Quiz Title')}</label>
                  <input type="text" className="form-control" value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{tr('Hướng dẫn làm bài', 'Instructions')}</label>
                  <input type="text" className="form-control" value={quizDesc} onChange={(e) => setQuizDesc(e.target.value)} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 10px' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700 }}>{tr('Câu hỏi', 'Questions')} ({questions.length})</h4>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() =>
                      setQuestions((prev) => [
                        ...prev,
                        {
                          question_id: Date.now(),
                          content: tr('Câu hỏi trắc nghiệm mới...', 'New MCQ Question...'),
                          answers: [
                            { content: tr('Đáp án đúng A', 'Correct Option A'), isCorrect: true },
                            { content: tr('Đáp án B', 'Option B'), isCorrect: false },
                            { content: tr('Đáp án C', 'Option C'), isCorrect: false },
                            { content: tr('Đáp án D', 'Option D'), isCorrect: false }
                          ]
                        }
                      ])
                    }
                  >
                    + {tr('Thêm câu hỏi', 'Add Question')}
                  </button>
                </div>

                {questions.map((q, qIdx) => (
                  <div key={q.question_id} style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '10px' }}>
                    <label className="form-label">{tr('Câu hỏi', 'Question')} #{qIdx + 1}</label>
                    <input
                      type="text"
                      className="form-control"
                      value={q.content}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuestions((prev) => prev.map((item, idx) => (idx === qIdx ? { ...item, content: val } : item)));
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setQuizModal(false)}>
                  {tr('Hủy', 'Cancel')}
                </button>
                <button type="submit" className="btn btn-primary">
                  {tr('Lưu & Xuất bản Quiz', 'Save & Publish Quiz')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </InstructorShell>
  );
}
