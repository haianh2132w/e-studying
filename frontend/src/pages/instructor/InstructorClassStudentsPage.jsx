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
<<<<<<< HEAD
import InstructorShell from '../../components/layout/InstructorShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
=======
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';

export function InstructorClassStudentsPage() {
  const { classId } = useParams();
  const { isLive, classes, setClasses, users, notify } = useApp();
<<<<<<< HEAD
  const { tr, localizeText } = useLanguage();
  const [liveClassInfo, setLiveClassInfo] = useState(null);
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [liveStudents, setLiveStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [toolsOpen, setToolsOpen] = useState(false);
  const [addStudentModal, setAddStudentModal] = useState(false);
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const importFileRef = useRef(null);

  const cls = classes.find((c) => Number(c.id) === Number(classId)) || classes[0];

  const loadLiveStudents = useCallback(async () => {
    if (!isLive || !classId) return;
    try {
<<<<<<< HEAD
      const [res, clsDetail] = await Promise.all([
        api.instructor.classStudents(Number(classId), {
          page: 1,
          limit: 50,
          ...(statusFilter !== 'All' ? { status: statusFilter.toUpperCase() } : {}),
          ...(search ? { q: search } : {})
        }),
        api.instructor.getClass(Number(classId)).catch(() => null)
      ]);
      if (clsDetail) setLiveClassInfo(clsDetail);
=======
      const res = await api.instructor.classStudents(Number(classId), {
        page: 1,
        limit: 50,
        ...(statusFilter !== 'All' ? { status: statusFilter.toUpperCase() } : {}),
        ...(search ? { q: search } : {})
      });
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      setLiveStudents(
        (res.items || []).map((s) => ({
          id: s.id,
          fullName: s.fullName,
          email: s.email,
          status: s.status === 'ACTIVE' ? 1 : 0,
          statusRaw: s.status
        }))
      );
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, classId, statusFilter, search, notify]);

  useEffect(() => {
    void loadLiveStudents();
  }, [loadLiveStudents]);

  const students = isLive
    ? liveStudents
    : (cls.enrolled_students || []).filter((s) => {
        const matchSearch = s.fullName.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'All' || (statusFilter === 'Active' && s.status === 1) || (statusFilter === 'Inactive' && s.status === 0);
        return matchSearch && matchStatus;
      });

  const handleToggleStudentStatus = async (stu) => {
    if (isLive) {
      try {
        const next = stu.status === 1 ? 'INACTIVE' : 'ACTIVE';
        await api.instructor.updateClassStudent(Number(classId), stu.id, next);
        await loadLiveStudents();
        notify(`Student status updated to ${next}`, 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    setClasses((prev) =>
      prev.map((c) =>
        c.id !== cls.id
          ? c
          : {
              ...c,
              enrolled_students: (c.enrolled_students || []).map((s) =>
                s.id === stu.id ? { ...s, status: s.status === 1 ? 0 : 1 } : s
              )
            }
      )
    );
    notify('Student status toggled!', 'info');
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (isLive) {
      try {
        await api.instructor.addClassStudent(Number(classId), studentIdentifier.trim());
        await loadLiveStudents();
        setStudentIdentifier('');
        setAddStudentModal(false);
        notify('Student added to class!', 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    const q = studentIdentifier.trim().toLowerCase();
    const existingUser = users.find((u) => u.username.toLowerCase() === q || u.email.toLowerCase() === q);
    const newEntry = {
      enrollment_id: Date.now(),
      id: existingUser?.id || Date.now(),
      fullName: existingUser?.fullName || studentIdentifier,
      email: existingUser?.email || `${q}@student.local`,
      status: 1,
      enrolled_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      payment_method: 'Instructor Enrolled'
    };
    setClasses((prev) =>
      prev.map((c) => (c.id === cls.id ? { ...c, enrolled_students: [...(c.enrolled_students || []), newEntry] } : c))
    );
    setStudentIdentifier('');
    setAddStudentModal(false);
    notify(`Enrolled ${newEntry.fullName}!`, 'success');
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (isLive) {
      try {
        const res = await api.instructor.importClassStudents(Number(classId), file);
        await loadLiveStudents();
        setToolsOpen(false);
        notify(`Import completed: ${res.imported ?? res.added ?? 'OK'} row(s)!`, 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
    }
  };

<<<<<<< HEAD
  const resolvedTitle = localizeText(liveClassInfo?.title || cls?.title || `#${classId}`);

  return (
    <InstructorShell>
      <Link to={`/instructor/class/${classId}`} style={{ color: 'var(--class-accent)', fontWeight: 600, fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
        <ArrowLeft size={16} /> {tr('Quay lại Chi tiết lớp học', 'Back to Class Details')}
      </Link>
      <input ref={importFileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportFile} />

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--class-soft)', color: 'var(--class-accent)', border: '1px solid var(--class-border)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
          <Users size={13} /> {tr('DANH SÁCH HỌC VIÊN ĐĂNG KÝ LỚP', 'ENROLLED CLASS STUDENTS')}
        </div>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
          {tr('Học viên lớp:', 'Class Students:')} {resolvedTitle}
        </h1>
        {liveClassInfo?.objectives && (
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
            <strong>{tr('Mục tiêu đào tạo:', 'Learning Goal:')}</strong> {localizeText(liveClassInfo.objectives)}
          </p>
        )}
      </div>

      <div className="card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, flexWrap: 'wrap' }}>
            <select className="form-control" style={{ width: '165px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">{tr('Tất cả trạng thái', 'All Statuses')}</option>
              <option value="Active">{tr('Đang học', 'Active')}</option>
              <option value="Inactive">{tr('Tạm ngưng', 'Inactive')}</option>
            </select>

            <div style={{ display: 'flex', maxWidth: '370px', width: '100%' }}>
              <input type="text" className="form-control" style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }} placeholder={tr('Tìm học viên theo tên hoặc email...', 'Search by name or email...')} value={search} onChange={(e) => setSearch(e.target.value)} />
              <button type="button" style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderTopRightRadius: '6px', borderBottomRightRadius: '6px', padding: '0 14px', cursor: 'pointer' }}>
=======
  return (
    <DashboardLayout mode="instructor">
      <input ref={importFileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportFile} />

      <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0066ff', marginBottom: '20px' }}>
        Student List (Class: {cls?.title || `#${classId}`})
      </h1>

      <div className="card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
            <select className="form-control" style={{ width: '150px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <div style={{ display: 'flex', maxWidth: '370px', width: '100%' }}>
              <input type="text" className="form-control" style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }} placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
              <button type="button" style={{ background: '#0d6efd', color: '#fff', border: 'none', borderTopRightRadius: '6px', borderBottomRightRadius: '6px', padding: '0 14px', cursor: 'pointer' }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                <Search size={16} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' }}>
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setToolsOpen(!toolsOpen)}
                className="btn btn-light btn-sm"
              >
<<<<<<< HEAD
                <Wrench size={14} /> {tr('Công cụ', 'Tools')} <ChevronDown size={13} />
=======
                <Wrench size={14} /> Tools <ChevronDown size={13} />
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </button>

              {toolsOpen && (
                <div style={{ position: 'absolute', right: 0, top: '40px', width: '230px', background: 'var(--bg-card)', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.14)', border: '1px solid var(--border-color)', padding: '6px 0', zIndex: 100 }}>
                  {isLive && (
<<<<<<< HEAD
                    <a href={api.instructor.templateUrl('class-students')} style={{ width: '100%', padding: '9px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
                      <Download size={15} color="var(--primary)" /> {tr('Tải mẫu .xlsx', 'Download .xlsx Template')}
=======
                    <a href={api.instructor.templateUrl('class-students')} style={{ width: '100%', padding: '9px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Download size={15} color="#0066ff" /> Download .xlsx Template
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (isLive) importFileRef.current?.click();
                      else {
                        setToolsOpen(false);
                        notify('Imported demo students!', 'success');
                      }
                    }}
                    style={{ width: '100%', padding: '9px 14px', background: 'transparent', border: 'none', textAlign: 'left', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}
                  >
<<<<<<< HEAD
                    <FileSpreadsheet size={15} color="#16a34a" /> {tr('Nhập học viên (.xlsx)', 'Import Students (.xlsx)')}
=======
                    <FileSpreadsheet size={15} color="#16a34a" /> Import Students (.xlsx)
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </button>
                </div>
              )}
            </div>

<<<<<<< HEAD
            <button type="button" onClick={() => setAddStudentModal(true)} className="btn btn-primary btn-sm">
              <UserPlus size={15} /> {tr('Thêm học viên', 'Add Student')}
=======
            <button type="button" onClick={() => setAddStudentModal(true)} className="btn btn-success btn-sm">
              <UserPlus size={15} /> Add Student
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </button>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '70px' }}>#</th>
<<<<<<< HEAD
              <th style={{ textAlign: 'left' }}>{tr('HỌ VÀ TÊN', 'FULL NAME')}</th>
              <th style={{ textAlign: 'left' }}>EMAIL</th>
              <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
              <th style={{ width: '130px' }}>{tr('THAO TÁC', 'ACTIONS')}</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '28px', color: 'var(--text-muted)' }}>
                  {tr('Chưa có học viên nào đăng ký lớp học này.', 'No students enrolled in this class yet.')}
                </td>
              </tr>
            ) : (
              students.map((stu, idx) => (
                <tr key={stu.id}>
                  <td>{idx + 1}</td>
                  <td style={{ textAlign: 'left', fontWeight: 700 }}>{stu.fullName}</td>
                  <td style={{ textAlign: 'left' }}>{stu.email}</td>
                  <td>
                    <span className={`badge-pill ${stu.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                      {stu.status === 1 ? tr('Đang học', 'Active') : tr('Tạm ngưng', 'Inactive')}
                    </span>
                  </td>
                  <td>
                    <div className="action-btn-group">
                      <button type="button" className="action-icon-btn edit" onClick={() => setSelectedStudentDetail(stu)} title={tr('Xem chi tiết', 'Details')}><Eye size={14} /></button>
                      <button type="button" className="action-icon-btn toggle" onClick={() => handleToggleStudentStatus(stu)} title={tr('Đổi trạng thái', 'Toggle Status')}><Ban size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
=======
              <th>FULL NAME</th>
              <th>EMAIL</th>
              <th>STATUS</th>
              <th style={{ width: '130px' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {students.map((stu, idx) => (
              <tr key={stu.id}>
                <td>{idx + 1}</td>
                <td style={{ fontWeight: 700 }}>{stu.fullName}</td>
                <td>{stu.email}</td>
                <td>
                  <span className={`badge-pill ${stu.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                    {stu.status === 1 ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="action-btn-group">
                    <button type="button" className="action-icon-btn edit" onClick={() => setSelectedStudentDetail(stu)} title="Details"><Eye size={14} /></button>
                    <button type="button" className="action-icon-btn toggle" onClick={() => handleToggleStudentStatus(stu)} title="Toggle Status"><Ban size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </tbody>
        </table>
      </div>

      {addStudentModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Add Student to Class</h3>
              <button type="button" onClick={() => setAddStudentModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleAddStudent}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Student Username or Email</label>
                  <input type="text" className="form-control" placeholder="e.g., student@domain.com" value={studentIdentifier} onChange={(e) => setStudentIdentifier(e.target.value)} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setAddStudentModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-success">Enroll Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedStudentDetail && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Student Enrollment Details</h3>
              <button type="button" onClick={() => setSelectedStudentDetail(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ fontSize: '14px', lineHeight: 1.8 }}>
              <div><strong>Full Name:</strong> {selectedStudentDetail.fullName}</div>
              <div><strong>Email:</strong> {selectedStudentDetail.email}</div>
              <div><strong>Status:</strong> {selectedStudentDetail.status === 1 ? 'Active' : 'Inactive'}</div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-primary" onClick={() => setSelectedStudentDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
<<<<<<< HEAD
    </InstructorShell>
=======
    </DashboardLayout>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  );
}
