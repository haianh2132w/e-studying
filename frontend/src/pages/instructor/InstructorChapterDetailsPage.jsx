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

export function InstructorChapterDetailsPage() {
  const { chapterId } = useParams();
  const { isLive, chapters, lessons, setLessons, quizzes, setQuizzes, notify, addAuditLog } = useApp();
  const [liveChapter, setLiveChapter] = useState(null);
  const quizFileRef = useRef(null);
  const docFileRef = useRef(null);
  const [docTargetLessonId, setDocTargetLessonId] = useState(null);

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
    ? { chapter_id: liveChapter.id, course_id: liveChapter.courseId, chapter_name: liveChapter.title, description: liveChapter.description || '' }
    : fallbackChapter;

  const chLessons = isLive && liveChapter
    ? (liveChapter.lessons || []).map((l) => ({
        lesson_id: l.id,
        lesson_name: l.title,
        lesson_type: l.type,
        duration: l.durationMin,
        order_index: l.position,
        is_preview: l.isPreview ? 1 : 0,
        statusRaw: l.status
      }))
    : lessons.filter((l) => Number(l.chapter_id) === Number(chapter.chapter_id)).sort((a, b) => a.order_index - b.order_index);

  const chQuizzes = isLive && liveChapter
    ? (liveChapter.quizzes || []).map((q) => ({
        quiz_id: q.id,
        title: q.title,
        description: q.status,
        questionsCount: q.questionsCount
      }))
    : quizzes.filter((q) => Number(q.chapter_id) === Number(chapter.chapter_id));

  const [lessonModal, setLessonModal] = useState(null);
  const [lessonForm, setLessonForm] = useState({
    lesson_name: '',
    type: 'VIDEO',
    duration: 15,
    video_url: 'https://example.com/video',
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

  const openAddLesson = () => {
    setLessonForm({
      lesson_name: `Lesson ${chLessons.length + 1}`,
      type: 'VIDEO',
      duration: 15,
      video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      content: '<p>Detailed lecture notes...</p>',
      is_preview: 1,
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
          content: res.content || '',
          is_preview: res.isPreview ? 1 : 0,
          status: res.status
        };
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }
    setLessonForm({
      lesson_name: detail.lesson_name,
      type: detail.type || 'VIDEO',
      duration: detail.duration || 10,
      video_url: detail.video_url || '',
      content: detail.content || '',
      is_preview: detail.is_preview ? 1 : 0,
      status: detail.status || 'PUBLISHED'
    });
    setLessonModal({ mode: 'edit', lesson: detail });
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    if (isLive) {
      try {
        const payload = {
          title: lessonForm.lesson_name.trim(),
          type: lessonForm.type,
          content: lessonForm.content || undefined,
          resourceUrl: lessonForm.video_url?.trim() || undefined,
          durationMin: Number(lessonForm.duration) || 0,
          isPreview: Boolean(Number(lessonForm.is_preview)),
          status: lessonForm.status
        };
        if (lessonModal.mode === 'add') {
          await api.instructor.createLesson(chapter.chapter_id, payload);
          notify('Lesson created successfully!', 'success');
        } else {
          await api.instructor.updateLesson(lessonModal.lesson.lesson_id, payload);
          notify('Lesson updated successfully!', 'success');
        }
        await loadLiveChapter();
        setLessonModal(null);
      } catch (err) {
        notify(err.message, 'error');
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
        video_url: lessonForm.video_url,
        duration: Number(lessonForm.duration) || 15,
        order_index: chLessons.length + 1,
        is_preview: Number(lessonForm.is_preview),
        status: 1,
        resources: []
      };
      setLessons((prev) => [...prev, newLesson]);
      addAuditLog('FILE_VALIDATED', 'INFO', `Inserted Lesson #${newLesson.lesson_id}`);
      notify('Lesson saved!', 'success');
    } else {
      setLessons((prev) =>
        prev.map((l) =>
          l.lesson_id === lessonModal.lesson.lesson_id
            ? { ...l, lesson_name: lessonForm.lesson_name, duration: Number(lessonForm.duration), video_url: lessonForm.video_url, content: lessonForm.content, is_preview: Number(lessonForm.is_preview) }
            : l
        )
      );
      notify('Lesson updated!', 'success');
    }
    setLessonModal(null);
  };

  const handleDeleteLesson = async (lessonId) => {
    if (isLive) {
      try {
        await api.instructor.deleteLesson(lessonId);
        await loadLiveChapter();
        notify('Lesson deleted.', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setLessons((prev) => prev.filter((item) => item.lesson_id !== lessonId));
    notify('Lesson deleted.', 'info');
  };

  const handleUploadDocFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !docTargetLessonId) return;
    try {
      const res = await api.instructor.uploadLessonFile(docTargetLessonId, file);
      notify(`Document attached: ${res.fileName} (${Math.round(res.size / 1024)} KB)`, 'success');
      await loadLiveChapter();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    if (isLive) {
      try {
        const created = await api.instructor.createQuiz(chapter.chapter_id, {
          title: quizTitle || 'Chapter Quiz',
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
        notify('Quiz created and published successfully!', 'success');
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
    notify('New Quiz saved!', 'success');
  };

  const handleImportQuizFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (isLive) {
      try {
        await api.instructor.importQuiz(chapter.chapter_id, `Imported Quiz (${file.name})`, 'Imported from Excel', file);
        await loadLiveChapter();
        notify('Quiz imported from .xlsx successfully!', 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
    }
  };

  return (
    <DashboardLayout mode="instructor">
      <Link to="/instructor/courses" style={{ color: '#0066ff', fontWeight: 600, fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
        <ArrowLeft size={16} /> Back to Course List
      </Link>

      <input ref={docFileRef} type="file" accept=".pdf,.docx,.pptx" style={{ display: 'none' }} onChange={handleUploadDocFile} />
      <input ref={quizFileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportQuizFile} />

      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span className="badge-pill badge-active" style={{ marginBottom: '8px' }}>Chapter</span>
            <h1 style={{ fontSize: '25px', fontWeight: 800 }}>{chapter.chapter_name}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>{chapter.description}</p>
          </div>
          <div style={{ display: 'flex', gap: '16px', textAlign: 'center' }}>
            <div style={{ background: 'var(--primary-light)', padding: '12px 18px', borderRadius: '8px' }}>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#0066ff' }}>{chLessons.length}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Lessons</div>
            </div>
            <div style={{ background: '#fef3c7', padding: '12px 18px', borderRadius: '8px' }}>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#d97706' }}>{chQuizzes.length}</div>
              <div style={{ fontSize: '12px', color: '#78350f' }}>Chapter Quizzes</div>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '19px', fontWeight: 800, color: '#0066ff' }}>📹 Chapter Lessons</h2>
          <button type="button" className="btn btn-primary btn-sm" onClick={openAddLesson}>
            <Plus size={15} /> Add New Lesson
          </button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ORDER</th>
              <th style={{ textAlign: 'left' }}>LESSON NAME</th>
              <th>TYPE</th>
              <th>DURATION</th>
              <th>PREVIEW</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {chLessons.map((l) => (
              <tr key={l.lesson_id}>
                <td>#{l.order_index}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{l.lesson_name}</td>
                <td><span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>{l.lesson_type || 'VIDEO'}</span></td>
                <td>{l.duration} min</td>
                <td>
                  <span className="badge-pill" style={{ background: l.is_preview ? '#e0f2fe' : '#f1f5f9', color: l.is_preview ? '#0284c7' : '#64748b' }}>
                    {l.is_preview ? 'Free Preview' : 'Enrolled Only'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                    {isLive && l.lesson_type === 'DOCUMENT' && (
                      <button
                        type="button"
                        className="btn btn-light btn-sm"
                        title="Upload PDF/DOCX/PPTX"
                        onClick={() => {
                          setDocTargetLessonId(l.lesson_id);
                          docFileRef.current?.click();
                        }}
                      >
                        <Upload size={13} /> File
                      </button>
                    )}
                    <div className="action-btn-group">
                      <button type="button" className="action-icon-btn edit" onClick={() => openEditLesson(l)}><Edit3 size={14} /></button>
                      <button type="button" className="action-icon-btn delete" onClick={() => handleDeleteLesson(l.lesson_id)}><Trash2 size={14} /></button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Quizzes */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <h2 style={{ fontSize: '19px', fontWeight: 800, color: '#d97706' }}>❓ Chapter Assessments &amp; Quizzes</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            {isLive && (
              <a href={api.instructor.templateUrl('quiz')} className="btn btn-light btn-sm">
                <Download size={14} /> Template .xlsx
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
              <FileSpreadsheet size={15} color="#16a34a" /> Import Quizzes (.xlsx)
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setQuizTitle(`Quiz: ${chapter.chapter_name}`);
                setQuizDesc('Review assessment for chapter concepts.');
                setQuizModal(true);
              }}
            >
              <Plus size={15} /> Add New Quiz
            </button>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>QUIZ TITLE</th>
              <th>QUESTIONS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {chQuizzes.map((q) => (
              <tr key={q.quiz_id}>
                <td>#{q.quiz_id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{q.title}</td>
                <td>
                  <span className="badge-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
                    {q.questionsCount ?? q.questions?.length ?? 0} Questions
                  </span>
                </td>
                <td>
                  <Link to={`/learn/${chapter.course_id}?quiz=${q.quiz_id}`} className="btn btn-outline-primary btn-sm">Preview Quiz</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {lessonModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{lessonModal.mode === 'add' ? 'Add New Lesson' : 'Update Lesson Details'}</h3>
              <button type="button" onClick={() => setLessonModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveLesson}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Lesson Title</label>
                  <input type="text" className="form-control" value={lessonForm.lesson_name} onChange={(e) => setLessonForm({ ...lessonForm, lesson_name: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select className="form-control" value={lessonForm.type} onChange={(e) => setLessonForm({ ...lessonForm, type: e.target.value })}>
                      <option value="VIDEO">VIDEO</option>
                      <option value="DOCUMENT">DOCUMENT</option>
                      <option value="LINK">LINK</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Duration (min)</label>
                    <input type="number" className="form-control" value={lessonForm.duration} onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Access</label>
                    <select className="form-control" value={lessonForm.is_preview} onChange={(e) => setLessonForm({ ...lessonForm, is_preview: e.target.value })}>
                      <option value={1}>Free Preview</option>
                      <option value={0}>Enrolled Only</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Resource / Video URL (http/https)</label>
                  <input type="text" className="form-control" value={lessonForm.video_url} onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Lesson HTML Content</label>
                  <textarea rows={4} className="form-control" value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setLessonModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Lesson</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {quizModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Create Quiz &amp; Dynamic Questions</h3>
              <button type="button" onClick={() => setQuizModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveQuiz}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Quiz Title</label>
                  <input type="text" className="form-control" value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Instructions</label>
                  <input type="text" className="form-control" value={quizDesc} onChange={(e) => setQuizDesc(e.target.value)} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 10px' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 700 }}>Questions ({questions.length})</h4>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() =>
                      setQuestions((prev) => [
                        ...prev,
                        {
                          question_id: Date.now(),
                          content: 'New MCQ Question...',
                          answers: [
                            { content: 'Correct Option A', isCorrect: true },
                            { content: 'Option B', isCorrect: false },
                            { content: 'Option C', isCorrect: false },
                            { content: 'Option D', isCorrect: false }
                          ]
                        }
                      ])
                    }
                  >
                    + Add Question
                  </button>
                </div>

                {questions.map((q, qIdx) => (
                  <div key={q.question_id} style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '10px' }}>
                    <label className="form-label">Question #{qIdx + 1}</label>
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
                <button type="button" className="btn btn-light" onClick={() => setQuizModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save &amp; Publish Quiz</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// Instructor Class List & Syllabus Management
