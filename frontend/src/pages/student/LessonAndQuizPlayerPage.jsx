import React, { useState, useRef, useEffect } from 'react';
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  QrCode,
  Landmark,
  CreditCard,
  Clock,
  Award,
  ArrowLeft,
  Video,
  Folder,
  HelpCircle,
  CheckCircle2,
  Download,
  UserCog,
  Image,
  Key,
  X,
  BookOpen,
  PlayCircle,
  ShieldCheck,
  Trash2,
  FileText,
  ExternalLink,
  Layers,
  Lock
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import FlashcardStudyPlayer from '../../components/common/FlashcardStudyPlayer';
import { useApp, formatVND, validatePasswordComplexity } from '../../context/AppContext';
import { sanitizeHtml, safeHttpUrl } from '../../utils/security';
import { api } from '../../services/api';
import { adaptCourse, adaptClass, adaptEnrollment, adaptUser, adaptFlashcardDeck } from '../../services/adapters';

export function LessonAndQuizPlayerPage() {
  const { courseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    isLive,
    currentUser,
    courses,
    chapters,
    lessons,
    quizzes,
    flashcardDecks,
    isLessonCompleted,
    markLessonComplete,
    getChapterCompletionInfo,
    getCourseCompletionInfo,
    getDeckUnlockInfo,
    notify
  } = useApp();

  const [liveCourse, setLiveCourse] = useState(null);
  const [liveLesson, setLiveLesson] = useState(null);
  const [liveQuiz, setLiveQuiz] = useState(null);
  const [liveProgress, setLiveProgress] = useState(null);
  const [liveDecks, setLiveDecks] = useState([]);
  const [activeFlashcardDeck, setActiveFlashcardDeck] = useState(null);
  const [lessonError, setLessonError] = useState('');

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    if (!isLive || !courseId) return;
    api.public.getCourse(Number(courseId)).then((res) => setLiveCourse(adaptCourse(res))).catch(() => {});
    api.student.courseProgress(Number(courseId)).then((res) => setLiveProgress(res)).catch(() => {});
    api.flashcards
      .list({ courseId: Number(courseId) })
      .then((res) => setLiveDecks((res.items || []).map(adaptFlashcardDeck)))
      .catch(() => {});
  }, [isLive, courseId]);

  const fallbackCourse = courses.find((c) => Number(c.course_id) === Number(courseId)) || courses[0];
  const course = isLive && liveCourse ? liveCourse : fallbackCourse;

  const courseChapters = isLive && liveCourse?.chapters
    ? liveCourse.chapters.map((ch) => ({
        chapter_id: ch.id,
        chapter_name: ch.title,
        lessons: (ch.lessons || []).map((l) => ({
          lesson_id: l.id,
          chapter_id: ch.id,
          lesson_name: l.title,
          lesson_type: l.type,
          duration: l.durationMin,
          is_preview: l.isPreview ? 1 : 0
        })),
        quizzes: (ch.quizzes || []).map((q) => ({
          quiz_id: q.id,
          chapter_id: ch.id,
          title: q.title
        }))
      }))
    : chapters
        .filter((ch) => Number(ch.course_id) === Number(course.course_id))
        .sort((a, b) => a.order_index - b.order_index)
        .map((ch) => ({
          ...ch,
          lessons: lessons.filter((l) => l.chapter_id === ch.chapter_id).sort((a, b) => a.order_index - b.order_index),
          quizzes: quizzes.filter((q) => q.chapter_id === ch.chapter_id)
        }));

  const courseLessons = courseChapters.flatMap((ch) => ch.lessons || []);
  const courseQuizzes = courseChapters.flatMap((ch) => ch.quizzes || []);

  const activeQuizId = searchParams.get('quiz') ? Number(searchParams.get('quiz')) : null;
  const activeLessonId = searchParams.get('lesson')
    ? Number(searchParams.get('lesson'))
    : courseLessons[0]?.lesson_id;

  // Fetch real lesson / quiz content from NestJS when Live
  useEffect(() => {
    if (!isLive) return;
    setLessonError('');
    if (activeQuizId) {
      setLiveLesson(null);
      api.student
        .getQuiz(activeQuizId)
        .then((res) => setLiveQuiz(res))
        .catch((err) => {
          setLiveQuiz(null);
          setLessonError(err.message);
        });
    } else if (activeLessonId) {
      setLiveQuiz(null);
      api.student
        .getLesson(activeLessonId)
        .then((res) => setLiveLesson(res))
        .catch((err) => {
          setLiveLesson(null);
          setLessonError(err.message);
        });
    }
  }, [isLive, activeLessonId, activeQuizId]);

  const activeLesson = isLive
    ? liveLesson
      ? {
          lesson_id: liveLesson.id,
          chapter_id: liveLesson.chapter?.id,
          lesson_name: liveLesson.title,
          lesson_type: liveLesson.type,
          content: liveLesson.content || '',
          video_url: liveLesson.resourceUrl || '',
          fileName: liveLesson.fileName || null,
          duration: liveLesson.durationMin
        }
      : null
    : courseLessons.find((l) => l.lesson_id === activeLessonId) || courseLessons[0];

  const activeQuiz = isLive
    ? liveQuiz
      ? {
          quiz_id: liveQuiz.id,
          title: liveQuiz.title,
          description: liveQuiz.instructions || '',
          questions: (liveQuiz.questions || []).map((q) => ({
            question_id: q.id,
            content: q.content,
            answers: (q.answers || []).map((a) => ({ answer_id: a.id, content: a.content }))
          }))
        }
      : null
    : activeQuizId
    ? courseQuizzes.find((q) => q.quiz_id === activeQuizId)
    : null;

  const activeChapter = courseChapters.find(
    (ch) => ch.chapter_id === (activeQuiz ? activeQuiz.chapter_id : activeLesson?.chapter_id)
  );

  const courseFlashcardDecks = isLive
    ? liveDecks
    : flashcardDecks.filter((d) => Number(d.course_id) === Number(course?.course_id));

  const isStaff = currentUser?.role === 'Admin' || currentUser?.role === 'Instructor';
  const demoProgress = getCourseCompletionInfo(course?.course_id);
  const effectiveProgress = isLive && liveProgress
    ? {
        completedCount: liveProgress.completedLessons,
        totalCount: liveProgress.totalLessons,
        percent: liveProgress.percent,
        isCompleted: liveProgress.totalLessons > 0 && liveProgress.completedLessons >= liveProgress.totalLessons
      }
    : demoProgress;

  const fullCourseMasteryDeck = (() => {
    const deckCards = courseFlashcardDecks.flatMap((d) => d.cards || []);
    const quizCards = courseQuizzes.flatMap((q) =>
      (q.questions || [])
        .map((question, idx) => {
          const correct = (question.answers || []).find((a) => a.is_correct);
          if (!correct) return null;
          return {
            card_id: `mastery_${course?.course_id}_${q.quiz_id}_${question.question_id}`,
            tag: `Quiz Q${idx + 1}`,
            front: question.content,
            back: `${correct.content}${question.explanation ? `\n\nExplanation: ${question.explanation}` : ''}`,
            hint: 'From course quiz assessment.'
          };
        })
        .filter(Boolean)
    );
    const allCards = [...deckCards, ...quizCards];
    if (allCards.length === 0) return null;
    return {
      deck_id: `mastery_course_${course?.course_id}`,
      title: `Full Course Mastery: ${course?.course_name}`,
      description: 'Combined final review deck unlocked at 100% course completion.',
      cards: allCards
    };
  })();

  const handleSelectLesson = (lessonId) => {
    setActiveFlashcardDeck(null);
    setQuizSubmitted(false);
    setQuizResult(null);
    setSelectedAnswers({});
    setSearchParams({ lesson: lessonId });
  };

  const handleSelectQuiz = (quizId) => {
    setActiveFlashcardDeck(null);
    setQuizSubmitted(false);
    setQuizResult(null);
    setSelectedAnswers({});
    setSearchParams({ quiz: quizId });
  };

  const handleStudyQuizAsFlashcards = () => {
    if (!activeQuiz?.questions?.length) return;

    const cards = activeQuiz.questions
      .map((q, idx) => {
        const liveRes = quizResult?.results?.find((r) => r.questionId === q.question_id);
        const correctAns = q.answers.find((a) =>
          isLive ? a.answer_id === liveRes?.correctAnswerId : a.is_correct
        );
        if (!correctAns) return null;
        return {
          card_id: `quiz_${activeQuiz.quiz_id}_${q.question_id}`,
          tag: `Q${idx + 1}`,
          front: q.content,
          back: `${correctAns.content}${q.explanation ? `\n\nExplanation: ${q.explanation}` : ''}`,
          hint: 'Review the core concept from this chapter.'
        };
      })
      .filter(Boolean);

    if (cards.length === 0) {
      notify('Submit the quiz first to unlock answer explanations as flashcards.', 'info');
      return;
    }

    setActiveFlashcardDeck({
      deck_id: `quiz_deck_${activeQuiz.quiz_id}`,
      title: `Flashcards: ${activeQuiz.title}`,
      description: 'Auto-generated study flashcards from this chapter quiz.',
      cards
    });
  };

  const handleMarkComplete = async () => {
    if (!activeLesson) return;
    if (isLive) {
      try {
        await api.student.completeLesson(activeLesson.lesson_id);
        const [prog, decksRes] = await Promise.all([
          api.student.courseProgress(Number(courseId)),
          api.flashcards.list({ courseId: Number(courseId) }).catch(() => ({ items: [] }))
        ]);
        setLiveProgress(prog);
        setLiveDecks((decksRes.items || []).map(adaptFlashcardDeck));
        notify('Lesson marked as completed!', 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    markLessonComplete(activeLesson.lesson_id, activeLesson.chapter_id, course.course_id);
    notify('Lesson marked as completed!', 'success');
  };

  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    if (isLive && activeQuiz) {
      try {
        const answersPayload = Object.entries(selectedAnswers).map(([qId, aId]) => ({
          questionId: Number(qId),
          answerId: Number(aId)
        }));
        const res = await api.student.submitQuiz(activeQuiz.quiz_id, answersPayload);
        setQuizResult(res);
        setQuizSubmitted(true);
        notify(`Quiz submitted! Score: ${res.score}/${res.total} (${res.percent}%)`, 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setQuizSubmitted(true);
    notify('Quiz submitted! Review your score and explanations below.', 'success');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-card)' }}>
      <div
        style={{
          background: '#0066ff',
          color: '#ffffff',
          height: '56px',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <Link
            to={`/public-course-details/${course.course_id}`}
            style={{
              border: '1px solid rgba(255,255,255,0.75)',
              borderRadius: '6px',
              padding: '5px 12px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <ArrowLeft size={14} /> Back to Course
          </Link>
          <span style={{ fontSize: '16.5px', fontWeight: 700 }}>{course.course_name}</span>
        </div>

        {effectiveProgress.totalCount > 0 && (
          <span className="badge-pill" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', fontSize: '12.5px' }}>
            Progress: {effectiveProgress.completedCount}/{effectiveProgress.totalCount} ({effectiveProgress.percent}%)
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', flex: 1 }}>
        <div style={{ padding: '28px 40px', overflowY: 'auto' }}>
          <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            <Link to={`/public-course-details/${course.course_id}`} style={{ color: '#0066ff' }}>
              {course.course_name}
            </Link>{' '}
            / <span style={{ color: '#0066ff' }}>{activeChapter?.chapter_name || 'Curriculum'}</span> /{' '}
            <span>{activeQuiz ? activeQuiz.title : activeLesson?.lesson_name || ''}</span>
          </div>

          {lessonError && (
            <div className="card" style={{ padding: '24px', borderColor: '#fecaca', color: '#dc2626', marginBottom: '20px' }}>
              <strong>Unable to open this content:</strong> {lessonError}
            </div>
          )}

          {activeFlashcardDeck ? (
            <FlashcardStudyPlayer
              deck={activeFlashcardDeck}
              compact
              onBack={() => setActiveFlashcardDeck(null)}
            />
          ) : !activeQuiz && activeLesson ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Video size={28} color="#0066ff" fill="#0066ff" />
                  <h1 style={{ fontSize: '26px', fontWeight: 800 }}>{activeLesson.lesson_name}</h1>
                </div>
                <button type="button" className="btn btn-success btn-sm" onClick={handleMarkComplete}>
                  <CheckCircle2 size={15} /> Mark as Completed
                </button>
              </div>

              {safeHttpUrl(activeLesson.video_url) && activeLesson.lesson_type !== 'DOCUMENT' && (
                <div
                  style={{
                    background: '#000000',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
                    marginBottom: '28px'
                  }}
                >
                  {safeHttpUrl(activeLesson.video_url).endsWith('.mp4') ? (
                    <video key={activeLesson.lesson_id} controls style={{ width: '100%', maxHeight: '480px', display: 'block' }} poster={course.thumbnail_url}>
                      <source src={safeHttpUrl(activeLesson.video_url)} type="video/mp4" />
                    </video>
                  ) : (
                    <div style={{ padding: '42px', textAlign: 'center', color: '#ffffff' }}>
                      <p style={{ marginBottom: '12px', color: '#cbd5e1' }}>External Video / Resource Link:</p>
                      <a href={safeHttpUrl(activeLesson.video_url)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                        <ExternalLink size={16} /> Open {safeHttpUrl(activeLesson.video_url)}
                      </a>
                    </div>
                  )}
                </div>
              )}

              <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0066ff', marginBottom: '12px' }}>
                  Lesson Notes &amp; Reading Materials
                </h3>
                {activeLesson.content ? (
                  <div style={{ fontSize: '15px', lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(activeLesson.content) }} />
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>No additional text notes for this lesson.</p>
                )}

                {isLive && activeLesson.fileName && (
                  <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                    <h4 style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '10px' }}>Attached Lesson Document:</h4>
                    <a
                      href={api.student.lessonFileUrl(activeLesson.lesson_id)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-primary btn-sm"
                    >
                      <Download size={14} /> Download {activeLesson.fileName}
                    </a>
                  </div>
                )}

                {!isLive && activeLesson.resources && activeLesson.resources.length > 0 && (
                  <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                    <h4 style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '10px' }}>Downloadable Resources:</h4>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      {activeLesson.resources.map((res) => (
                        <button
                          key={res.resource_id}
                          type="button"
                          onClick={() => notify(`Downloading ${res.resource_name}...`, 'info')}
                          className="btn btn-light btn-sm"
                        >
                          <Download size={14} color="#0066ff" /> {res.resource_name} ({res.file_size})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : activeQuiz ? (
            <div className="card" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <HelpCircle size={26} color="#f59e0b" />
                  <h1 style={{ fontSize: '25px', fontWeight: 800 }}>{activeQuiz.title}</h1>
                </div>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={handleStudyQuizAsFlashcards}
                >
                  <Layers size={14} /> Study as Flashcards
                </button>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', marginBottom: '20px' }}>{activeQuiz.description}</p>

              {quizSubmitted && quizResult && (
                <div
                  style={{
                    background: '#dcfce7',
                    border: '1px solid #86efac',
                    color: '#166534',
                    padding: '14px 18px',
                    borderRadius: '10px',
                    marginBottom: '20px',
                    fontWeight: 700
                  }}
                >
                  Server Score: {quizResult.score} / {quizResult.total} correct ({quizResult.percent}%)
                </div>
              )}

              <form onSubmit={handleSubmitQuiz}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {activeQuiz.questions.map((q, qIdx) => {
                    const chosenId = selectedAnswers[q.question_id];
                    const liveQResult = quizResult?.results?.find((r) => r.questionId === q.question_id);
                    return (
                      <div
                        key={q.question_id}
                        style={{
                          padding: '20px',
                          borderRadius: '10px',
                          border: '1px solid var(--border-color)',
                          background: 'rgba(148, 163, 184, 0.05)'
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '15.5px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Question {qIdx + 1}: {q.content}</span>
                          {liveQResult && (
                            <span className={`badge-pill ${liveQResult.correct ? 'badge-active' : 'badge-inactive'}`}>
                              {liveQResult.correct ? 'Correct' : 'Incorrect'}
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {q.answers.map((ans) => {
                            const isSelected = chosenId === ans.answer_id;
                            let borderColor = 'var(--border-color)';
                            let bg = 'var(--bg-card)';
                            if (quizSubmitted && !isLive) {
                              if (ans.is_correct) {
                                borderColor = '#16a34a';
                                bg = '#dcfce7';
                              } else if (isSelected && !ans.is_correct) {
                                borderColor = '#dc2626';
                                bg = '#fef2f2';
                              }
                            } else if (isSelected) {
                              borderColor = '#0066ff';
                              bg = 'var(--primary-light)';
                            }

                            return (
                              <label
                                key={ans.answer_id}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '10px',
                                  padding: '11px 14px',
                                  borderRadius: '8px',
                                  border: `1.5px solid ${borderColor}`,
                                  background: bg,
                                  cursor: quizSubmitted ? 'default' : 'pointer',
                                  fontSize: '14px'
                                }}
                              >
                                <input
                                  type="radio"
                                  name={`q_${q.question_id}`}
                                  checked={isSelected}
                                  disabled={quizSubmitted}
                                  onChange={() =>
                                    setSelectedAnswers((prev) => ({ ...prev, [q.question_id]: ans.answer_id }))
                                  }
                                />
                                <span>{ans.content}</span>
                              </label>
                            );
                          })}
                        </div>

                        {quizSubmitted && q.explanation && (
                          <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '7px', background: '#eff6ff', fontSize: '13px', color: '#1e40af' }}>
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div style={{ marginTop: '22px', display: 'flex', gap: '12px' }}>
                  {!quizSubmitted ? (
                    <button type="submit" className="btn btn-primary btn-lg">Submit Quiz Assessment</button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => {
                        setQuizSubmitted(false);
                        setQuizResult(null);
                        setSelectedAnswers({});
                      }}
                    >
                      Retake Quiz
                    </button>
                  )}
                </div>
              </form>
            </div>
          ) : null}
        </div>

        <aside style={{ borderLeft: '1px solid var(--border-color)', background: 'var(--bg-card)', overflowY: 'auto' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', fontWeight: 800, fontSize: '15.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen size={17} /> Course Contents
          </div>

          {courseChapters.map((ch) => (
            <div key={ch.chapter_id}>
              <div
                style={{
                  padding: '12px 18px',
                  background: 'rgba(148, 163, 184, 0.1)',
                  borderBottom: '1px solid var(--border-color)',
                  fontSize: '12px',
                  fontWeight: 800,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <Folder size={13} />
                <span>{ch.chapter_name}</span>
              </div>

              {(ch.lessons || []).map((l) => {
                const isActive = !activeFlashcardDeck && !activeQuiz && activeLessonId === l.lesson_id;
                const isDone = isLive
                  ? liveProgress?.completedLessonIds?.includes(l.lesson_id)
                  : isLessonCompleted(l.lesson_id);
                return (
                  <div
                    key={l.lesson_id}
                    onClick={() => handleSelectLesson(l.lesson_id)}
                    style={{
                      padding: '14px 18px',
                      borderBottom: '1px solid var(--border-color)',
                      borderLeft: isActive ? '4px solid #0066ff' : '4px solid transparent',
                      background: isActive ? 'var(--primary-light)' : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: isDone ? '#dcfce7' : '#e0f2fe',
                        color: isDone ? '#16a34a' : '#0066ff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {isDone ? <CheckCircle2 size={15} /> : l.lesson_type === 'DOCUMENT' ? <FileText size={15} /> : <Video size={15} />}
                    </div>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: isActive ? 700 : 500, color: isActive ? '#0066ff' : 'var(--text-main)' }}>
                        {l.lesson_name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{l.duration} min</div>
                    </div>
                  </div>
                );
              })}

              {(ch.quizzes || []).map((qz) => {
                const isQuizActive = !activeFlashcardDeck && activeQuizId === qz.quiz_id;
                return (
                  <div
                    key={qz.quiz_id}
                    onClick={() => handleSelectQuiz(qz.quiz_id)}
                    style={{
                      padding: '14px 18px',
                      borderBottom: '1px solid var(--border-color)',
                      borderLeft: isQuizActive ? '4px solid #f59e0b' : '4px solid transparent',
                      background: isQuizActive ? 'rgba(245, 158, 11, 0.14)' : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                  >
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <HelpCircle size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#d97706' }}>{qz.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Practice Quiz</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {(courseFlashcardDecks.length > 0 || fullCourseMasteryDeck) && (
            <div>
              <div
                style={{
                  padding: '12px 18px',
                  background: 'rgba(124, 58, 237, 0.08)',
                  borderBottom: '1px solid var(--border-color)',
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#7c3aed',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <Layers size={13} />
                <span>Course Flashcards</span>
              </div>
              {courseFlashcardDecks.map((deck) => {
                const isDeckActive = String(activeFlashcardDeck?.deck_id) === String(deck.deck_id);
                return (
                  <div
                    key={deck.deck_id}
                    onClick={() => setActiveFlashcardDeck(deck)}
                    style={{
                      padding: '14px 18px',
                      borderBottom: '1px solid var(--border-color)',
                      borderLeft: isDeckActive ? '4px solid #7c3aed' : '4px solid transparent',
                      background: isDeckActive ? 'rgba(124, 58, 237, 0.12)' : 'transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: '#f3e8ff',
                        color: '#7c3aed',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <Layers size={15} />
                    </div>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#7c3aed' }}>
                        {deck.title}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {deck.cards?.length || deck.cardsCount || 0} flashcards
                      </div>
                    </div>
                  </div>
                );
              })}

              {fullCourseMasteryDeck && (
                <div
                  onClick={() => setActiveFlashcardDeck(fullCourseMasteryDeck)}
                  style={{
                    padding: '14px 18px',
                    borderBottom: '1px solid var(--border-color)',
                    borderLeft:
                      String(activeFlashcardDeck?.deck_id) === String(fullCourseMasteryDeck.deck_id)
                        ? '4px solid #16a34a'
                        : '4px solid transparent',
                    background:
                      String(activeFlashcardDeck?.deck_id) === String(fullCourseMasteryDeck.deck_id)
                        ? 'rgba(22, 163, 74, 0.12)'
                        : 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: '#dcfce7',
                      color: '#16a34a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Award size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#16a34a' }}>
                      Full Course Review Deck
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {fullCourseMasteryDeck.cards.length} combined flashcards
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

// My Profile Settings Page (Live PATCH /users/me, /users/me/password, /users/me/avatar)
