import React, {
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';
import {
  Search,
  PlusCircle,
  Edit3,
  Ban,
  FileSpreadsheet,
  X,
  Download
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptUser, adaptCourse, adaptSetting } from '../../services/adapters';


export function AdminCourseListPage() {
  const { isLive, courses, setCourses, users, settings, notify, refreshPublicData } = useApp();
  const { tr, localizeCourse } = useLanguage();
  const [liveCourses, setLiveCourses] = useState([]);
  const [liveInstructors, setLiveInstructors] = useState([]);
  const [liveCategories, setLiveCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [courseModal, setCourseModal] = useState(null);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    course_name: '',
    category_id: '',
    category_name: 'Backend',
    listed_price: 99000,
    sale_price: 49000,
    instructor_id: '',
    instructor_name: 'Instructor',
    durationHours: 10,
    description: ''
  });

  const loadLive = useCallback(async () => {
    if (!isLive) return;
    try {
      const [cRes, uRes, sRes] = await Promise.all([
        api.admin.listCourses({ page: 1, limit: 50, ...(search ? { q: search } : {}) }),
        api.admin.listUsers({ page: 1, limit: 50, role: 'INSTRUCTOR' }),
        api.admin.listSettings({ page: 1, limit: 50, type: 'CATEGORY', isActive: true })
      ]);
      setLiveCourses((cRes.items || []).map(adaptCourse));
      setLiveInstructors((uRes.items || []).map(adaptUser));
      setLiveCategories((sRes.items || []).map(adaptSetting));
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, search, notify]);

  useEffect(() => {
    void loadLive();
  }, [loadLive]);

  const instructors = isLive ? liveInstructors : users.filter((u) => u.role === 'Instructor');
  const categories = isLive ? liveCategories : settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);
  const list = (isLive ? liveCourses.map(localizeCourse) : courses.filter((c) => c.title.toLowerCase().includes(search.toLowerCase())));

  const openAdd = () => {
    setForm({
      course_name: '',
      category_id: categories[0]?.setting_id || '',
      category_name: categories[0]?.setting_name || 'Backend',
      listed_price: 200000,
      sale_price: 150000,
      instructor_id: instructors[0]?.id || '',
      instructor_name: instructors[0]?.fullName || 'Instructor',
      durationHours: 10,
      description: ''
    });
    setCourseModal({ mode: 'add' });
  };

  const openEdit = (c) => {
    setForm({
      course_name: c.rawTitle || c.title,
      category_id: c.category_id || categories[0]?.setting_id || '',
      category_name: c.category_name,
      listed_price: c.listed_price,
      sale_price: c.sale_price,
      instructor_id: c.instructor_id || instructors[0]?.id || '',
      instructor_name: c.instructor_name,
      durationHours: c.durationHours || Math.round((c.duration || 600) / 60),
      description: c.description
    });
    setCourseModal({ mode: 'edit', course: c });
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    if (isLive) {
      try {
        const price = Number(form.listed_price) || 0;
        const sale = Number(form.sale_price);
        const payload = {
          title: form.course_name.trim(),
          description: form.description || undefined,
          durationHours: Number(form.durationHours) || 0,
          price,
          ...(sale > 0 && sale < price ? { salePrice: sale } : {}),
          categoryId: Number(form.category_id),
          instructorId: Number(form.instructor_id)
        };
        if (courseModal.mode === 'add') {
          await api.admin.createCourse(payload);
          notify('Course created successfully!', 'success');
        } else {
          await api.admin.updateCourse(courseModal.course.id, payload);
          notify('Course updated successfully!', 'success');
        }
        await loadLive();
        await refreshPublicData();
        setCourseModal(null);
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    const chosenInst = instructors.find((x) => String(x.id) === String(form.instructor_id));
    const chosenCat = categories.find((x) => String(x.setting_id) === String(form.category_id));
    const resolvedInstructorId = Number(form.instructor_id || chosenInst?.id || 0);
    const resolvedInstructorName = chosenInst?.fullName || form.instructor_name;
    const resolvedCategoryId = Number(form.category_id || chosenCat?.setting_id || 0);
    const resolvedCategoryName = chosenCat?.setting_name || form.category_name;

    if (courseModal.mode === 'add') {
      const next = {
        id: Math.max(0, ...courses.map((c) => c.id)) + 1,
        title: form.course_name.trim(),
        category_id: resolvedCategoryId,
        category_name: resolvedCategoryName,
        listed_price: Number(form.listed_price),
        sale_price: Number(form.sale_price),
        instructor_id: resolvedInstructorId,
        instructor_name: resolvedInstructorName,
        duration: Number(form.durationHours) * 60,
        thumbnail_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
        description: form.description,
        status: 1
      };
      setCourses((prev) => [...prev, next]);
      notify('New course created!', 'success');
    } else {
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseModal.course.id
            ? {
                ...c,
                ...form,
                title: form.course_name.trim(),
                category_id: resolvedCategoryId,
                category_name: resolvedCategoryName,
                instructor_id: resolvedInstructorId,
                instructor_name: resolvedInstructorName,
                listed_price: Number(form.listed_price),
                sale_price: Number(form.sale_price),
                duration: Number(form.durationHours) * 60
              }
            : c
        )
      );
      notify('Course updated!', 'success');
    }
    setCourseModal(null);
  };

  const handleToggleStatus = async (c) => {
    const nextActive = c.status !== 1;
    if (isLive) {
      try {
        await api.admin.setCourseStatus(c.id, nextActive);
        await loadLive();
        await refreshPublicData();
        notify('Course status updated!', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setCourses((prev) => prev.map((item) => (item.id === c.id ? { ...item, status: nextActive ? 1 : 0 } : item)));
    notify('Course visibility toggled!', 'info');
  };

  const handleImportCoursesFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const res = await api.admin.importCourses(file);
      await loadLive();
      await refreshPublicData();
      notify(`Courses imported successfully (${res.imported ?? 'OK'})!`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <DashboardLayout mode="admin">
      <input ref={fileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportCoursesFile} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff' }}>📓 {tr('Quản lý Danh sách Khóa học', 'Course List Management')}</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          {isLive && (
            <a href={api.instructor.templateUrl('courses')} className="btn btn-light btn-sm">
              <Download size={14} /> {tr('Tệp mẫu .xlsx', 'Template .xlsx')}
            </a>
          )}
          <button type="button" className="btn btn-light btn-sm" onClick={() => (isLive ? fileRef.current?.click() : notify('Imported demo courses!', 'success'))}>
            <FileSpreadsheet size={15} color="#16a34a" /> {tr('Nhập Excel (.xlsx)', 'Import Courses (.xlsx)')}
          </button>
          <button type="button" className="btn btn-success btn-sm" onClick={openAdd}>
            <PlusCircle size={15} /> {tr('Thêm khóa học mới', 'Add New Course')}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: '22px' }}>
        <div style={{ marginBottom: '16px', maxWidth: '360px' }}>
          <input type="text" className="form-control" placeholder={tr('Tìm khóa học theo tên...', 'Search courses by title...')} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>{tr('TÊN KHÓA HỌC', 'COURSE TITLE')}</th>
              <th>{tr('DANH MỤC', 'CATEGORY')}</th>
              <th>{tr('GIẢNG VIÊN PHỤ TRÁCH', 'ASSIGNED INSTRUCTOR')}</th>
              <th>{tr('GIÁ GỐC', 'PRICE')}</th>
              <th>{tr('GIÁ ƯU ĐÃI', 'SALE PRICE')}</th>
              <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
              <th>{tr('THAO TÁC', 'ACTIONS')}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{c.title}</td>
                <td>{c.category_name}</td>
                <td>{c.instructor_name}</td>
                <td style={{ color: '#94a3b8' }}>{formatVND(c.listed_price)}</td>
                <td style={{ fontWeight: 700, color: '#16a34a' }}>{c.sale_price === 0 ? 'FREE' : formatVND(c.sale_price)}</td>
                <td><span className={`badge-pill ${c.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{c.status === 1 ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div className="action-btn-group">
                    <button type="button" className="action-icon-btn edit" onClick={() => openEdit(c)}><Edit3 size={14} /></button>
                    <button type="button" className="action-icon-btn toggle" onClick={() => handleToggleStatus(c)}><Ban size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {courseModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{courseModal.mode === 'add' ? 'Create New Course' : 'Update Course Details'}</h3>
              <button type="button" onClick={() => setCourseModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveCourse}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Course Title</label>
                  <input type="text" className="form-control" value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select
                      className="form-control"
                      value={form.category_id}
                      onChange={(e) => {
                        const chosen = categories.find((x) => String(x.setting_id) === e.target.value);
                        setForm({ ...form, category_id: e.target.value, category_name: chosen?.setting_name || form.category_name });
                      }}
                    >
                      {categories.map((cat) => (
                        <option key={cat.setting_id} value={cat.setting_id}>{cat.setting_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Instructor</label>
                    <select
                      className="form-control"
                      value={form.instructor_id}
                      onChange={(e) => {
                        const chosen = instructors.find((x) => String(x.id) === e.target.value);
                        setForm({ ...form, instructor_id: e.target.value, instructor_name: chosen?.fullName || form.instructor_name });
                      }}
                    >
                      {instructors.map((inst) => (
                        <option key={inst.id} value={inst.id}>{inst.fullName}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Listed Price (VND)</label>
                    <input type="number" className="form-control" value={form.listed_price} onChange={(e) => setForm({ ...form, listed_price: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sale Price (VND)</label>
                    <input type="number" className="form-control" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Duration (hrs)</label>
                    <input type="number" className="form-control" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setCourseModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Course</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// 4. Admin Class List Management
