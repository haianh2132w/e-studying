import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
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
import { useLanguage } from '../../context/LanguageContext';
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
  const { tr, localizeText } = useLanguage();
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
        title: c.title,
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
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff' }}>{tr('Danh sách Lớp phụ trách', 'Assigned Class List')}</h1>
        <Link to="/flashcards" className="btn btn-outline-primary btn-sm">
          <Layers size={15} /> {tr('Quản lý Flashcard lớp học', 'Manage Class Flashcards')}
        </Link>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>{tr('TÊN LỚP HỌC', 'CLASS TITLE')}</th>
              <th>{tr('DANH MỤC', 'CATEGORY')}</th>
              <th>{tr('THỜI GIAN & LỊCH HỌC', 'DATES & SCHEDULE')}</th>
              <th>{tr('NỘI DUNG', 'CONTENT')}</th>
              <th>{tr('HỌC VIÊN', 'STUDENTS')}</th>
              <th>{tr('THAO TÁC', 'ACTIONS')}</th>
            </tr>
          </thead>
          <tbody>
            {displayList.map((cls) => (
              <tr key={cls.id}>
                <td>{cls.id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{localizeText(cls.title)}</td>
                <td>{cls.category_name}</td>
                <td style={{ fontSize: '12.5px' }}>
                  {cls.start_date} → {cls.end_date}
                  <br />
                  <span style={{ color: 'var(--text-muted)' }}>{localizeText(cls.schedule)}</span>
                </td>
                <td style={{ fontSize: '12.5px' }}>
                  <div>{cls.sessionsCount ?? cls.syllabus?.lessons?.length ?? 0} {tr('buổi học', 'sessions')}</div>
                  <div style={{ color: 'var(--text-muted)' }}>
                    {cls.coursesCount ?? cls.included_course_ids?.length ?? 0} {tr('khóa học đi kèm', 'included courses')}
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
                      <Users size={14} /> {tr('Học viên', 'Students')}
                    </Link>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => void openSyllabusModal(cls)}>
                      <Edit3 size={14} /> {tr('Buổi học & Giáo trình', 'Sessions & Syllabus')}
                    </button>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => void openAnnounceModal(cls)}>
                      <Bell size={14} /> {tr('Thông báo', 'Announce')}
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
                          type="text"
                          className="form-control"
                          placeholder={tr('Link Video bài giảng (YouTube / Google Drive / MP4)', 'Recording Video URL (YouTube / Google Drive / MP4)')}
                          value={s.recordUrl}
                          onChange={(e) => updateSessionRow(idx, 'recordUrl', e.target.value)}
                        />
                        <input
                          type="text"
                          className="form-control"
                          placeholder={tr('Link Slide / Tài liệu (PDF / Drive / URL)', 'Slides / Material URL (PDF / Drive / URL)')}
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
  );
}
