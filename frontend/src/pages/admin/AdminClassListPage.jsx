import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Users,
  BookOpen,
  Monitor,
  TrendingUp,
  UserPlus,
  Star,
  Search,
  Wrench,
  PlusCircle,
  Edit3,
  Ban,
  Trash2,
  ChevronDown,
  FileSpreadsheet,
  X,
  RefreshCw,
  Download
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp, formatVND } from '../../context/AppContext';
import { api } from '../../services/api';
import { adaptUser, adaptCourse, adaptClass, adaptSetting, adaptPost, adaptAuditLog, toBackendRole } from '../../services/adapters';


export function AdminClassListPage() {
  const { isLive, classes, setClasses, users, settings, notify, refreshPublicData } = useApp();
  const [liveClasses, setLiveClasses] = useState([]);
  const [liveInstructors, setLiveInstructors] = useState([]);
  const [liveCategories, setLiveCategories] = useState([]);
  const [classModal, setClassModal] = useState(null);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    full_title: '',
    category_id: '',
    instructor_id: '',
    start_date: '2026-12-15',
    end_date: '2027-02-15',
    total_hours: 30,
    listed_price: 1500000,
    sale_price: 1200000,
    schedule: 'Tuesday & Thursday, 19:00 - 21:00',
    description: ''
  });

  const loadLive = useCallback(async () => {
    if (!isLive) return;
    try {
      const [cRes, uRes, sRes] = await Promise.all([
        api.admin.listClasses({ page: 1, limit: 50 }),
        api.admin.listUsers({ page: 1, limit: 50, role: 'INSTRUCTOR' }),
        api.admin.listSettings({ page: 1, limit: 50, type: 'CATEGORY', isActive: true })
      ]);
      setLiveClasses((cRes.items || []).map(adaptClass));
      setLiveInstructors((uRes.items || []).map(adaptUser));
      setLiveCategories((sRes.items || []).map(adaptSetting));
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, notify]);

  useEffect(() => {
    void loadLive();
  }, [loadLive]);

  const instructors = isLive ? liveInstructors : users.filter((u) => u.role === 'Instructor');
  const categories = isLive ? liveCategories : settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);
  const list = isLive ? liveClasses : classes;

  const openAdd = () => {
    setForm({
      full_title: '',
      category_id: categories[0]?.setting_id || '',
      instructor_id: instructors[0]?.user_id || '',
      start_date: '2026-12-15',
      end_date: '2027-02-15',
      total_hours: 30,
      listed_price: 1500000,
      sale_price: 1200000,
      schedule: 'Tuesday & Thursday, 19:00 - 21:00',
      description: ''
    });
    setClassModal({ mode: 'add' });
  };

  const openEdit = (cls) => {
    setForm({
      full_title: cls.full_title || cls.class_name,
      category_id: cls.category_id || categories[0]?.setting_id || '',
      instructor_id: cls.instructor_id || instructors[0]?.user_id || '',
      start_date: cls.start_date,
      end_date: cls.end_date,
      total_hours: cls.total_hours,
      listed_price: cls.listed_price,
      sale_price: cls.sale_price,
      schedule: cls.schedule || '',
      description: cls.description
    });
    setClassModal({ mode: 'edit', cls });
  };

  const handleSaveClass = async (e) => {
    e.preventDefault();
    if (isLive) {
      try {
        const price = Number(form.listed_price) || 0;
        const sale = Number(form.sale_price);
        const payload = {
          title: form.full_title.trim(),
          description: form.description || undefined,
          schedule: form.schedule || undefined,
          totalHours: Number(form.total_hours) || 0,
          price,
          ...(sale > 0 && sale < price ? { salePrice: sale } : {}),
          startDate: form.start_date,
          endDate: form.end_date,
          categoryId: Number(form.category_id),
          instructorId: Number(form.instructor_id)
        };
        if (classModal.mode === 'add') {
          await api.admin.createClass(payload);
          notify('Class created successfully!', 'success');
        } else {
          await api.admin.updateClass(classModal.cls.class_id, payload);
          notify('Class updated successfully!', 'success');
        }
        await loadLive();
        await refreshPublicData();
        setClassModal(null);
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    const chosenInst = instructors.find((x) => String(x.user_id) === String(form.instructor_id));
    const chosenCat = categories.find((x) => String(x.setting_id) === String(form.category_id));
    const resolvedInstructorId = Number(form.instructor_id || chosenInst?.user_id || 0);
    const resolvedInstructorName = chosenInst?.fullname || instructors[0]?.fullname || 'Instructor';
    const resolvedCategoryId = Number(form.category_id || chosenCat?.setting_id || 0);
    const resolvedCategoryName = chosenCat?.setting_name || categories[0]?.setting_name || 'General';

    if (classModal.mode === 'add') {
      const next = {
        class_id: Math.max(0, ...classes.map((c) => c.class_id)) + 1,
        class_name: form.full_title.trim(),
        full_title: form.full_title.trim(),
        ...form,
        category_id: resolvedCategoryId,
        category_name: resolvedCategoryName,
        instructor_id: resolvedInstructorId,
        instructor_name: resolvedInstructorName,
        listed_price: Number(form.listed_price),
        sale_price: Number(form.sale_price),
        total_hours: Number(form.total_hours),
        thumbnail_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80',
        enrolled_students: [],
        status: 1
      };
      setClasses((prev) => [...prev, next]);
      notify('Class created!', 'success');
    } else {
      setClasses((prev) =>
        prev.map((c) =>
          c.class_id === classModal.cls.class_id
            ? {
                ...c,
                ...form,
                class_name: form.full_title.trim(),
                full_title: form.full_title.trim(),
                category_id: resolvedCategoryId,
                category_name: resolvedCategoryName,
                instructor_id: resolvedInstructorId,
                instructor_name: resolvedInstructorName,
                listed_price: Number(form.listed_price),
                sale_price: Number(form.sale_price),
                total_hours: Number(form.total_hours)
              }
            : c
        )
      );
      notify('Class updated!', 'success');
    }
    setClassModal(null);
  };

  const handleToggleStatus = async (cls) => {
    const nextActive = cls.status !== 1;
    if (isLive) {
      try {
        await api.admin.setClassStatus(cls.class_id, nextActive);
        await loadLive();
        await refreshPublicData();
        notify('Class status updated!', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setClasses((prev) => prev.map((c) => (c.class_id === cls.class_id ? { ...c, status: nextActive ? 1 : 0 } : c)));
    notify('Class status toggled!', 'info');
  };

  const handleImportClassesFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const res = await api.admin.importClasses(file);
      await loadLive();
      await refreshPublicData();
      notify(`Classes imported successfully (${res.imported ?? 'OK'})!`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <DashboardLayout mode="admin">
      <input ref={fileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportClassesFile} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff' }}>🖥️ Class List Management</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          {isLive && (
            <a href={api.instructor.templateUrl('classes')} className="btn btn-light btn-sm">
              <Download size={14} /> Template .xlsx
            </a>
          )}
          <button type="button" className="btn btn-light btn-sm" onClick={() => (isLive ? fileRef.current?.click() : notify('Imported demo classes!', 'success'))}>
            <FileSpreadsheet size={15} color="#16a34a" /> Import Classes (.xlsx)
          </button>
          <button type="button" className="btn btn-success btn-sm" onClick={openAdd}>
            <PlusCircle size={15} /> Add New Class
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: '22px' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>TITLE</th>
              <th>INSTRUCTOR</th>
              <th>START / END DATE</th>
              <th>PRICE</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {list.map((cls) => (
              <tr key={cls.class_id}>
                <td>{cls.class_id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{cls.full_title || cls.class_name}</td>
                <td>{cls.instructor_name}</td>
                <td>{cls.start_date} → {cls.end_date}</td>
                <td style={{ fontWeight: 700, color: '#16a34a' }}>{formatVND(cls.sale_price)}</td>
                <td><span className={`badge-pill ${cls.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{cls.status === 1 ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div className="action-btn-group">
                    <button type="button" className="action-icon-btn edit" onClick={() => openEdit(cls)}><Edit3 size={14} /></button>
                    <button type="button" className="action-icon-btn toggle" onClick={() => handleToggleStatus(cls)}><Ban size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {classModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{classModal.mode === 'add' ? 'Create New Class' : 'Update Class Details'}</h3>
              <button type="button" onClick={() => setClassModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveClass}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Class Title</label>
                  <input type="text" className="form-control" value={form.full_title} onChange={(e) => setForm({ ...form, full_title: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-control" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                      {categories.map((cat) => <option key={cat.setting_id} value={cat.setting_id}>{cat.setting_name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Instructor</label>
                    <select className="form-control" value={form.instructor_id} onChange={(e) => setForm({ ...form, instructor_id: e.target.value })}>
                      {instructors.map((inst) => <option key={inst.user_id} value={inst.user_id}>{inst.fullname}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input type="date" className="form-control" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input type="date" className="form-control" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Listed Price (VND)</label>
                    <input type="number" className="form-control" value={form.listed_price} onChange={(e) => setForm({ ...form, listed_price: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sale Price (VND)</label>
                    <input type="number" className="form-control" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setClassModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Class</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// 5. Admin Setting List Management
