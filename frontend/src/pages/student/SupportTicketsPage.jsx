import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LifeBuoy,
  Plus,
  Search,
  MessageSquare,
  Send,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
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

export function SupportTicketsPage() {
  const { isLive, currentUser, notify } = useApp();
  const { tr } = useLanguage();

  const [tickets, setTickets] = useState([]);
  const [counts, setCounts] = useState({ total: 0, OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    category: 'TECHNICAL',
    priority: 'MEDIUM',
    description: '',
  });
  const [creating, setCreating] = useState(false);

  const [activeTicket, setActiveTicket] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const loadTickets = useCallback(async () => {
    if (!isLive || !currentUser) return;
    setLoading(true);
    try {
      const res = await api.tickets.listMine({
        page: 1,
        limit: 50,
        status: statusFilter === 'All' ? undefined : statusFilter,
        q: search.trim() || undefined,
      });
      setTickets(res.items || []);
      if (res.counts) setCounts(res.counts);
    } catch (err) {
      notify(err.message || tr('Không thể tải danh sách ticket.', 'Unable to load tickets.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [isLive, currentUser, statusFilter, search, notify, tr]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const openTicketDetail = async (id) => {
    setDetailLoading(true);
    setReplyText('');
    try {
      const detail = await api.tickets.getMine(id);
      setActiveTicket(detail);
    } catch (err) {
      notify(err.message || tr('Không thể mở chi tiết ticket.', 'Unable to open ticket.'), 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!isLive) {
      notify(tr('Hệ thống backend chưa kết nối.', 'Backend is offline.'), 'error');
      return;
    }
    setCreating(true);
    try {
      const created = await api.tickets.create({
        subject: form.subject.trim(),
        category: form.category,
        priority: form.priority,
        description: form.description.trim(),
      });
      notify(tr('Đã gửi ticket hỗ trợ tới Admin!', 'Support ticket submitted to Admin!'), 'success');
      setCreateOpen(false);
      setForm({ subject: '', category: 'TECHNICAL', priority: 'MEDIUM', description: '' });
      setActiveTicket(created);
      await loadTickets();
    } catch (err) {
      notify(err.message || tr('Không thể tạo ticket.', 'Unable to create ticket.'), 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const updated = await api.tickets.replyMine(activeTicket.id, replyText.trim());
      setActiveTicket(updated);
      setReplyText('');
      notify(tr('Đã gửi phản hồi.', 'Reply sent.'), 'success');
      await loadTickets();
    } catch (err) {
      notify(err.message || tr('Không thể gửi phản hồi.', 'Unable to send reply.'), 'error');
    } finally {
      setSendingReply(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!activeTicket) return;
    try {
      const updated = await api.tickets.closeMine(activeTicket.id);
      setActiveTicket(updated);
      notify(tr('Đã đóng ticket.', 'Ticket closed.'), 'info');
      await loadTickets();
    } catch (err) {
      notify(err.message || tr('Không thể đóng ticket.', 'Unable to close ticket.'), 'error');
    }
  };

  return (
    <PublicLayout>
      <div className="container-main">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <LifeBuoy size={28} color="#0066ff" />
              {tr('Hỗ trợ & Ticket', 'Support Tickets')}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', margin: 0 }}>
              {tr(
                'Gặp sự cố về kỹ thuật, thanh toán, khóa học hoặc tài khoản? Gửi ticket để Admin kiểm tra và giải quyết.',
                'Facing an issue with courses, payments, or your account? Submit a ticket for Admin support.'
              )}
            </p>
          </div>
          {currentUser && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setCreateOpen(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={18} /> {tr('Tạo Ticket mới', 'New Ticket')}
            </button>
          )}
        </div>

        {!currentUser ? (
          <div className="card" style={{ padding: '44px 28px', textAlign: 'center' }}>
            <LifeBuoy size={44} color="#0066ff" style={{ marginBottom: '12px' }} />
            <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
              {tr('Đăng nhập để gửi Ticket hỗ trợ', 'Sign in to submit a Support Ticket')}
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 20px', fontSize: '14.5px' }}>
              {tr(
                'Vui lòng đăng nhập để tạo yêu cầu hỗ trợ, theo dõi trạng thái xử lý và trao đổi trực tiếp với đội ngũ Admin.',
                'Please sign in to create support requests, track resolution status, and chat with Admin.'
              )}
            </p>
            <Link to="/login" className="btn btn-primary">
              {tr('Đăng nhập ngay', 'Sign in now')}
            </Link>
          </div>
        ) : (
          <>
            {/* Status Counters */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '14px',
                marginBottom: '20px',
              }}
            >
              {[
                { key: 'OPEN', icon: <AlertCircle size={18} color="#1d4ed8" />, value: counts.OPEN },
                { key: 'IN_PROGRESS', icon: <Clock size={18} color="#b45309" />, value: counts.IN_PROGRESS },
                { key: 'RESOLVED', icon: <CheckCircle2 size={18} color="#15803d" />, value: counts.RESOLVED },
                { key: 'CLOSED', icon: <Lock size={18} color="#475569" />, value: counts.CLOSED },
              ].map((stat) => {
                const st = STATUS_STYLE[stat.key];
                const isSelected = statusFilter === stat.key;
                return (
                  <button
                    key={stat.key}
                    type="button"
                    onClick={() => setStatusFilter(isSelected ? 'All' : stat.key)}
                    className="card"
                    style={{
                      padding: '16px 18px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      border: isSelected ? `2px solid ${st.color}` : '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {tr(st.vi, st.en)}
                      </div>
                      <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '2px' }}>{stat.value}</div>
                    </div>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: st.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {stat.icon}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Filter Bar */}
            <div
              className="card"
              style={{
                padding: '14px 18px',
                marginBottom: '18px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
              }}
            >
              <div style={{ position: 'relative', flex: '1 1 260px' }}>
                <Search
                  size={16}
                  color="#94a3b8"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '36px' }}
                  placeholder={tr('Tìm ticket theo tiêu đề hoặc nội dung...', 'Search tickets by subject or description...')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                className="form-control"
                style={{ width: '190px' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">{tr('Tất cả trạng thái', 'All Statuses')}</option>
                {Object.entries(STATUS_STYLE).map(([key, st]) => (
                  <option key={key} value={key}>{tr(st.vi, st.en)}</option>
                ))}
              </select>
            </div>

            {/* Ticket List */}
            {loading && tickets.length === 0 ? (
              <div className="card" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                {tr('Đang tải danh sách ticket...', 'Loading tickets...')}
              </div>
            ) : tickets.length === 0 ? (
              <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '14px' }}>
                  {tr('Bạn chưa có ticket nào phù hợp.', 'No tickets found.')}
                </p>
                <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
                  <Plus size={16} /> {tr('Gửi Ticket đầu tiên', 'Submit your first ticket')}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {tickets.map((t) => {
                  const st = STATUS_STYLE[t.status] || STATUS_STYLE.OPEN;
                  const pr = PRIORITY_STYLE[t.priority] || PRIORITY_STYLE.MEDIUM;
                  const cat = CATEGORY_LABELS[t.category] || CATEGORY_LABELS.OTHER;
                  return (
                    <div
                      key={t.id}
                      className="card"
                      onClick={() => openTicketDetail(t.id)}
                      style={{
                        padding: '18px 22px',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                      }}
                    >
                      <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                          <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-muted)' }}>
                            #{t.id}
                          </span>
                          <span className="badge-pill" style={{ background: st.bg, color: st.color }}>
                            {tr(st.vi, st.en)}
                          </span>
                          <span className="badge-pill" style={{ background: pr.bg, color: pr.color }}>
                            {tr(pr.vi, pr.en)}
                          </span>
                          <span className="badge-pill" style={{ background: 'rgba(148,163,184,0.16)', color: 'var(--text-main)' }}>
                            {tr(cat.vi, cat.en)}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>{t.subject}</h3>
                        <p
                          style={{
                            fontSize: '13.5px',
                            color: 'var(--text-muted)',
                            margin: 0,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {t.description}
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <MessageSquare size={15} /> {t._count?.messages ?? 0}
                        </span>
                        <span>{formatDateTime(t.updatedAt)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Ticket Modal */}
      {createOpen && (
        <div className="modal-backdrop" onClick={() => setCreateOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: '560px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
                {tr('Tạo Ticket hỗ trợ mới', 'Create Support Ticket')}
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">{tr('Tiêu đề vấn đề', 'Subject')}</label>
                  <input
                    type="text"
                    className="form-control"
                    maxLength={200}
                    required
                    placeholder={tr('Ví dụ: Không truy cập được bài học sau khi thanh toán', 'e.g. Cannot access lessons after payment')}
                    value={form.subject}
                    onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">{tr('Danh mục', 'Category')}</label>
                    <select
                      className="form-control"
                      value={form.category}
                      onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    >
                      {Object.entries(CATEGORY_LABELS).map(([key, c]) => (
                        <option key={key} value={key}>{tr(c.vi, c.en)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{tr('Mức độ ưu tiên', 'Priority')}</label>
                    <select
                      className="form-control"
                      value={form.priority}
                      onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    >
                      {Object.entries(PRIORITY_STYLE).map(([key, p]) => (
                        <option key={key} value={key}>{tr(p.vi, p.en)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{tr('Mô tả chi tiết', 'Description')}</label>
                  <textarea
                    rows={5}
                    className="form-control"
                    maxLength={4000}
                    required
                    placeholder={tr('Mô tả rõ lỗi bạn gặp phải, các bước dẫn đến lỗi hoặc thông tin liên quan...', 'Describe the issue in detail so Admin can resolve it quickly...')}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setCreateOpen(false)}>
                  {tr('Hủy', 'Cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? tr('Đang gửi...', 'Submitting...') : tr('Gửi Ticket', 'Submit Ticket')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Detail & Thread Modal */}
      {(activeTicket || detailLoading) && (
        <div className="modal-backdrop" onClick={() => setActiveTicket(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            style={{ maxWidth: '680px', maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading && !activeTicket ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                {tr('Đang tải chi tiết ticket...', 'Loading ticket details...')}
              </div>
            ) : activeTicket && (
              <>
                <div className="modal-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)' }}>
                        Ticket #{activeTicket.id}
                      </span>
                      <span
                        className="badge-pill"
                        style={{
                          background: (STATUS_STYLE[activeTicket.status] || STATUS_STYLE.OPEN).bg,
                          color: (STATUS_STYLE[activeTicket.status] || STATUS_STYLE.OPEN).color,
                        }}
                      >
                        {tr(
                          (STATUS_STYLE[activeTicket.status] || STATUS_STYLE.OPEN).vi,
                          (STATUS_STYLE[activeTicket.status] || STATUS_STYLE.OPEN).en
                        )}
                      </span>
                      <span
                        className="badge-pill"
                        style={{
                          background: (PRIORITY_STYLE[activeTicket.priority] || PRIORITY_STYLE.MEDIUM).bg,
                          color: (PRIORITY_STYLE[activeTicket.priority] || PRIORITY_STYLE.MEDIUM).color,
                        }}
                      >
                        {tr(
                          (PRIORITY_STYLE[activeTicket.priority] || PRIORITY_STYLE.MEDIUM).vi,
                          (PRIORITY_STYLE[activeTicket.priority] || PRIORITY_STYLE.MEDIUM).en
                        )}
                      </span>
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
                      marginBottom: '18px',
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
                        marginBottom: '18px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 700,
                          color: '#15803d',
                          marginBottom: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <CheckCircle2 size={15} />
                        {tr('Kết quả giải quyết từ Admin', 'Resolution Summary')}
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
                    {tr('Trao đổi xử lý', 'Conversation')} ({activeTicket.messages?.length || 0})
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                    {(activeTicket.messages || []).length === 0 ? (
                      <div style={{ fontSize: '13.5px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        {tr('Chưa có phản hồi nào. Admin sẽ sớm hỗ trợ bạn.', 'No replies yet. Admin will respond soon.')}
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
                              {m.sender?.fullName || (m.isAdmin ? 'Admin' : tr('Bạn', 'You'))}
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

                  {activeTicket.status === 'CLOSED' ? (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        background: 'rgba(148,163,184,0.14)',
                        fontSize: '13.5px',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {tr('Ticket này đã được đóng.', 'This ticket has been closed.')}
                    </div>
                  ) : (
                    <form onSubmit={handleReply}>
                      {activeTicket.status === 'RESOLVED' && (
                        <div style={{ fontSize: '12.5px', color: '#b45309', marginBottom: '6px' }}>
                          {tr(
                            'Nếu vấn đề chưa được giải quyết triệt để, gửi phản hồi sẽ tự động mở lại ticket.',
                            'Replying to a resolved ticket will automatically reopen it.'
                          )}
                        </div>
                      )}
                      <textarea
                        rows={3}
                        className="form-control"
                        maxLength={3000}
                        placeholder={tr('Nhập phản hồi thêm cho Admin...', 'Write a follow-up message...')}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        style={{ marginBottom: '10px' }}
                        required
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                        <button
                          type="button"
                          className="btn btn-light"
                          onClick={handleCloseTicket}
                        >
                          <Lock size={14} /> {tr('Đóng Ticket', 'Close Ticket')}
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={sendingReply || !replyText.trim()}>
                          <Send size={14} /> {sendingReply ? tr('Đang gửi...', 'Sending...') : tr('Gửi phản hồi', 'Send Reply')}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
