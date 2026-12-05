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

export function InstructorClassStudentsPage() {
  const { classId } = useParams();
  const { isLive, classes, setClasses, users, notify } = useApp();
  const [liveStudents, setLiveStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [toolsOpen, setToolsOpen] = useState(false);
  const [addStudentModal, setAddStudentModal] = useState(false);
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const importFileRef = useRef(null);

  const cls = classes.find((c) => Number(c.class_id) === Number(classId)) || classes[0];

  const loadLiveStudents = useCallback(async () => {
    if (!isLive || !classId) return;
    try {
      const res = await api.instructor.classStudents(Number(classId), {
        page: 1,
        limit: 50,
        ...(statusFilter !== 'All' ? { status: statusFilter.toUpperCase() } : {}),
        ...(search ? { q: search } : {})
      });
      setLiveStudents(
        (res.items || []).map((s) => ({
          enrollment_id: s.id,
          user_id: s.id,
          fullname: s.fullName,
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
        const matchSearch = s.fullname.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'All' || (statusFilter === 'Active' && s.status === 1) || (statusFilter === 'Inactive' && s.status === 0);
        return matchSearch && matchStatus;
      });

  const handleToggleStudentStatus = async (stu) => {
    if (isLive) {
      try {
        const next = stu.status === 1 ? 'INACTIVE' : 'ACTIVE';
        await api.instructor.updateClassStudent(Number(classId), stu.user_id, next);
        await loadLiveStudents();
        notify(`Student status updated to ${next}`, 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    setClasses((prev) =>
      prev.map((c) =>
        c.class_id !== cls.class_id
          ? c
          : {
              ...c,
              enrolled_students: (c.enrolled_students || []).map((s) =>
                s.enrollment_id === stu.enrollment_id ? { ...s, status: s.status === 1 ? 0 : 1 } : s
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
      user_id: existingUser?.user_id || Date.now(),
      fullname: existingUser?.fullname || studentIdentifier,
      email: existingUser?.email || `${q}@student.local`,
      status: 1,
      enrolled_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      payment_method: 'Instructor Enrolled'
    };
    setClasses((prev) =>
      prev.map((c) => (c.class_id === cls.class_id ? { ...c, enrolled_students: [...(c.enrolled_students || []), newEntry] } : c))
    );
    setStudentIdentifier('');
    setAddStudentModal(false);
    notify(`Enrolled ${newEntry.fullname}!`, 'success');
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

  return (
    <DashboardLayout mode="instructor">
      <input ref={importFileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportFile} />

      <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0066ff', marginBottom: '20px' }}>
        Student List (Class: {cls?.class_name || `#${classId}`})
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
                <Wrench size={14} /> Tools <ChevronDown size={13} />
              </button>

              {toolsOpen && (
                <div style={{ position: 'absolute', right: 0, top: '40px', width: '230px', background: 'var(--bg-card)', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.14)', border: '1px solid var(--border-color)', padding: '6px 0', zIndex: 100 }}>
                  {isLive && (
                    <a href={api.instructor.templateUrl('class-students')} style={{ width: '100%', padding: '9px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Download size={15} color="#0066ff" /> Download .xlsx Template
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
                    <FileSpreadsheet size={15} color="#16a34a" /> Import Students (.xlsx)
                  </button>
                </div>
              )}
            </div>

            <button type="button" onClick={() => setAddStudentModal(true)} className="btn btn-success btn-sm">
              <UserPlus size={15} /> Add Student
            </button>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '70px' }}>#</th>
              <th>FULL NAME</th>
              <th>EMAIL</th>
              <th>STATUS</th>
              <th style={{ width: '130px' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {students.map((stu, idx) => (
              <tr key={stu.enrollment_id}>
                <td>{idx + 1}</td>
                <td style={{ fontWeight: 700 }}>{stu.fullname}</td>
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
          </tbody>
        </table>
      </div>

      {addStudentModal && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: '440px' }}>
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
          <div className="modal-card" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Student Enrollment Details</h3>
              <button type="button" onClick={() => setSelectedStudentDetail(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ fontSize: '14px', lineHeight: 1.8 }}>
              <div><strong>Full Name:</strong> {selectedStudentDetail.fullname}</div>
              <div><strong>Email:</strong> {selectedStudentDetail.email}</div>
              <div><strong>Status:</strong> {selectedStudentDetail.status === 1 ? 'Active' : 'Inactive'}</div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-primary" onClick={() => setSelectedStudentDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
