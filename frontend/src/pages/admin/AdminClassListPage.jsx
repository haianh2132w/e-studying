import React, {
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';
<<<<<<< HEAD
import { Link } from 'react-router-dom';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import {
  PlusCircle,
  Edit3,
  Ban,
  FileSpreadsheet,
  X,
<<<<<<< HEAD
  Download,
  Layers,
  Video
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
=======
  Download
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp, formatVND } from '../../context/AppContext';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';
import { adaptUser, adaptClass, adaptSetting } from '../../services/adapters';


export function AdminClassListPage() {
  const { isLive, classes, setClasses, users, settings, notify, refreshPublicData } = useApp();
<<<<<<< HEAD
  const { tr, localizeClass } = useLanguage();
  const [liveClasses, setLiveClasses] = useState([]);
  const [liveInstructors, setLiveInstructors] = useState([]);
  const [liveCategories, setLiveCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
=======
  const [liveClasses, setLiveClasses] = useState([]);
  const [liveInstructors, setLiveInstructors] = useState([]);
  const [liveCategories, setLiveCategories] = useState([]);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
  const rawList = isLive ? liveClasses.map(localizeClass) : classes;
  const list = rawList.filter((cls) => {
    const q = search.trim().toLowerCase();
    const matchText = !q || (cls.title || '').toLowerCase().includes(q) || (cls.instructor_name || '').toLowerCase().includes(q);
    const matchCat = categoryFilter === 'All' || cls.category_name === categoryFilter;
    return matchText && matchCat;
  });
=======
  const list = isLive ? liveClasses : classes;
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  const openAdd = () => {
    setForm({
      full_title: '',
      category_id: categories[0]?.setting_id || '',
      instructor_id: instructors[0]?.id || '',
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
<<<<<<< HEAD
      full_title: cls.rawTitle || cls.title,
=======
      full_title: cls.title,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      category_id: cls.category_id || categories[0]?.setting_id || '',
      instructor_id: cls.instructor_id || instructors[0]?.id || '',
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
          await api.admin.updateClass(classModal.cls.id, payload);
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

    const chosenInst = instructors.find((x) => String(x.id) === String(form.instructor_id));
    const chosenCat = categories.find((x) => String(x.setting_id) === String(form.category_id));
    const resolvedInstructorId = Number(form.instructor_id || chosenInst?.id || 0);
    const resolvedInstructorName = chosenInst?.fullName || instructors[0]?.fullName || 'Instructor';
    const resolvedCategoryId = Number(form.category_id || chosenCat?.setting_id || 0);
    const resolvedCategoryName = chosenCat?.setting_name || categories[0]?.setting_name || 'General';

    if (classModal.mode === 'add') {
      const next = {
        id: Math.max(0, ...classes.map((c) => c.id)) + 1,
        title: form.full_title.trim(),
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
          c.id === classModal.cls.id
            ? {
                ...c,
                ...form,
                title: form.full_title.trim(),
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
        await api.admin.setClassStatus(cls.id, nextActive);
        await loadLive();
        await refreshPublicData();
        notify('Class status updated!', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setClasses((prev) => prev.map((c) => (c.id === cls.id ? { ...c, status: nextActive ? 1 : 0 } : c)));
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

<<<<<<< HEAD
  const activeCount = list.filter((c) => c.status === 1).length;

  return (
    <AdminShell>
      <input ref={fileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportClassesFile} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--class-soft)', color: 'var(--class-accent)', border: '1px solid var(--class-border)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
            <Layers size={13} /> {tr('QUẢN TRỊ LỚP HỌC • LỘ TRÌNH COMBO', 'ADMIN CLASSES • COMBO TRACKS')}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {tr('Quản lý Lớp học', 'Class Management')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
            {tr('Tạo lớp học lộ trình, phân công giảng viên hoặc bấm vào tên lớp để xem danh sách Bài 1, 2, 3... và gắn video.', 'Create combo classes, assign instructors, or click any class to manage Lesson 1, 2, 3... and videos.')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {isLive && (
            <a href={api.instructor.templateUrl('classes')} className="btn btn-light btn-sm">
              <Download size={14} /> {tr('Tệp mẫu .xlsx', 'Template .xlsx')}
            </a>
          )}
          <button type="button" className="btn btn-light btn-sm" onClick={() => (isLive ? fileRef.current?.click() : notify('Imported demo classes!', 'success'))}>
            <FileSpreadsheet size={15} color="#16a34a" /> {tr('Nhập Excel (.xlsx)', 'Import (.xlsx)')}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
            <PlusCircle size={15} /> {tr('Thêm lớp học mới', 'Add New Class')}
=======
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
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </button>
        </div>
      </div>

<<<<<<< HEAD
      {/* Compact Overview Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <div className="card" style={{ padding: '15px 18px', borderTop: '3px solid var(--class-accent)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--class-accent)', marginBottom: '4px' }}>{tr('Tổng số lớp học', 'Total Classes')}</div>
          <div style={{ fontSize: '24px', fontWeight: 800 }}>{list.length}</div>
        </div>
        <div className="card" style={{ padding: '15px 18px', borderTop: '3px solid #16a34a' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--badge-green-text)', marginBottom: '4px' }}>{tr('Đang mở bán', 'Active')}</div>
          <div style={{ fontSize: '24px', fontWeight: 800 }}>{activeCount}</div>
        </div>
        <div className="card" style={{ padding: '15px 18px', borderTop: '3px solid var(--text-muted)' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>{tr('Đang ẩn', 'Hidden')}</div>
          <div style={{ fontSize: '24px', fontWeight: 800 }}>{list.length - activeCount}</div>
        </div>
      </div>

      <div className="card" style={{ padding: '20px' }}>
        {/* Clean stacked toolbar: Category Chips row + Search row */}
        <div className="category-chip-bar" style={{ marginBottom: '14px' }}>
          <button type="button" className={`category-chip ${categoryFilter === 'All' ? 'active' : ''}`} onClick={() => setCategoryFilter('All')}>
            {tr('Tất cả môn', 'All')} <span className="category-chip-count">{rawList.length}</span>
          </button>
          {categories.map((cat) => {
            const cnt = rawList.filter((c) => c.category_name === cat.setting_name).length;
            return (
              <button key={cat.setting_id} type="button" className={`category-chip ${categoryFilter === cat.setting_name ? 'active' : ''}`} onClick={() => setCategoryFilter(cat.setting_name)}>
                {cat.setting_name} <span className="category-chip-count">{cnt}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
          <input
            type="text"
            className="form-control"
            style={{ maxWidth: '360px' }}
            placeholder={tr('Tìm lớp học theo tên hoặc giảng viên...', 'Search classes by title or instructor...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>
            {list.length} {tr('lớp học', 'classes')}
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
=======
      <div className="card" style={{ padding: '22px' }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
<<<<<<< HEAD
              <th style={{ textAlign: 'left' }}>{tr('TÊN LỚP HỌC', 'CLASS TITLE')}</th>
              <th>{tr('DANH MỤC', 'CATEGORY')}</th>
              <th>{tr('GIẢNG VIÊN', 'INSTRUCTOR')}</th>
              <th>{tr('THỜI LƯỢNG', 'DURATION')}</th>
              <th>{tr('HỌC PHÍ', 'PRICE')}</th>
              <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
              <th>{tr('THAO TÁC', 'ACTIONS')}</th>
=======
              <th style={{ textAlign: 'left' }}>TITLE</th>
              <th>INSTRUCTOR</th>
              <th>START / END DATE</th>
              <th>PRICE</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </tr>
          </thead>
          <tbody>
            {list.map((cls) => (
              <tr key={cls.id}>
                <td>{cls.id}</td>
<<<<<<< HEAD
                <td style={{ textAlign: 'left', fontWeight: 700 }}>
                  <Link to={`/instructor/class/${cls.id}`} style={{ color: 'var(--text-main)' }}>
                    {cls.title}
                  </Link>
                </td>
                <td>
                  <span className="badge-pill" style={{ background: 'var(--class-soft)', color: 'var(--class-accent)', fontSize: '11.5px' }}>
                    {cls.category_name || 'General'}
                  </span>
                </td>
                <td>{cls.instructor_name}</td>
                <td style={{ color: 'var(--text-muted)' }}>{cls.total_hours || 0} {tr('giờ', 'hrs')}</td>
                <td style={{ fontWeight: 700, color: 'var(--badge-green-text)' }}>{formatVND(cls.sale_price)}</td>
                <td><span className={`badge-pill ${cls.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{cls.status === 1 ? tr('Đang mở', 'Active') : tr('Đang ẩn', 'Inactive')}</span></td>
                <td>
                  <div className="action-btn-group">
                    <Link
                      to={`/instructor/class/${cls.id}`}
                      className="btn btn-outline-primary btn-sm"
                      style={{ padding: '4px 9px', fontSize: '12px' }}
                      title={tr('Xem danh sách bài học & gắn video', 'View lessons & attach videos')}
                    >
                      <Video size={13} /> {tr('Bài học', 'Lessons')}
                    </Link>
                    <button type="button" className="action-icon-btn edit" onClick={() => openEdit(cls)} title={tr('Sửa thông tin lớp', 'Edit class')}><Edit3 size={14} /></button>
                    <button type="button" className="action-icon-btn toggle" onClick={() => handleToggleStatus(cls)} title={tr('Bật / Ẩn lớp', 'Toggle status')}><Ban size={14} /></button>
=======
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{cls.title}</td>
                <td>{cls.instructor_name}</td>
                <td>{cls.start_date} → {cls.end_date}</td>
                <td style={{ fontWeight: 700, color: '#16a34a' }}>{formatVND(cls.sale_price)}</td>
                <td><span className={`badge-pill ${cls.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{cls.status === 1 ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div className="action-btn-group">
                    <button type="button" className="action-icon-btn edit" onClick={() => openEdit(cls)}><Edit3 size={14} /></button>
                    <button type="button" className="action-icon-btn toggle" onClick={() => handleToggleStatus(cls)}><Ban size={14} /></button>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
<<<<<<< HEAD
        </div>
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      </div>

      {classModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true">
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
                      {instructors.map((inst) => <option key={inst.id} value={inst.id}>{inst.fullName}</option>)}
                    </select>
                  </div>
                </div>
<<<<<<< HEAD
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">{tr('Giá gốc (VNĐ)', 'Listed Price (VND)')}</label>
                    <input type="number" className="form-control" value={form.listed_price} onChange={(e) => setForm({ ...form, listed_price: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Giá ưu đãi (VNĐ)', 'Sale Price (VND)')}</label>
                    <input type="number" className="form-control" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Tổng thời lượng (giờ)', 'Total Hours')}</label>
                    <input type="number" className="form-control" value={form.total_hours} onChange={(e) => setForm({ ...form, total_hours: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setClassModal(null)}>{tr('Hủy', 'Cancel')}</button>
                <button type="submit" className="btn btn-primary">{tr('Lưu lớp học', 'Save Class')}</button>
=======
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
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </div>
            </form>
          </div>
        </div>
      )}
<<<<<<< HEAD
    </AdminShell>
=======
    </DashboardLayout>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  );
}

// 5. Admin Setting List Management
