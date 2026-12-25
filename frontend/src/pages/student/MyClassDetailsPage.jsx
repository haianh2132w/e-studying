import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Video,
  CheckCircle2,
  Download,
  BookOpen,
  PlayCircle,
  ExternalLink,
  Calendar,
  Clock,
  Award,
  Layers,
  Bell,
  Users,
  FileText,
  Send
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import FlashcardStudyPlayer from '../../components/common/FlashcardStudyPlayer';
import { useApp } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptClass, adaptFlashcardDeck } from '../../services/adapters';
import { safeHttpUrl } from '../../utils/security';
import { getVideoEmbedInfo } from '../../utils/videoEmbed';

export function MyClassDetailsPage() {
  const { id } = useParams();
  const { tr, localizeClass, localizeDeck } = useLanguage();
=======
import { api } from '../../services/api';
import { adaptClass, adaptFlashcardDeck } from '../../services/adapters';
import { safeHttpUrl } from '../../utils/security';

export function MyClassDetailsPage() {
  const { id } = useParams();
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const {
    isLive,
    classes,
    courses,
    currentUser,
    flashcardDecks,
    sessionCompletions,
    completeClassSession,
    getDeckUnlockInfo,
    notify
  } = useApp();

  const [liveCls, setLiveCls] = useState(null);
  const [liveDecks, setLiveDecks] = useState([]);
<<<<<<< HEAD
  const [loadingLive, setLoadingLive] = useState(false);
  const [accessError, setAccessError] = useState('');
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [activeTab, setActiveTab] = useState('sessions'); // 'sessions' | 'courses' | 'flashcards' | 'community'
  const [openRecordingId, setOpenRecordingId] = useState(null);
  const [submissionDrafts, setSubmissionDrafts] = useState({});
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [submittingSessionId, setSubmittingSessionId] = useState(null);

  const loadLiveDetail = async () => {
    if (!isLive || !id) return;
<<<<<<< HEAD
    setLoadingLive(true);
    setAccessError('');
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    try {
      const [clsRes, decksRes] = await Promise.all([
        api.student.myClassDetail(Number(id)),
        api.flashcards.list({ classId: Number(id) }).catch(() => ({ items: [] }))
      ]);
      setLiveCls(adaptClass(clsRes));
      setLiveDecks((decksRes.items || []).map(adaptFlashcardDeck));
<<<<<<< HEAD
    } catch (err) {
      setLiveCls(null);
      setAccessError(err?.message || 'You do not have access to this class.');
    } finally {
      setLoadingLive(false);
=======
    } catch {
      // fallback to local class if needed
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    }
  };

  useEffect(() => {
    void loadLiveDetail();
  }, [isLive, id]);

<<<<<<< HEAD
  const cls = useMemo(
    () => (isLive ? (liveCls ? localizeClass(liveCls) : null) : classes.find((c) => Number(c.id) === Number(id)) || classes[0]),
    [isLive, liveCls, classes, id, localizeClass]
  );
=======
  const cls = (isLive && liveCls) || classes.find((c) => Number(c.id) === Number(id)) || classes[0];
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const syl = cls?.syllabus || {};
  const sessions = syl.lessons || [];
  const uid = currentUser?.id || 'guest';

  // Resolve Included Courses (Live: cls.courses, Demo: cls.included_course_ids -> courses)
  const includedCourses = useMemo(() => {
    if (!cls) return [];
    if (isLive && Array.isArray(cls.courses) && cls.courses.length > 0) {
      return cls.courses.map((c) => ({
        id: c.id ?? c.course_id,
        title: c.title || c.course_name,
        thumbnail_url:
          c.thumbnailUrl ||
          c.thumbnail_url ||
          'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
        durationHours: c.durationHours ?? Math.round((c.duration || 600) / 60),
<<<<<<< HEAD
        description: c.description || 'Khóa học video & bài kiểm tra thuộc lộ trình lớp.'
=======
        description: c.description || 'Included self-paced video course & quizzes.'
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      }));
    }
    const ids = (cls.included_course_ids || []).map(Number);
    return courses
      .filter((c) => ids.includes(Number(c.id)))
      .map((c) => ({
        id: c.id,
        title: c.title,
        thumbnail_url: c.thumbnail_url,
        durationHours: Math.round((c.duration || 600) / 60),
        description: c.description
      }));
  }, [cls, courses, isLive]);

  // Flashcards attached to this class OR its included courses
  const classDecks = useMemo(() => {
    if (!cls) return [];
<<<<<<< HEAD
    if (isLive) return liveDecks.map(localizeDeck);
=======
    if (isLive) return liveDecks;
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    const includedIds = includedCourses.map((c) => Number(c.id));
    return flashcardDecks.filter(
      (d) =>
        Number(d.class_id) === Number(cls.id) ||
        (d.course_id && includedIds.includes(Number(d.course_id)))
    );
<<<<<<< HEAD
  }, [cls, isLive, liveDecks, flashcardDecks, includedCourses, localizeDeck]);
=======
  }, [cls, isLive, liveDecks, flashcardDecks, includedCourses]);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  const activeDeck = useMemo(
    () => classDecks.find((d) => Number(d.deck_id ?? d.id) === Number(activeDeckId)) || null,
    [classDecks, activeDeckId]
  );

<<<<<<< HEAD
  if (isLive && loadingLive && !cls) {
    return (
      <PublicLayout>
        <div className="container-main">
          <div className="card" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading class details...
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (isLive && accessError) {
    return (
      <PublicLayout>
        <div className="container-main" style={{ maxWidth: '640px' }}>
          <div className="card" style={{ padding: '36px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#dc2626', marginBottom: '10px' }}>
              Access Restricted
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>{accessError}</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/my-classes" className="btn btn-light">Back to My Classes</Link>
              <Link to={`/public-class-details/${id}`} className="btn btn-primary">View Class Info</Link>
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  if (!cls) {
    return (
      <PublicLayout>
        <div className="container-main">
          <div className="card" style={{ padding: '36px', textAlign: 'center' }}>Class not found.</div>
        </div>
      </PublicLayout>
    );
  }

  const getSessionCompletion = (session) => {
    const sid = session.id ?? session.lesson_id;
    const local = sessionCompletions[`${uid}_${cls.id}_${sid}`];
    return {
      completed: Boolean(session.completed || local?.completed),
      submission_url: local?.submission_url || session.submission_url || ''
    };
  };

  const completedSessionsCount = sessions.filter((s) => getSessionCompletion(s).completed).length;
  const sessionProgressPct = sessions.length > 0 ? Math.round((completedSessionsCount / sessions.length) * 100) : 0;

  const handleCompleteSession = async (session) => {
    const sid = session.id ?? session.lesson_id;
    const url = submissionDrafts[sid] ?? getSessionCompletion(session).submission_url ?? '';
    setSubmittingSessionId(sid);
    try {
      await completeClassSession(cls.id, sid, url);
      if (isLive) await loadLiveDetail();
      notify(url ? 'Session marked attended & assignment link saved!' : 'Session marked as attended!', 'success');
    } catch (err) {
      notify(err.message || 'Unable to update session progress.', 'error');
    } finally {
      setSubmittingSessionId(null);
    }
  };

  const statusBadgeStyle = (status) => {
    if (status === 'COMPLETED') return { background: '#dcfce7', color: '#166534', label: 'COMPLETED' };
    return { background: '#eef5ff', color: '#0066ff', label: 'UPCOMING' };
  };

  const announcements = cls.announcements || [];
  const classmates = cls.enrolled_students || [];

  return (
    <PublicLayout>
      <div className="container-main">
        <Link to="/my-classes" style={{ color: '#0066ff', fontWeight: 600, fontSize: '14px', display: 'inline-block', marginBottom: '16px' }}>
          ← Back to My Classes
        </Link>

        {/* Class Workspace Header Card */}
        <div className="card" style={{ padding: '28px', marginBottom: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="badge-pill badge-active">Enrolled • Active</span>
              <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>
                {cls.category_name || 'Live Cohort'}
              </span>
            </div>
            <span style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
              Instructor: <strong>{cls.instructor_name}</strong>
            </span>
          </div>

          <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '8px' }}>{cls.title}</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontSize: '14.5px' }}>{cls.description}</p>

          {/* Key Class Info Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '18px' }}>
            <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(148,163,184,0.08)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <Calendar size={13} color="#0066ff" /> Cohort Dates
              </div>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>
                {cls.start_date} → {cls.end_date}
              </div>
            </div>

            <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(148,163,184,0.08)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <Clock size={13} color="#0066ff" /> Schedule &amp; Hours
              </div>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>
                {cls.schedule || `${(syl.days_of_week || []).join(', ')} ${syl.start_time || ''}`} ({cls.total_hours || syl.total_hours || 0} hrs)
              </div>
            </div>

            <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(148,163,184,0.08)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <Award size={13} color="#16a34a" /> Grading Policy
              </div>
              <div style={{ fontWeight: 700, fontSize: '13.5px' }}>
                {cls.assessment || `${syl.attendance ?? 10}% Attendance • ${syl.assignments ?? 30}% Labs • ${syl.final_exam ?? 60}% Final`}
              </div>
            </div>

            <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(148,163,184,0.08)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <CheckCircle2 size={13} color="#16a34a" /> Session Progress
              </div>
              <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px' }}>
                {completedSessionsCount} / {sessions.length} sessions ({sessionProgressPct}%)
              </div>
              <div style={{ height: '6px', background: 'rgba(148,163,184,0.22)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{ width: `${sessionProgressPct}%`, height: '100%', background: '#16a34a', transition: 'width 0.3s' }} />
              </div>
            </div>
          </div>

          {syl.objectives && (
            <div style={{ fontSize: '13.5px', padding: '12px 14px', borderRadius: '8px', background: 'rgba(0,102,255,0.06)', borderLeft: '3px solid #0066ff' }}>
              <strong>Learning Objectives:</strong> {syl.objectives}
            </div>
          )}
        </div>

        {/* Workspace Navigation Tabs */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'sessions' ? 'btn-primary' : 'btn-light'}`}
            onClick={() => setActiveTab('sessions')}
          >
            <Video size={14} /> Sessions &amp; Recordings ({sessions.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'courses' ? 'btn-primary' : 'btn-light'}`}
            onClick={() => setActiveTab('courses')}
          >
            <BookOpen size={14} /> Included Courses ({includedCourses.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'flashcards' ? 'btn-primary' : 'btn-light'}`}
            onClick={() => setActiveTab('flashcards')}
          >
            <Layers size={14} /> Class Flashcards ({classDecks.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'community' ? 'btn-primary' : 'btn-light'}`}
            onClick={() => setActiveTab('community')}
          >
            <Bell size={14} /> Announcements &amp; Classmates ({announcements.length})
          </button>
        </div>

        {/* TAB 1: Sessions, Recordings, Materials & Lab Submission */}
        {activeTab === 'sessions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                padding: '12px 16px',
                borderRadius: '10px',
                background: 'rgba(0, 102, 255, 0.06)',
                border: '1px solid rgba(0, 102, 255, 0.2)',
                fontSize: '13.5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <span>
                External class meeting links (Google Meet / Zoom / Teams) are posted by your instructor in{' '}
                <strong>Announcements</strong> before each session.
              </span>
              <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setActiveTab('community')}>
                <Bell size={13} /> View Announcements
              </button>
            </div>

            {sessions.length === 0 ? (
              <div className="card" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                The instructor has not published class sessions yet.
              </div>
            ) : (
              sessions.map((session, idx) => {
                const sid = session.id ?? session.lesson_id ?? idx + 1;
                const badge = statusBadgeStyle(session.status);
                const comp = getSessionCompletion(session);
                const recordingUrl = session.record_url || (idx === 0 ? cls.record_url : '');
                const showingVideo = openRecordingId === sid;

                return (
                  <div key={sid} className="card" style={{ padding: '22px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                          <span className="badge-pill" style={{ background: badge.background, color: badge.color }}>
                            {badge.label}
                          </span>
                          {comp.completed && (
                            <span className="badge-pill" style={{ background: '#dcfce7', color: '#166534', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <CheckCircle2 size={12} /> Attended
                            </span>
                          )}
                          {session.scheduled_at && (
                            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                              {session.scheduled_at}
                            </span>
                          )}
                        </div>
                        <h3 style={{ fontSize: '17.5px', fontWeight: 700 }}>{session.title}</h3>
                      </div>

                      {/* Quick Action Buttons */}
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {recordingUrl && (
                          <button
                            type="button"
                            className={`btn btn-sm ${showingVideo ? 'btn-success' : 'btn-outline-primary'}`}
                            onClick={() => setOpenRecordingId(showingVideo ? null : sid)}
                          >
                            <PlayCircle size={14} /> {showingVideo ? 'Hide Recording' : 'Watch Recording'}
                          </button>
                        )}
<<<<<<< HEAD
                        {safeHttpUrl(session.material_url) && (
                          <a
                            href={safeHttpUrl(session.material_url)}
                            target="_blank"
                            rel="noopener noreferrer"
=======
                        {session.material_url && (
                          <a
                            href={session.material_url}
                            target="_blank"
                            rel="noreferrer"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                            className="btn btn-light btn-sm"
                          >
                            <Download size={14} /> Slides / PDF
                          </a>
                        )}
                      </div>
                    </div>

                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                      {session.objectives}
                    </p>

                    {session.assignment && (
                      <div
                        style={{
                          padding: '12px 14px',
                          borderRadius: '8px',
                          background: 'rgba(245, 158, 11, 0.08)',
                          border: '1px solid rgba(245, 158, 11, 0.28)',
                          fontSize: '13.5px',
                          marginBottom: '14px'
                        }}
                      >
                        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <FileText size={14} color="#d97706" /> Session Lab / Assignment:
                        </strong>
                        <div>{session.assignment}</div>
                      </div>
                    )}

                    {/* Inline Recording Video Player */}
<<<<<<< HEAD
                    {showingVideo && safeHttpUrl(recordingUrl) && (() => {
                      const recEmbed = getVideoEmbedInfo(recordingUrl);
                      if (!recEmbed) return null;
                      return (
                        <div style={{ background: '#000', borderRadius: '10px', overflow: 'hidden', marginBottom: '14px' }}>
                          {recEmbed.kind === 'iframe' ? (
                            <div style={{ position: 'relative', paddingTop: '56.25%', width: '100%' }}>
                              <iframe
                                src={recEmbed.embedUrl}
                                title={session.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                                allowFullScreen
                                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                              />
                            </div>
                          ) : recEmbed.kind === 'video' ? (
                            <video controls style={{ width: '100%', maxHeight: '420px', display: 'block' }} poster={cls.thumbnail_url} src={recEmbed.src} />
                          ) : (
                            <div style={{ padding: '28px', textAlign: 'center', color: '#fff' }}>
                              <a href={recEmbed.href} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                                <ExternalLink size={14} /> {tr('Mở video bài giảng', 'Open Recording Video')}
                              </a>
                            </div>
                          )}
                        </div>
                      );
                    })()}
=======
                    {showingVideo && safeHttpUrl(recordingUrl) && (
                      <div style={{ background: '#000', borderRadius: '10px', overflow: 'hidden', marginBottom: '14px' }}>
                        {safeHttpUrl(recordingUrl).endsWith('.mp4') ? (
                          <video controls style={{ width: '100%', maxHeight: '420px', display: 'block' }} poster={cls.thumbnail_url}>
                            <source src={safeHttpUrl(recordingUrl)} type="video/mp4" />
                          </video>
                        ) : (
                          <div style={{ padding: '28px', textAlign: 'center', color: '#fff' }}>
                            <a href={safeHttpUrl(recordingUrl)} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                              <ExternalLink size={14} /> Open Recording Video
                            </a>
                          </div>
                        )}
                      </div>
                    )}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

                    {/* Attendance + Assignment Submission Row */}
                    <div
                      style={{
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        paddingTop: '12px',
                        borderTop: '1px solid var(--border-color)'
                      }}
                    >
                      <input
                        type="url"
                        className="form-control"
                        style={{ flex: '1 1 260px', fontSize: '13px' }}
                        placeholder="Optional: Paste your GitHub / Drive assignment link..."
                        value={submissionDrafts[sid] ?? comp.submission_url}
                        onChange={(e) => setSubmissionDrafts((prev) => ({ ...prev, [sid]: e.target.value }))}
                      />
                      <button
                        type="button"
                        className={`btn btn-sm ${comp.completed ? 'btn-success' : 'btn-outline-primary'}`}
                        disabled={submittingSessionId === sid}
                        onClick={() => void handleCompleteSession(session)}
                      >
                        <Send size={13} />{' '}
                        {submittingSessionId === sid
                          ? 'Saving...'
                          : comp.completed
                          ? 'Update Attendance / Lab'
                          : 'Mark Attended & Submit'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: Included Courses Unlocked With This Class */}
        {activeTab === 'courses' && (
          <div>
            {includedCourses.length === 0 ? (
              <div className="card" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
<<<<<<< HEAD
                Chưa có khóa học nào được gắn vào lộ trình lớp này.
=======
                No companion self-paced courses attached to this class yet.
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {includedCourses.map((c) => (
                  <div key={c.id} className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <img src={c.thumbnail_url} alt={c.title} style={{ width: '100%', height: '165px', objectFit: 'cover' }} />
                    <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <span className="badge-pill badge-active" style={{ alignSelf: 'flex-start', marginBottom: '8px' }}>
<<<<<<< HEAD
                        Thuộc lộ trình lớp học
=======
                        Included Free With Class
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                      </span>
                      <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '6px' }}>{c.title}</h3>
                      <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '16px', flex: 1 }}>
                        {c.description}
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{c.durationHours} hrs video + quizzes</span>
                        <Link to={`/learn/${c.id}`} className="btn btn-primary btn-sm">
                          <PlayCircle size={14} /> Start Learning
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Class Flashcards */}
        {activeTab === 'flashcards' && (
          <div>
            {activeDeck ? (
              <FlashcardStudyPlayer deck={activeDeck} onBack={() => setActiveDeckId(null)} />
            ) : classDecks.length === 0 ? (
              <div className="card" style={{ padding: '36px', textAlign: 'center' }}>
                <Layers size={40} color="#94a3b8" style={{ marginBottom: '10px' }} />
                <p style={{ color: 'var(--text-muted)', marginBottom: '14px' }}>
                  No flashcard decks attached to this class yet.
                </p>
                <Link to="/flashcards" className="btn btn-primary btn-sm">
                  Open Flashcard Hub
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '18px' }}>
                {classDecks.map((deck) => (
                  <div key={deck.deck_id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>
                        {deck.cards?.length || deck.cardsCount || 0} cards
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>By {deck.author_name}</span>
                    </div>
                    <h3 style={{ fontSize: '17px', fontWeight: 700 }}>{deck.title}</h3>
                    <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', flex: 1 }}>{deck.description}</p>
                    <button type="button" className="btn btn-primary btn-block" onClick={() => setActiveDeckId(deck.deck_id)}>
                      <PlayCircle size={15} /> Study Deck
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Announcements & Classmates */}
        {activeTab === 'community' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '20px', alignItems: 'start' }}>
            <div className="card" style={{ padding: '22px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bell size={18} color="#0066ff" /> Class Announcements
              </h3>
              {announcements.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No announcements posted yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {announcements.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        padding: '14px',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        background: 'rgba(148,163,184,0.05)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', gap: '8px' }}>
                        <strong style={{ fontSize: '14.5px' }}>{a.title}</strong>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{a.created_at}</span>
                      </div>
                      <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', lineHeight: 1.5 }}>{a.content}</p>
                      <div style={{ fontSize: '12px', color: '#0066ff', marginTop: '6px', fontWeight: 600 }}>
                        Posted by {a.author_name || cls.instructor_name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ padding: '22px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={18} color="#16a34a" /> Classmates ({classmates.length})
              </h3>
              {classmates.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No enrolled students listed yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {classmates.map((stu, idx) => (
                    <div
                      key={stu.id || idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '14px' }}>{stu.fullName}</div>
                        {stu.email && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{stu.email}</div>}
                      </div>
                      <span className={`badge-pill ${stu.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                        {stu.status === 1 ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
