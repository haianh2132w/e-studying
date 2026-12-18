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
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

export function InstructorCourseListPage() {
  const { isLive, courses, chapters, setChapters, users, currentUser, notify, addAuditLog } = useApp();
  const { tr, localizeText } = useLanguage();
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

  const loadLiveCourses = useCallback(async () => {
    if (!isLive) return;
    try {
      const res = await api.instructor.myCourses({ page: 1, limit: 50 });
      const list = (res.items || []).map((c) => ({
        id: c.id,
        rawTitle: c.title,
        label: c.title,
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

  useEffect(() => {
    void loadLiveCourses();
  }, [loadLiveCourses]);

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

  const sourceCourses = (isLive ? liveCourses : demoCourses).map((c) => ({
    ...c,
    label: `${tr('Khóa học', 'Course')} ${c.id}: ${localizeText(c.rawTitle || c.label)}`
  }));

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
        <BookOpen size={28} /> {tr('Danh sách Khóa học', 'Course List')}
      </h1>

      <div className="card" style={{ padding: '18px 22px', marginBottom: '22px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <select className="form-control" style={{ width: '190px' }} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="All">{tr('Tất cả danh mục', 'All Categories')}</option>
          {Array.from(new Set(sourceCourses.map((c) => c.category))).map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select className="form-control" style={{ width: '165px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">{tr('Tất cả trạng thái', 'All Statuses')}</option>
          <option value="Active">{tr('Đang hoạt động', 'Active')}</option>
          <option value="Inactive">{tr('Đang ẩn', 'Inactive')}</option>
        </select>

        <div style={{ display: 'flex', gap: '6px', flex: 1, maxWidth: '420px' }}>
          <input type="text" className="form-control" placeholder={tr('Tìm khóa học...', 'Search course...')} value={search} onChange={(e) => setSearch(e.target.value)} />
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
          {expandedIds.length > 0 ? tr('Thu gọn tất cả', 'Collapse All') : tr('Mở rộng tất cả', 'Expand All')}
        </button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {filteredCourses.length === 0 ? (
          <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {tr('Chưa có khóa học nào được phân công.', 'No assigned courses found.')}
          </div>
        ) : (
          filteredCourses.map((course) => {
            const isExpanded = expandedIds.includes(course.id);
            const displayChapters = isLive
              ? (liveChaptersMap[course.id] || []).map((ch) => ({
                  ...ch,
                  chapter_id: ch.id,
                  chapter_name: `${ch.position}. ${localizeText(ch.title)}`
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
                      {course.status === 1 ? tr('Đang mở', 'Active') : tr('Đã ẩn', 'Hidden')}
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
                          <Users size={14} /> {tr('Danh sách học viên', 'Student List')}
                        </button>
                        <button
                          type="button"
                          onClick={() => openAddChapter(course.id)}
                          style={{ background: '#0d6efd', color: '#fff', border: 'none', borderRadius: '5px', padding: '6px 12px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Plus size={14} /> {tr('Thêm chương mới', 'Add Chapter')}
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

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Link
                              to={`/instructor/chapter/${ch.chapter_id}`}
                              className="btn btn-outline-primary btn-sm"
                              style={{ fontSize: '12.5px', padding: '5px 11px' }}
                            >
                              📹 {tr('Bài giảng & Video', 'Lessons & Videos')}
                            </Link>
                            <div className="action-btn-group">
                              <button type="button" className="action-icon-btn edit" onClick={() => openEditChapter(ch)} title={tr('Sửa chương', 'Edit Chapter')}>
                                <Edit3 size={14} />
                              </button>
                              <button type="button" className="action-icon-btn delete" onClick={() => handleDeleteChapter(course.id, ch.chapter_id)} title={tr('Xóa chương', 'Delete Chapter')}>
                                <Trash2 size={14} />
                              </button>
                            </div>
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
