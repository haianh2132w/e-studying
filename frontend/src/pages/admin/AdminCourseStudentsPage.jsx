import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  GraduationCap,
  UserPlus,
  UserMinus,
  RotateCcw,
  Search,
  RefreshCw,
  BookOpen,
  Users,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import CustomSelect from '../../components/common/CustomSelect';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { formatDate } from '../../utils/format';

const STATUS_META = {
  ACTIVE: {
    vi: 'Đang học',
    en: 'Active',
    bg: '#f0fdf4',
    color: '#15803d',
    border: '#bbf7d0',
  },
  PENDING: {
    vi: 'Chờ thanh toán',
    en: 'Pending',
    bg: '#fffbeb',
    color: '#b45309',
    border: '#fde68a',
  },
  CANCELLED: {
    vi: 'Đã gỡ',
    en: 'Removed',
    bg: '#fef2f2',
    color: '#b91c1c',
    border: '#fecaca',
  },
};

export function AdminCourseStudentsPage() {
  const { notify } = useApp();
  const { tr } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCourseId = searchParams.get('courseId') || 'All';

  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalActiveEnrollments: 0,
    uniqueStudents: 0,
    coursesWithStudents: 0,
  });
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState(initialCourseId);
  const [statusFilter, setStatusFilter] = useState('ACTIVE');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addCourseId, setAddCourseId] = useState('');
  const [addUserId, setAddUserId] = useState('');
  const [addEmailOrUsername, setAddEmailOrUsername] = useState('');
  const [savingAdd, setSavingAdd] = useState(false);

  const [removeTarget, setRemoveTarget] = useState(null);
  const [savingRemove, setSavingRemove] = useState(false);

  useEffect(() => {
    const paramCourseId = searchParams.get('courseId') || 'All';
    setCourseFilter(paramCourseId);
    setPage(1);
  }, [searchParams]);

  const loadRefs = useCallback(async () => {
    try {
      const [cRes, uRes] = await Promise.all([
        api.admin.listCourses({ page: 1, limit: 50 }),
        api.admin.listUsers({ page: 1, limit: 50, role: 'STUDENT', isActive: true }),
      ]);
      setCourses(cRes.items || []);
      setStudents(uRes.items || []);
    } catch (err) {
      notify(
        err.message || tr('Không thể tải danh sách khóa học và học viên.', 'Failed to load courses and students.'),
        'error'
      );
    }
  }, [notify, tr]);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.admin.listCourseStudents({
        page,
        limit: 15,
        q: query.trim() || undefined,
        courseId: courseFilter !== 'All' ? Number(courseFilter) : undefined,
        status: statusFilter,
      });
      setItems(res.items || []);
      setSummary(
        res.summary || {
          totalActiveEnrollments: 0,
          uniqueStudents: 0,
          coursesWithStudents: 0,
        }
      );
      setTotalPages(Math.max(1, res.totalPages ?? 1));
    } catch (err) {
      notify(
        err.message || tr('Không thể tải danh sách học viên khóa học.', 'Failed to load course students.'),
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [page, query, courseFilter, statusFilter, notify, tr]);

  useEffect(() => {
    void loadRefs();
  }, [loadRefs]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const handleCourseFilterChange = (val) => {
    setCourseFilter(val);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (val === 'All') {
      next.delete('courseId');
    } else {
      next.set('courseId', val);
    }
    setSearchParams(next, { replace: true });
  };

  const openAddModal = () => {
    const defaultCourse =
      courseFilter !== 'All' ? courseFilter : courses[0]?.id ? String(courses[0].id) : '';
    setAddCourseId(defaultCourse);
    setAddUserId(students[0]?.id ? String(students[0].id) : '');
    setAddEmailOrUsername('');
    setAddModalOpen(true);
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!addCourseId) {
      notify(tr('Vui lòng chọn khóa học.', 'Please select a course.'), 'error');
      return;
    }
    const manual = addEmailOrUsername.trim();
    if (!manual && !addUserId) {
      notify(
        tr('Vui lòng chọn học viên hoặc nhập email / tên đăng nhập.', 'Please select a student or enter email / username.'),
        'error'
      );
      return;
    }
    setSavingAdd(true);
    try {
      const payload = manual
        ? { courseId: Number(addCourseId), emailOrUsername: manual }
        : { courseId: Number(addCourseId), userId: Number(addUserId) };
      await api.admin.addCourseStudent(payload);
      notify(tr('Đã thêm học viên vào khóa học.', 'Student added to course.'), 'success');
      setAddModalOpen(false);
      await Promise.all([loadList(), loadRefs()]);
    } catch (err) {
      notify(
        err.message || tr('Không thể thêm học viên vào khóa học.', 'Failed to add student to course.'),
        'error'
      );
    } finally {
      setSavingAdd(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setSavingRemove(true);
    try {
      await api.admin.removeCourseStudent(removeTarget.id);
      notify(
        tr(
          `Đã gỡ ${removeTarget.user?.fullName || 'học viên'} khỏi khóa học.`,
          `Removed ${removeTarget.user?.fullName || 'student'} from course.`
        ),
        'success'
      );
      setRemoveTarget(null);
      await Promise.all([loadList(), loadRefs()]);
    } catch (err) {
      notify(
        err.message || tr('Không thể gỡ học viên khỏi khóa học.', 'Failed to remove student from course.'),
        'error'
      );
    } finally {
      setSavingRemove(false);
    }
  };

  const handleReAdd = async (item) => {
    try {
      await api.admin.addCourseStudent({
        courseId: item.courseId,
        userId: item.userId,
      });
      notify(
        tr(
          `Đã thêm lại ${item.user?.fullName || 'học viên'} vào khóa học.`,
          `Re-added ${item.user?.fullName || 'student'} to course.`
        ),
        'success'
      );
      await Promise.all([loadList(), loadRefs()]);
    } catch (err) {
      notify(
        err.message || tr('Không thể thêm lại học viên.', 'Failed to re-add student.'),
        'error'
      );
    }
  };

  const statCards = [
    {
      label: tr('Tổng lượt học đang mở', 'Active Enrollments'),
      value: summary.totalActiveEnrollments ?? 0,
      color: '#15803d',
      bg: '#f0fdf4',
      icon: CheckCircle2,
    },
    {
      label: tr('Học viên duy nhất', 'Unique Students'),
      value: summary.uniqueStudents ?? 0,
      color: 'var(--primary)',
      bg: 'var(--primary-light)',
      icon: Users,
    },
    {
      label: tr('Khóa học có học viên', 'Courses With Students'),
      value: summary.coursesWithStudents ?? 0,
      color: '#7e22ce',
      bg: '#f3e8ff',
      icon: BookOpen,
    },
  ];

  const renderSource = (item) => {
    if (item.pricePaid === 0 && !item.payment) {
      return (
        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>
          {tr('Admin cấp', 'Admin granted')}
        </span>
      );
    }
    if (item.payment?.method === 'FREE' || item.pricePaid === 0) {
      return (
        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--badge-green-text)' }}>
          {tr('Miễn phí', 'Free')}
        </span>
      );
    }
    return (
      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--badge-green-text)' }}>
        {formatVND(item.pricePaid)}
      </span>
    );
  };

  return (
    <AdminShell>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 11px',
              borderRadius: '999px',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              fontSize: '12px',
              fontWeight: 700,
              marginBottom: '8px',
            }}
          >
            <GraduationCap size={13} /> {tr('QUẢN LÝ HỌC VIÊN KHÓA HỌC', 'COURSE STUDENT MANAGEMENT')}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {tr('Học viên các Khóa học', 'Course Students')}
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
            {tr(
              'Xem toàn bộ học viên của tất cả khóa học, theo dõi tiến độ học tập, thêm hoặc gỡ học viên khỏi khóa.',
              'View students across all courses, track learning progress, and add or remove students.'
            )}
          </p>
        </div>

        <button type="button" className="btn btn-primary btn-sm" onClick={openAddModal}>
          <UserPlus size={15} /> {tr('Thêm học viên vào khóa học', 'Add Student to Course')}
        </button>
      </div>

      {/* KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px',
          marginBottom: '20px',
        }}
      >
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="card"
              style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px' }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: card.bg,
                  color: card.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {card.label}
                </div>
                <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-main)' }}>
                  {card.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter & Table Card */}
      <div className="card" style={{ padding: '22px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            alignItems: 'center',
            marginBottom: '18px',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: '11px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '34px' }}
              placeholder={tr('Tìm theo tên, email, username hoặc tên khóa học...', 'Search by name, email, username or course...')}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <CustomSelect
            ariaLabel={tr('Lọc theo khóa học', 'Filter by course')}
            value={courseFilter}
            onChange={(val) => handleCourseFilterChange(val)}
            searchable
            searchPlaceholder={tr('Tìm khóa học...', 'Search courses...')}
            style={{ width: 'auto', minWidth: '220px', maxWidth: '300px' }}
            minWidth={280}
            options={[
              { value: 'All', label: tr('Tất cả khóa học', 'All courses') },
              ...courses.map((c) => ({
                value: String(c.id),
                label: c.title,
                badge: c.activeEnrollments ?? 0,
              })),
            ]}
          />

          <CustomSelect
            ariaLabel={tr('Lọc theo trạng thái', 'Filter by status')}
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            style={{ width: 'auto', minWidth: '175px' }}
            options={[
              { value: 'ACTIVE', label: tr('Đang học', 'Active'), dot: '#16a34a' },
              { value: 'ALL', label: tr('Tất cả trạng thái', 'All statuses'), dot: '#94a3b8' },
              { value: 'PENDING', label: tr('Chờ thanh toán', 'Pending'), dot: '#d97706' },
              { value: 'CANCELLED', label: tr('Đã gỡ', 'Removed'), dot: '#dc2626' },
            ]}
          />

          <button
            type="button"
            className="btn btn-light btn-sm"
            onClick={() => void loadList()}
            disabled={loading}
          >
            <RefreshCw size={14} /> {tr('Làm mới', 'Refresh')}
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>{tr('HỌC VIÊN', 'STUDENT')}</th>
                <th style={{ textAlign: 'left' }}>{tr('KHÓA HỌC', 'COURSE')}</th>
                <th>{tr('TIẾN ĐỘ', 'PROGRESS')}</th>
                <th>{tr('NGUỒN / HỌC PHÍ', 'SOURCE / FEE')}</th>
                <th>{tr('NGÀY THAM GIA', 'JOINED')}</th>
                <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
                <th>{tr('THAO TÁC', 'ACTIONS')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                    {tr('Đang tải danh sách học viên...', 'Loading students...')}
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                    {tr('Không tìm thấy học viên nào phù hợp.', 'No matching students found.')}
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const meta = STATUS_META[item.status] || STATUS_META.ACTIVE;
                  return (
                    <tr key={item.id}>
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-main)' }}>
                          {item.user?.fullName || '—'}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {item.user?.email || '—'}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          @{item.user?.username || '—'}
                        </div>
                      </td>
                      <td style={{ textAlign: 'left', maxWidth: '280px' }}>
                        <Link
                          to={`/instructor/course/${item.courseId}`}
                          style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-main)' }}
                        >
                          {item.course?.title || '—'}
                        </Link>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                          {item.course?.category?.name && (
                            <span
                              className="badge-pill"
                              style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '11px' }}
                            >
                              {item.course.category.name}
                            </span>
                          )}
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            {item.course?.instructor?.fullName || ''}
                          </span>
                        </div>
                      </td>
                      <td style={{ minWidth: '135px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                          {item.completedLessons ?? 0}/{item.totalLessons ?? 0} ({item.percent ?? 0}%)
                        </div>
                        <div
                          style={{
                            width: '100%',
                            height: '6px',
                            borderRadius: '999px',
                            background: 'rgba(148, 163, 184, 0.22)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(100, Math.max(0, item.percent ?? 0))}%`,
                              height: '100%',
                              background: 'var(--primary)',
                              borderRadius: '999px',
                            }}
                          />
                        </div>
                      </td>
                      <td>{renderSource(item)}</td>
                      <td style={{ fontSize: '12.5px', whiteSpace: 'nowrap' }}>
                        {formatDate(item.enrolledAt)}
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '3px 9px',
                            borderRadius: '999px',
                            fontSize: '12px',
                            fontWeight: 700,
                            background: meta.bg,
                            color: meta.color,
                            border: `1px solid ${meta.border}`,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {tr(meta.vi, meta.en)}
                        </span>
                      </td>
                      <td>
                        {item.status === 'CANCELLED' ? (
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => void handleReAdd(item)}
                          >
                            <RotateCcw size={13} /> {tr('Thêm lại', 'Re-add')}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setRemoveTarget(item)}
                          >
                            <UserMinus size={13} /> {tr('Gỡ khỏi khóa', 'Remove')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '16px',
            }}
          >
            <button
              type="button"
              className="btn btn-light btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={15} /> {tr('Trước', 'Prev')}
            </button>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {page} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-light btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              {tr('Sau', 'Next')} <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      {addModalOpen && (
        <div className="modal-backdrop" onClick={() => setAddModalOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: '500px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>
                {tr('Thêm học viên vào khóa học', 'Add Student to Course')}
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddStudent}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="add-student-course">
                    {tr('Khóa học', 'Course')} *
                  </label>
                  <CustomSelect
                    id="add-student-course"
                    value={addCourseId}
                    onChange={(val) => setAddCourseId(val)}
                    searchable
                    searchPlaceholder={tr('Tìm khóa học...', 'Search courses...')}
                    placeholder={tr('Chọn khóa học...', 'Select a course...')}
                    options={courses.map((c) => ({
                      value: String(c.id),
                      label: c.title,
                      description: c.category?.name,
                      badge: c.activeEnrollments ?? 0,
                    }))}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="add-student-select">
                    {tr('Chọn học viên', 'Select Student')}
                  </label>
                  <CustomSelect
                    id="add-student-select"
                    value={addUserId}
                    onChange={(val) => setAddUserId(val)}
                    disabled={Boolean(addEmailOrUsername.trim())}
                    searchable
                    searchPlaceholder={tr('Tìm theo tên hoặc email...', 'Search by name or email...')}
                    placeholder={tr('Chọn từ danh sách...', 'Select from list...')}
                    options={[
                      { value: '', label: tr('Chọn từ danh sách...', 'Select from list...') },
                      ...students.map((s) => ({
                        value: String(s.id),
                        label: s.fullName,
                        description: s.email,
                      })),
                    ]}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="add-student-manual">
                    {tr('Hoặc nhập Email / Tên đăng nhập học viên', 'Or enter Student Email / Username')}
                  </label>
                  <input
                    id="add-student-manual"
                    type="text"
                    className="form-control"
                    placeholder={tr('Ví dụ: student@example.com hoặc username', 'e.g. student@example.com or username')}
                    value={addEmailOrUsername}
                    onChange={(e) => setAddEmailOrUsername(e.target.value)}
                  />
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {tr(
                      'Nếu nhập ô này, hệ thống sẽ ưu tiên tìm theo email hoặc tên đăng nhập (áp dụng cho học viên ngoài danh sách 50 người đầu).',
                      'When filled, email or username lookup takes priority over the dropdown.'
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setAddModalOpen(false)}
                  disabled={savingAdd}
                >
                  {tr('Hủy', 'Cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingAdd}>
                  <UserPlus size={15} /> {savingAdd ? tr('Đang thêm...', 'Adding...') : tr('Thêm học viên', 'Add Student')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove Student Confirmation Modal */}
      {removeTarget && (
        <div className="modal-backdrop" onClick={() => setRemoveTarget(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: '460px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>
                {tr('Xác nhận gỡ học viên', 'Confirm Removal')}
              </h3>
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ fontSize: '14px', lineHeight: 1.6 }}>
              {tr(
                `Bạn có chắc muốn gỡ học viên "${removeTarget.user?.fullName}" khỏi khóa học "${removeTarget.course?.title}"?`,
                `Are you sure you want to remove "${removeTarget.user?.fullName}" from "${removeTarget.course?.title}"?`
              )}
              <div style={{ marginTop: '8px', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                {tr(
                  'Quyền truy cập khóa học sẽ bị thu hồi ngay. Lịch sử thanh toán vẫn được giữ nguyên và bạn có thể thêm lại bất cứ lúc nào.',
                  'Course access will be revoked immediately. Payment history is preserved and you can re-add the student later.'
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => setRemoveTarget(null)}
                disabled={savingRemove}
              >
                {tr('Hủy', 'Cancel')}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => void handleConfirmRemove()}
                disabled={savingRemove}
              >
                {savingRemove ? tr('Đang gỡ...', 'Removing...') : tr('Xác nhận gỡ', 'Confirm Remove')}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
