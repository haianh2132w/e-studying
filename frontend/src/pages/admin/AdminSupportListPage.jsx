import React, { useState, useEffect, useCallback } from 'react';
import {
  LifeBuoy,
  Search,
  RefreshCw,
  Clock,
  AlertCircle,
  CheckCircle2,
  Inbox,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import CustomSelect from '../../components/common/CustomSelect';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { formatDateTime } from '../../utils/format';
import { SUPPORT_CATEGORIES as CATEGORIES, SUPPORT_STATUS_META as STATUS_META } from '../../utils/supportMeta';

export function AdminSupportListPage() {
  const { notify } = useApp();
  const { tr } = useLanguage();

  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    OPEN: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    REJECTED: 0,
  });
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [activeTarget, setActiveTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState('IN_PROGRESS');
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);

  const getCategoryLabel = (val) => {
    const found = CATEGORIES.find((c) => c.value === val);
    return found ? tr(found.vi, found.en) : val;
  };

  const getRoleLabel = (roleName) => {
    const upper = String(roleName || '').toUpperCase();
    if (upper === 'INSTRUCTOR') return tr('Giảng viên', 'Instructor');
    return tr('Học viên', 'Student');
  };

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.admin.listSupportRequests({
        page,
        limit: 12,
        q: query.trim() || undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        category: categoryFilter !== 'All' ? categoryFilter : undefined,
        role: roleFilter !== 'All' ? roleFilter : undefined,
      });
      setItems(res.items || []);
      setSummary(
        res.summary || {
          total: 0,
          OPEN: 0,
          IN_PROGRESS: 0,
          RESOLVED: 0,
          REJECTED: 0,
        }
      );
      setTotalPages(Math.max(1, res.totalPages ?? 1));
    } catch (err) {
      notify(
        err.message || tr('Không thể tải danh sách yêu cầu hỗ trợ.', 'Failed to load support requests.'),
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [page, query, statusFilter, categoryFilter, roleFilter, notify, tr]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const openHandleModal = (item) => {
    setActiveTarget(item);
    setNextStatus(item.status === 'OPEN' ? 'IN_PROGRESS' : item.status);
    setAdminNote(item.adminNote || '');
  };

  const closeModal = () => {
    setActiveTarget(null);
    setAdminNote('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!activeTarget) return;
    setSaving(true);
    try {
      await api.admin.handleSupportRequest(activeTarget.id, {
        status: nextStatus,
        adminNote: adminNote.trim() || undefined,
      });
      notify(
        tr(`Đã cập nhật yêu cầu #${activeTarget.id}.`, `Updated support request #${activeTarget.id}.`),
        'success'
      );
      closeModal();
      await loadList();
    } catch (err) {
      notify(
        err.message || tr('Không thể cập nhật yêu cầu hỗ trợ.', 'Failed to update support request.'),
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const statCards = [
    {
      label: tr('Tổng yêu cầu', 'Total'),
      value: summary.total ?? 0,
      color: '#0f172a',
      bg: 'rgba(148, 163, 184, 0.12)',
      icon: Inbox,
    },
    {
      label: tr('Chờ xử lý', 'Open'),
      value: summary.OPEN ?? 0,
      color: '#1d4ed8',
      bg: '#eff6ff',
      icon: Clock,
    },
    {
      label: tr('Đang xử lý', 'In Progress'),
      value: summary.IN_PROGRESS ?? 0,
      color: '#b45309',
      bg: '#fffbeb',
      icon: AlertCircle,
    },
    {
      label: tr('Đã giải quyết', 'Resolved'),
      value: summary.RESOLVED ?? 0,
      color: '#15803d',
      bg: '#f0fdf4',
      icon: CheckCircle2,
    },
  ];

  return (
    <AdminShell>
      <div style={{ marginBottom: '20px' }}>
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
          <LifeBuoy size={13} /> {tr('XỬ LÝ HỖ TRỢ NGƯỜI DÙNG', 'USER SUPPORT QUEUE')}
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
          {tr('Quản lý Yêu cầu Hỗ trợ', 'Support Request Management')}
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
          {tr(
            'Tiếp nhận, phân loại và phản hồi yêu cầu hỗ trợ từ học viên và giảng viên (có ghi nhật ký kiểm toán).',
            'Review, update status, and respond to support requests from students and instructors (audited).'
          )}
        </p>
      </div>

      {/* Stat Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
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

      {/* Filters + Table */}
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
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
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
              placeholder={tr('Tìm theo tiêu đề, mô tả, tên hoặc email...', 'Search subject, description, name or email...')}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <CustomSelect
            ariaLabel={tr('Lọc theo trạng thái', 'Filter by status')}
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            style={{ width: 'auto', minWidth: '165px' }}
            options={[
              { value: 'All', label: tr('Mọi trạng thái', 'All statuses'), dot: '#94a3b8' },
              { value: 'OPEN', label: tr('Chờ xử lý', 'Open'), dot: '#2563eb' },
              { value: 'IN_PROGRESS', label: tr('Đang xử lý', 'In Progress'), dot: '#d97706' },
              { value: 'RESOLVED', label: tr('Đã giải quyết', 'Resolved'), dot: '#16a34a' },
              { value: 'REJECTED', label: tr('Từ chối', 'Rejected'), dot: '#dc2626' },
            ]}
          />

          <CustomSelect
            ariaLabel={tr('Lọc theo phân loại', 'Filter by category')}
            value={categoryFilter}
            onChange={(val) => {
              setCategoryFilter(val);
              setPage(1);
            }}
            style={{ width: 'auto', minWidth: '155px' }}
            options={[
              { value: 'All', label: tr('Mọi phân loại', 'All categories') },
              ...CATEGORIES.map((c) => ({
                value: c.value,
                label: tr(c.vi, c.en),
              })),
            ]}
          />

          <CustomSelect
            ariaLabel={tr('Lọc theo vai trò', 'Filter by role')}
            value={roleFilter}
            onChange={(val) => {
              setRoleFilter(val);
              setPage(1);
            }}
            style={{ width: 'auto', minWidth: '145px' }}
            options={[
              { value: 'All', label: tr('Mọi vai trò', 'All roles') },
              { value: 'STUDENT', label: tr('Học viên', 'Student') },
              { value: 'INSTRUCTOR', label: tr('Giảng viên', 'Instructor') },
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
                <th>ID</th>
                <th style={{ textAlign: 'left' }}>{tr('NGƯỜI GỬI', 'REQUESTER')}</th>
                <th>{tr('PHÂN LOẠI', 'CATEGORY')}</th>
                <th style={{ textAlign: 'left' }}>{tr('TIÊU ĐỀ', 'SUBJECT')}</th>
                <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
                <th>{tr('NGÀY GỬI', 'CREATED AT')}</th>
                <th>{tr('THAO TÁC', 'ACTION')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                    {tr('Đang tải dữ liệu...', 'Loading...')}
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                    {tr('Không có yêu cầu hỗ trợ nào phù hợp.', 'No matching support requests found.')}
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const meta = STATUS_META[item.status] || STATUS_META.OPEN;
                  const roleName = item.user?.role?.name;
                  return (
                    <tr key={item.id}>
                      <td>#{item.id}</td>
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 700, fontSize: '13.5px' }}>{item.user?.fullName || '—'}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.user?.email || '—'}</div>
                        <span
                          style={{
                            display: 'inline-block',
                            marginTop: '3px',
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '1px 7px',
                            borderRadius: '999px',
                            background: String(roleName).toUpperCase() === 'INSTRUCTOR' ? '#f3e8ff' : '#e0f2fe',
                            color: String(roleName).toUpperCase() === 'INSTRUCTOR' ? '#7e22ce' : '#0369a1',
                          }}
                        >
                          {getRoleLabel(roleName)}
                        </span>
                      </td>
                      <td>{getCategoryLabel(item.category)}</td>
                      <td style={{ textAlign: 'left', maxWidth: '280px' }}>
                        <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--text-main)' }}>
                          {item.subject}
                        </div>
                        <div
                          style={{
                            fontSize: '12px',
                            color: 'var(--text-muted)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.description}
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 9px',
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
                      <td style={{ fontSize: '12.5px', whiteSpace: 'nowrap' }}>
                        {formatDateTime(item.createdAt)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openHandleModal(item)}
                        >
                          {tr('Xử lý', 'Handle')}
                        </button>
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

      {/* Handle Request Modal */}
      {activeTarget && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: '600px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>
                {tr(`Xử lý yêu cầu hỗ trợ #${activeTarget.id}`, `Handle Support Request #${activeTarget.id}`)}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  style={{
                    background: 'rgba(148, 163, 184, 0.1)',
                    borderRadius: '10px',
                    padding: '14px',
                    fontSize: '13.5px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                    <span>
                      <strong>{activeTarget.user?.fullName}</strong> ({getRoleLabel(activeTarget.user?.role?.name)}) —{' '}
                      <span style={{ color: 'var(--text-muted)' }}>{activeTarget.user?.email}</span>
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                      {formatDateTime(activeTarget.createdAt)}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 700, marginBottom: '6px' }}>
                    {getCategoryLabel(activeTarget.category)}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '6px', color: 'var(--text-main)' }}>
                    {activeTarget.subject}
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.55, color: 'var(--text-main)' }}>
                    {activeTarget.description}
                  </div>
                  {activeTarget.handledBy && (
                    <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      {tr('Cập nhật gần nhất bởi', 'Last handled by')}: <strong>{activeTarget.handledBy.fullName}</strong>
                      {activeTarget.resolvedAt ? ` • ${formatDateTime(activeTarget.resolvedAt)}` : ''}
                    </div>
                  )}
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="handle-status">
                    {tr('Trạng thái xử lý', 'Resolution status')}
                  </label>
                  <CustomSelect
                    id="handle-status"
                    value={nextStatus}
                    onChange={(val) => setNextStatus(val)}
                    options={[
                      { value: 'OPEN', label: tr('Chờ xử lý', 'Open'), dot: '#2563eb' },
                      { value: 'IN_PROGRESS', label: tr('Đang xử lý', 'In Progress'), dot: '#d97706' },
                      { value: 'RESOLVED', label: tr('Đã giải quyết', 'Resolved'), dot: '#16a34a' },
                      { value: 'REJECTED', label: tr('Từ chối', 'Rejected'), dot: '#dc2626' },
                    ]}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="handle-note">
                    {tr('Phản hồi / Ghi chú xử lý cho người dùng', 'Response / Processing Note')}
                  </label>
                  <textarea
                    id="handle-note"
                    rows={4}
                    className="form-control"
                    maxLength={2000}
                    placeholder={tr(
                      'Nhập hướng dẫn khắc phục, kết quả xử lý hoặc lý do từ chối...',
                      'Enter resolution steps, answer, or rejection reason...'
                    )}
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                  />
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right' }}>
                    {adminNote.length}/2000
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={closeModal} disabled={saving}>
                  {tr('Hủy', 'Cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? tr('Đang lưu...', 'Saving...') : tr('Lưu kết quả xử lý', 'Save Resolution')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
