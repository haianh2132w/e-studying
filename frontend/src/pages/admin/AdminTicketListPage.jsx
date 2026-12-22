import React, { useState, useEffect, useCallback } from 'react';
import {
  LifeBuoy,
  MessageSquare,
  Archive,
  RotateCcw,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  ShieldCheck,
  Send,
  History,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

const STATUS_STYLE = {
  OPEN: { bg: '#dbeafe', color: '#1d4ed8', vi: 'Mới mở', en: 'Open' },
  IN_PROGRESS: { bg: '#fef3c7', color: '#b45309', vi: 'Đang xử lý', en: 'In Progress' },
  RESOLVED: { bg: '#dcfce7', color: '#15803d', vi: 'Đã giải quyết', en: 'Resolved' },
  CLOSED: { bg: '#e2e8f0', color: '#475569', vi: 'Đã đóng', en: 'Closed' },
};

const PRIORITY_STYLE = {
  LOW: { bg: '#f1f5f9', color: '#475569', vi: 'Thấp', en: 'Low' },
  MEDIUM: { bg: '#e0f2fe', color: '#0369a1', vi: 'Trung bình', en: 'Medium' },
  HIGH: { bg: '#ffedd5', color: '#c2410c', vi: 'Cao', en: 'High' },
  URGENT: { bg: '#fee2e2', color: '#b91c1c', vi: 'Khẩn cấp', en: 'Urgent' },
};

const CATEGORY_LABELS = {
  TECHNICAL: { vi: 'Kỹ thuật', en: 'Technical' },
  PAYMENT: { vi: 'Thanh toán', en: 'Payment' },
  COURSE: { vi: 'Khóa học', en: 'Course' },
  ACCOUNT: { vi: 'Tài khoản', en: 'Account' },
  OTHER: { vi: 'Khác', en: 'Other' },
};

const formatDateTime = (val) => {
  if (!val) return '';
  try {
    return new Date(val).toLocaleString();
  } catch {
    return String(val).slice(0, 16).replace('T', ' ');
  }
};

export function AdminTicketListPage() {
  const { isLive, notify } = useApp();
  const { tr } = useLanguage();

  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    archived: 0,
    OPEN: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    CLOSED: 0,
  });
  const [viewTab, setViewTab] = useState('all'); // 'all' | 'pending' | 'resolved' | 'archived'
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [activeTicket, setActiveTicket] = useState(null);
  const [editStatus, setEditStatus] = useState('OPEN');
  const [editPriority, setEditPriority] = useState('MEDIUM');
  const [resolutionNote, setResolutionNote] = useState('');
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTickets = useCallback(async () => {
    if (!isLive) return;
    setLoading(true);
    try {
      const archivedParam = viewTab === 'archived' ? 'archived' : 'all';
      const res = await api.admin.listTickets({
        page: 1,
        limit: 50,
        archived: archivedParam,
        status: statusFilter === 'All' ? undefined : statusFilter,
        category: categoryFilter === 'All' ? undefined : categoryFilter,
        priority: priorityFilter === 'All' ? undefined : priorityFilter,
        q: search.trim() || undefined,
      });
      setTickets(res.items || []);
      if (res.counts) setCounts(res.counts);
    } catch (err) {
      notify(err.message || tr('Không thể tải danh sách ticket.', 'Unable to load tickets.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [isLive, viewTab, statusFilter, categoryFilter, priorityFilter, search, notify, tr]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const displayedTickets = tickets.filter((t) => {
    if (viewTab === 'pending') {
      return !t.archivedAt && (t.status === 'OPEN' || t.status === 'IN_PROGRESS');
    }
    if (viewTab === 'resolved') {
      return t.status === 'RESOLVED' || t.status === 'CLOSED';
    }
    if (viewTab === 'archived') {
      return Boolean(t.archivedAt);
    }
    return true;
  });

  const openHandleModal = async (id) => {
    try {
      const detail = await api.admin.getTicket(id);
      setActiveTicket(detail);
      setEditStatus(detail.status);
      setEditPriority(detail.priority);
      setResolutionNote(detail.resolutionNote || '');
      setReplyText('');
    } catch (err) {
      notify(err.message || tr('Không thể mở ticket.', 'Unable to open ticket.'), 'error');
    }
  };

  const handleSave = async (e, overrideStatus) => {
    if (e) e.preventDefault();
    if (!activeTicket) return;
    setSaving(true);
    try {
      const payload = {
        status: overrideStatus || editStatus,
        priority: editPriority,
        resolutionNote: resolutionNote.trim(),
      };
      if (replyText.trim()) {
        payload.reply = replyText.trim();
      }
      const updated = await api.admin.updateTicket(activeTicket.id, payload);
      setActiveTicket(updated);
      setEditStatus(updated.status);
      setEditPriority(updated.priority);
      setResolutionNote(updated.resolutionNote || '');
      setReplyText('');
      notify(
        tr(
          'Đã lưu ticket và lịch sử giải quyết vào database!',
          'Ticket and resolution history saved to database!'
        ),
        'success'
      );
      await loadTickets();
    } catch (err) {
      notify(err.message || tr('Không thể cập nhật ticket.', 'Unable to update ticket.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id) => {
    if (
      !window.confirm(
        tr(
          `Lưu trữ ticket #${id}? Dữ liệu và lịch sử giải quyết vẫn được giữ vĩnh viễn trong database.`,
          `Archive ticket #${id}? All data and resolution history stay permanently saved in the database.`
        )
      )
    ) {
      return;
    }
    try {
      await api.admin.archiveTicket(id);
      notify(
        tr(
          `Đã chuyển ticket #${id} vào mục lưu trữ (vẫn lưu trong DB).`,
          `Ticket #${id} archived (permanently kept in DB).`
        ),
        'info'
      );
      if (activeTicket?.id === id) {
        const refreshed = await api.admin.getTicket(id).catch(() => null);
        setActiveTicket(refreshed);
      }
      await loadTickets();
    } catch (err) {
      notify(err.message || tr('Không thể lưu trữ ticket.', 'Unable to archive ticket.'), 'error');
    }
  };

  const handleRestore = async (id) => {
    try {
      const restored = await api.admin.restoreTicket(id);
      if (activeTicket?.id === id) setActiveTicket(restored);
      notify(tr(`Đã khôi phục ticket #${id}.`, `Restored ticket #${id}.`), 'success');
      await loadTickets();
    } catch (err) {
      notify(err.message || tr('Không thể khôi phục ticket.', 'Unable to restore ticket.'), 'error');
    }
  };

  return (
    <DashboardLayout mode="admin">
      <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <LifeBuoy size={26} /> {tr('Quản lý Ticket Hỗ trợ', 'Support Tickets Management')}
      </h1>
      <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '20px' }}>
        {tr(
          'Mọi ticket và kết quả giải quyết đều được lưu vĩnh viễn trong MySQL (không xóa mất dữ liệu khi lưu trữ hoặc tải lại trang).',
          'All tickets and resolution histories are permanently stored in MySQL and preserved when archived or refreshed.'
        )}
      </p>

      {/* Stat Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px',
          marginBottom: '20px',
        }}
      >
        {[
          { label: tr('Tổng Ticket (DB)', 'Total Tickets (DB)'), value: counts.total, color: '#0066ff', bg: '#eff6ff', icon: <LifeBuoy size={20} color="#0066ff" /> },
          { label: tr('Mới mở', 'Open'), value: counts.OPEN, color: '#1d4ed8', bg: '#dbeafe', icon: <AlertCircle size={20} color="#1d4ed8" /> },
          { label: tr('Đang xử lý', 'In Progress'), value: counts.IN_PROGRESS, color: '#b45309', bg: '#fef3c7', icon: <Clock size={20} color="#b45309" /> },
          { label: tr('Đã giải quyết', 'Resolved'), value: counts.RESOLVED, color: '#15803d', bg: '#dcfce7', icon: <CheckCircle2 size={20} color="#15803d" /> },
          { label: tr('Đã lưu trữ', 'Archived'), value: counts.archived ?? 0, color: '#475569', bg: '#e2e8f0', icon: <Archive size={20} color="#475569" /> },
        ].map((card) => (
          <div
            key={card.label}
            className="card"
            style={{ padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>{card.label}</div>
              <div style={{ fontSize: '26px', fontWeight: 800, color: card.color }}>{card.value}</div>
            </div>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* View Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {[
          { key: 'all', label: tr(`Tất cả (${counts.total})`, `All (${counts.total})`) },
          {
            key: 'pending',
            label: tr(
              `Đang chờ xử lý (${(counts.OPEN || 0) + (counts.IN_PROGRESS || 0)})`,
              `Pending (${(counts.OPEN || 0) + (counts.IN_PROGRESS || 0)})`
            ),
          },
          {
            key: 'resolved',
            label: tr(
              `Lịch sử đã giải quyết (${(counts.RESOLVED || 0) + (counts.CLOSED || 0)})`,
              `Resolved History (${(counts.RESOLVED || 0) + (counts.CLOSED || 0)})`
            ),
            icon: <History size={14} />,
          },
          {
            key: 'archived',
            label: tr(`Đã lưu trữ (${counts.archived || 0})`, `Archived (${counts.archived || 0})`),
            icon: <Archive size={14} />,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setViewTab(tab.key);
              setStatusFilter('All');
            }}
            className={`btn btn-sm ${viewTab === tab.key ? 'btn-primary' : 'btn-light'}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          marginBottom: '18px',
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr',
          gap: '12px',
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          className="form-control"
          placeholder={tr('Tìm theo tiêu đề, mô tả, ghi chú giải quyết, tên hoặc email...', 'Search subject, description, resolution note, name or email...')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="form-control" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">{tr('Tất cả trạng thái', 'All Statuses')}</option>
          {Object.entries(STATUS_STYLE).map(([k, v]) => (
            <option key={k} value={k}>{tr(v.vi, v.en)}</option>
          ))}
        </select>
        <select className="form-control" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="All">{tr('Tất cả danh mục', 'All Categories')}</option>
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{tr(v.vi, v.en)}</option>
          ))}
        </select>
        <select className="form-control" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="All">{tr('Tất cả ưu tiên', 'All Priorities')}</option>
          {Object.entries(PRIORITY_STYLE).map(([k, v]) => (
            <option key={k} value={k}>{tr(v.vi, v.en)}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: '22px', overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>{tr('TIÊU ĐỀ & KẾT QUẢ', 'SUBJECT & RESOLUTION')}</th>
              <th style={{ textAlign: 'left' }}>{tr('NGƯỜI GỬI', 'SUBMITTER')}</th>
              <th>{tr('DANH MỤC', 'CATEGORY')}</th>
              <th>{tr('ƯU TIÊN', 'PRIORITY')}</th>
              <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
              <th>{tr('NGƯỜI XỬ LÝ', 'RESOLVED BY')}</th>
              <th>{tr('PHẢN HỒI', 'REPLIES')}</th>
              <th>{tr('CẬP NHẬT', 'UPDATED')}</th>
              <th>{tr('THAO TÁC', 'ACTIONS')}</th>
            </tr>
          </thead>
          <tbody>
            {loading && displayedTickets.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  {tr('Đang tải...', 'Loading...')}
                </td>
              </tr>
            ) : displayedTickets.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  {tr('Chưa có ticket nào trong mục này.', 'No tickets found in this view.')}
                </td>
              </tr>
            ) : (
              displayedTickets.map((t) => {
                const st = STATUS_STYLE[t.status] || STATUS_STYLE.OPEN;
                const pr = PRIORITY_STYLE[t.priority] || PRIORITY_STYLE.MEDIUM;
                const cat = CATEGORY_LABELS[t.category] || CATEGORY_LABELS.OTHER;
                return (
                  <tr key={t.id} style={{ opacity: t.archivedAt ? 0.85 : 1 }}>
                    <td>#{t.id}</td>
                    <td style={{ textAlign: 'left', maxWidth: '280px' }}>
                      <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span>{t.subject}</span>
                        {t.archivedAt && (
                          <span className="badge-pill" style={{ background: '#e2e8f0', color: '#475569', fontSize: '10px' }}>
                            {tr('Lưu trữ', 'Archived')}
                          </span>
                        )}
                      </div>
                      {t.resolutionNote && (
                        <div
                          style={{
                            fontSize: '12px',
                            color: '#15803d',
                            marginTop: '3px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={t.resolutionNote}
                        >
                          ✓ {t.resolutionNote}
                        </div>
                      )}
                    </td>
                    <td style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{t.user?.fullName}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t.user?.email}</div>
                    </td>
                    <td>{tr(cat.vi, cat.en)}</td>
                    <td>
                      <span className="badge-pill" style={{ background: pr.bg, color: pr.color }}>
                        {tr(pr.vi, pr.en)}
                      </span>
                    </td>
                    <td>
                      <span className="badge-pill" style={{ background: st.bg, color: st.color }}>
                        {tr(st.vi, st.en)}
                      </span>
                    </td>
                    <td style={{ fontSize: '12.5px' }}>
                      {t.resolvedBy ? (
                        <div>
                          <div style={{ fontWeight: 600 }}>{t.resolvedBy.fullName}</div>
                          {t.resolvedAt && (
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              {formatDateTime(t.resolvedAt)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <MessageSquare size={14} /> {t._count?.messages ?? 0}
                      </span>
                    </td>
                    <td style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{formatDateTime(t.updatedAt)}</td>
                    <td>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openHandleModal(t.id)}>
                          {t.status === 'RESOLVED' || t.status === 'CLOSED'
                            ? tr('Xem / Sửa', 'View / Edit')
                            : tr('Xử lý', 'Handle')}
                        </button>
                        {t.archivedAt ? (
                          <button
                            type="button"
                            className="btn btn-light btn-sm"
                            onClick={() => handleRestore(t.id)}
                            title={tr('Khôi phục khỏi lưu trữ', 'Restore from archive')}
                          >
                            <RotateCcw size={14} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-light btn-sm"
                            onClick={() => handleArchive(t.id)}
                            title={tr('Lưu trữ (vẫn giữ trong DB)', 'Archive (kept in DB)')}
                          >
                            <Archive size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Handle Ticket Modal */}
      {activeTicket && (
        <div className="modal-backdrop" onClick={() => setActiveTicket(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: '720px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span>
                    Ticket #{activeTicket.id} • {activeTicket.user?.fullName} ({activeTicket.user?.email})
                  </span>
                  {activeTicket.archivedAt && (
                    <span className="badge-pill" style={{ background: '#e2e8f0', color: '#475569', fontSize: '10.5px' }}>
                      {tr('Đã lưu trữ (vẫn trong DB)', 'Archived (kept in DB)')}
                    </span>
                  )}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0 }}>{activeTicket.subject}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ overflowY: 'auto', flex: 1 }}>
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'rgba(148,163,184,0.08)',
                  marginBottom: '16px',
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  {tr(
                    (CATEGORY_LABELS[activeTicket.category] || CATEGORY_LABELS.OTHER).vi,
                    (CATEGORY_LABELS[activeTicket.category] || CATEGORY_LABELS.OTHER).en
                  )}{' '}
                  • {formatDateTime(activeTicket.createdAt)}
                </div>
                <div style={{ fontSize: '14.5px', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                  {activeTicket.description}
                </div>
              </div>

              {(activeTicket.resolutionNote || activeTicket.resolvedAt) && (
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: '1px solid #86efac',
                    background: 'rgba(34,197,94,0.08)',
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#15803d', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={15} />
                    {tr('Kết quả đã lưu trong database', 'Saved Resolution Record')}
                  </div>
                  {activeTicket.resolutionNote && (
                    <div style={{ fontSize: '14px', lineHeight: 1.55, whiteSpace: 'pre-line', marginBottom: '4px' }}>
                      {activeTicket.resolutionNote}
                    </div>
                  )}
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {activeTicket.resolvedBy?.fullName && (
                      <>
                        {tr('Người xử lý', 'Resolved by')}: <strong>{activeTicket.resolvedBy.fullName}</strong>
                        {activeTicket.resolvedAt ? ' • ' : ''}
                      </>
                    )}
                    {activeTicket.resolvedAt && formatDateTime(activeTicket.resolvedAt)}
                  </div>
                </div>
              )}

              <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '10px' }}>
                {tr('Lịch sử trao đổi', 'Conversation')} ({activeTicket.messages?.length || 0})
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
                {(activeTicket.messages || []).length === 0 ? (
                  <div style={{ fontSize: '13.5px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    {tr('Chưa có phản hồi nào.', 'No replies yet.')}
                  </div>
                ) : (
                  activeTicket.messages.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        border: m.isAdmin ? '1px solid #93c5fd' : '1px solid var(--border-color)',
                        background: m.isAdmin ? 'rgba(59,130,246,0.08)' : 'var(--bg-card)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {m.isAdmin && <ShieldCheck size={14} color="#0066ff" />}
                          {m.sender?.fullName || (m.isAdmin ? 'Admin' : 'User')}
                          {m.isAdmin && (
                            <span className="badge-pill" style={{ background: '#dbeafe', color: '#1d4ed8', fontSize: '10.5px', padding: '1px 7px' }}>
                              Admin
                            </span>
                          )}
                        </span>
                        <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                          {formatDateTime(m.createdAt)}
                        </span>
                      </div>
                      <div style={{ fontSize: '14px', lineHeight: 1.55, whiteSpace: 'pre-line' }}>{m.content}</div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSave}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">{tr('Trạng thái', 'Status')}</label>
                    <select className="form-control" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                      {Object.entries(STATUS_STYLE).map(([k, v]) => (
                        <option key={k} value={k}>{tr(v.vi, v.en)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">{tr('Mức độ ưu tiên', 'Priority')}</label>
                    <select className="form-control" value={editPriority} onChange={(e) => setEditPriority(e.target.value)}>
                      {Object.entries(PRIORITY_STYLE).map(([k, v]) => (
                        <option key={k} value={k}>{tr(v.vi, v.en)}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {tr(
                      'Ghi chú kết quả giải quyết (lưu vĩnh viễn trong DB)',
                      'Resolution Summary (saved permanently in DB)'
                    )}
                  </label>
                  <textarea
                    rows={2}
                    className="form-control"
                    maxLength={3000}
                    placeholder={tr(
                      'Tóm tắt nguyên nhân và cách đã giải quyết vấn đề này...',
                      'Summarize root cause and how this issue was resolved...'
                    )}
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{tr('Phản hồi của Admin', 'Admin Reply')}</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    maxLength={3000}
                    placeholder={tr('Nhập phản hồi hướng dẫn hoặc giải quyết vấn đề cho người dùng...', 'Write your response or resolution notes...')}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <button
                    type="button"
                    className="btn btn-success"
                    disabled={saving || activeTicket.status === 'RESOLVED'}
                    onClick={() => handleSave(null, 'RESOLVED')}
                  >
                    <CheckCircle2 size={15} /> {tr('Đánh dấu đã giải quyết', 'Mark Resolved')}
                  </button>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn btn-light" onClick={() => setActiveTicket(null)}>
                      {tr('Đóng', 'Close')}
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      <Send size={14} /> {saving ? tr('Đang lưu...', 'Saving...') : tr('Lưu & Phản hồi', 'Save & Reply')}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
