import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LifeBuoy,
  Send,
  Lock,
  Shield,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

const CATEGORIES = [
  { value: 'TECHNICAL', vi: 'Lỗi kỹ thuật', en: 'Technical Issue' },
  { value: 'PAYMENT', vi: 'Thanh toán & Đăng ký', en: 'Payment & Enrollment' },
  { value: 'COURSE', vi: 'Nội dung khóa học / lớp học', en: 'Course / Class Content' },
  { value: 'ACCOUNT', vi: 'Tài khoản & Đăng nhập', en: 'Account & Login' },
  { value: 'OTHER', vi: 'Khác', en: 'Other' },
];

const STATUS_META = {
  OPEN: {
    vi: 'Chờ xử lý',
    en: 'Open',
    bg: '#eff6ff',
    color: '#1d4ed8',
    border: '#bfdbfe',
    icon: Clock,
  },
  IN_PROGRESS: {
    vi: 'Đang xử lý',
    en: 'In Progress',
    bg: '#fffbeb',
    color: '#b45309',
    border: '#fde68a',
    icon: AlertCircle,
  },
  RESOLVED: {
    vi: 'Đã giải quyết',
    en: 'Resolved',
    bg: '#f0fdf4',
    color: '#15803d',
    border: '#bbf7d0',
    icon: CheckCircle2,
  },
  REJECTED: {
    vi: 'Từ chối',
    en: 'Rejected',
    bg: '#fef2f2',
    color: '#b91c1c',
    border: '#fecaca',
    icon: XCircle,
  },
};

const formatDateTime = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export function SupportPage() {
  const { currentUser, authLoading, backendStatus, notify } = useApp();
  const { tr } = useLanguage();
  const navigate = useNavigate();

  const [category, setCategory] = useState('TECHNICAL');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loadingList, setLoadingList] = useState(false);

  const canSubmit =
    currentUser && (currentUser.role === 'Student' || currentUser.role === 'Instructor');

  const getCategoryLabel = (val) => {
    const found = CATEGORIES.find((c) => c.value === val);
    return found ? tr(found.vi, found.en) : val;
  };

  const loadMine = useCallback(async () => {
    if (!canSubmit) return;
    setLoadingList(true);
    try {
      const res = await api.support.listMine({
        page,
        limit: 10,
        status: statusFilter !== 'All' ? statusFilter : undefined,
      });
      setItems(res.items || []);
      setTotal(res.total ?? 0);
      setTotalPages(Math.max(1, res.totalPages ?? 1));
    } catch (err) {
      notify(err.message || tr('Không thể tải danh sách yêu cầu hỗ trợ.', 'Failed to load support requests.'), 'error');
    } finally {
      setLoadingList(false);
    }
  }, [canSubmit, page, statusFilter, notify, tr]);

  useEffect(() => {
    void loadMine();
  }, [loadMine]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedSubject = subject.trim();
    const trimmedDesc = description.trim();
    if (trimmedSubject.length < 5) {
      notify(tr('Tiêu đề phải có ít nhất 5 ký tự.', 'Subject must be at least 5 characters.'), 'error');
      return;
    }
    if (trimmedDesc.length < 10) {
      notify(tr('Mô tả chi tiết phải có ít nhất 10 ký tự.', 'Description must be at least 10 characters.'), 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.support.create({
        category,
        subject: trimmedSubject,
        description: trimmedDesc,
      });
      notify(
        tr('Đã gửi yêu cầu hỗ trợ thành công! Quản trị viên sẽ phản hồi sớm nhất.', 'Support request submitted! An admin will respond soon.'),
        'success'
      );
      setSubject('');
      setDescription('');
      setCategory('TECHNICAL');
      if (statusFilter !== 'All') {
        setStatusFilter('All');
      }
      if (page !== 1) {
        setPage(1);
      } else {
        await loadMine();
      }
    } catch (err) {
      notify(err.message || tr('Không thể gửi yêu cầu hỗ trợ.', 'Failed to submit support request.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFilterChange = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  return (
    <PublicLayout>
      <div className="container-main" style={{ paddingTop: '32px', paddingBottom: '56px', maxWidth: '1040px' }}>
        {/* Header */}
        <div style={{ marginBottom: '26px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              fontSize: '12px',
              fontWeight: 700,
              marginBottom: '10px',
            }}
          >
            <LifeBuoy size={14} /> {tr('TRUNG TÂM HỖ TRỢ NGƯỜI DÙNG', 'USER SUPPORT CENTER')}
          </div>
          <h1 style={{ fontSize: '30px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
            {tr('Hỗ trợ & Báo cáo sự cố', 'Support & Issue Reporting')}
          </h1>
          <p style={{ fontSize: '15px', color: 'var(--text-muted)', margin: 0, maxWidth: '720px' }}>
            {tr(
              'Gửi yêu cầu hỗ trợ khi bạn gặp vấn đề về kỹ thuật, thanh toán, khóa học hoặc tài khoản. Chỉ học viên và giảng viên đã đăng nhập mới có thể gửi yêu cầu.',
              'Submit a support request if you run into technical, payment, course, or account issues. Only signed-in students and instructors can submit requests.'
            )}
          </p>
        </div>

        {/* Loading session */}
        {authLoading || backendStatus === 'checking' ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {tr('Đang kiểm tra trạng thái đăng nhập...', 'Checking authentication status...')}
          </div>
        ) : !currentUser ? (
          /* Guest Gate */
          <div
            className="card"
            style={{
              padding: '44px 32px',
              textAlign: 'center',
              maxWidth: '640px',
              margin: '24px auto 0',
            }}
          >
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
              }}
            >
              <Lock size={30} />
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '10px', color: 'var(--text-main)' }}>
              {tr('Vui lòng đăng nhập để gửi yêu cầu hỗ trợ', 'Sign in required to submit a support request')}
            </h2>
            <p style={{ fontSize: '14.5px', color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: '26px' }}>
              {tr(
                'Để đảm bảo xác minh danh tính và theo dõi tiến độ xử lý, chỉ tài khoản Học viên hoặc Giảng viên đã đăng nhập mới được gửi yêu cầu hỗ trợ trên hệ thống.',
                'To verify your identity and track resolution progress, only signed-in Student or Instructor accounts can submit support requests.'
              )}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/login', { state: { from: '/support' } })}
              >
                {tr('Đăng nhập để gửi yêu cầu', 'Sign in to submit request')}
              </button>
              <Link to="/register" className="btn btn-outline-primary">
                {tr('Đăng ký tài khoản', 'Create an account')}
              </Link>
            </div>
          </div>
        ) : currentUser.role === 'Admin' ? (
          /* Admin Redirect Notice */
          <div
            className="card"
            style={{
              padding: '40px 32px',
              textAlign: 'center',
              maxWidth: '640px',
              margin: '24px auto 0',
            }}
          >
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '18px',
              }}
            >
              <Shield size={30} />
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '10px', color: 'var(--text-main)' }}>
              {tr('Bạn đang đăng nhập với quyền Quản trị viên', 'You are signed in as an Administrator')}
            </h2>
            <p style={{ fontSize: '14.5px', color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: '24px' }}>
              {tr(
                'Tài khoản Admin dùng để tiếp nhận và xử lý yêu cầu hỗ trợ từ học viên và giảng viên, không gửi yêu cầu tại đây.',
                'Admin accounts manage and resolve support requests from students and instructors rather than submitting new ones here.'
              )}
            </p>
            <Link to="/admin/support" className="btn btn-primary">
              {tr('Đi tới trang xử lý yêu cầu', 'Go to Admin Support Console')}
            </Link>
          </div>
        ) : (
          /* Student / Instructor Workspace */
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '24px' }}>
            {/* Submit Form Card */}
            <div className="card" style={{ padding: '26px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {tr('Gửi yêu cầu hỗ trợ mới', 'Submit a new support request')}
                </h2>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                  }}
                >
                  {currentUser.role === 'Instructor'
                    ? tr('Giảng viên', 'Instructor')
                    : tr('Học viên', 'Student')}{' '}
                  • {currentUser.fullName}
                </span>
              </div>

              <form onSubmit={handleSubmit}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '16px',
                    marginBottom: '16px',
                  }}
                >
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="support-category">
                      {tr('Loại vấn đề', 'Category')}
                    </label>
                    <select
                      id="support-category"
                      className="form-control"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {tr(c.vi, c.en)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="support-subject">
                      {tr('Tiêu đề yêu cầu', 'Subject')} *
                    </label>
                    <input
                      id="support-subject"
                      type="text"
                      className="form-control"
                      placeholder={tr('Ví dụ: Không thể phát video bài 3 khóa React', 'e.g. Cannot play video in React lesson 3')}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      minLength={5}
                      maxLength={200}
                      required
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '18px' }}>
                  <label className="form-label" htmlFor="support-description">
                    {tr('Mô tả chi tiết vấn đề', 'Detailed description')} *
                  </label>
                  <textarea
                    id="support-description"
                    rows={4}
                    className="form-control"
                    placeholder={tr(
                      'Mô tả rõ bước xảy ra lỗi, thông báo lỗi hiển thị hoặc thông tin khóa học/đơn thanh toán liên quan...',
                      'Describe what happened, any error message shown, and the relevant course or payment details...'
                    )}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    minLength={10}
                    maxLength={3000}
                    required
                  />
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', textAlign: 'right' }}>
                    {description.length}/3000
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    <Send size={15} />
                    {submitting
                      ? tr('Đang gửi yêu cầu...', 'Submitting...')
                      : tr('Gửi yêu cầu hỗ trợ', 'Submit Request')}
                  </button>
                </div>
              </form>
            </div>

            {/* My Requests History */}
            <div className="card" style={{ padding: '26px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '18px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '19px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                    {tr('Yêu cầu đã gửi của tôi', 'My Support Requests')} ({total})
                  </h2>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <select
                    aria-label={tr('Lọc theo trạng thái', 'Filter by status')}
                    className="form-control"
                    style={{ width: 'auto', minWidth: '160px', padding: '7px 12px' }}
                    value={statusFilter}
                    onChange={(e) => handleFilterChange(e.target.value)}
                  >
                    <option value="All">{tr('Tất cả trạng thái', 'All statuses')}</option>
                    <option value="OPEN">{tr('Chờ xử lý', 'Open')}</option>
                    <option value="IN_PROGRESS">{tr('Đang xử lý', 'In Progress')}</option>
                    <option value="RESOLVED">{tr('Đã giải quyết', 'Resolved')}</option>
                    <option value="REJECTED">{tr('Từ chối', 'Rejected')}</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-light btn-sm"
                    onClick={() => void loadMine()}
                    disabled={loadingList}
                    title={tr('Tải lại', 'Refresh')}
                  >
                    <RefreshCw size={14} /> {tr('Làm mới', 'Refresh')}
                  </button>
                </div>
              </div>

              {loadingList ? (
                <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  {tr('Đang tải danh sách yêu cầu...', 'Loading your requests...')}
                </div>
              ) : items.length === 0 ? (
                <div
                  style={{
                    padding: '36px 20px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    border: '1px dashed var(--border-color)',
                    borderRadius: '10px',
                  }}
                >
                  <MessageSquare size={28} style={{ opacity: 0.5, marginBottom: '8px' }} />
                  <div>
                    {statusFilter === 'All'
                      ? tr('Bạn chưa gửi yêu cầu hỗ trợ nào.', 'You have not submitted any support requests yet.')
                      : tr('Không có yêu cầu nào ở trạng thái này.', 'No requests match the selected status.')}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {items.map((req) => {
                    const meta = STATUS_META[req.status] || STATUS_META.OPEN;
                    const StatusIcon = meta.icon;
                    return (
                      <div
                        key={req.id}
                        style={{
                          border: '1px solid var(--border-color)',
                          borderRadius: '12px',
                          padding: '18px',
                          background: 'var(--bg-card)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '10px',
                            marginBottom: '10px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>
                              #{req.id}
                            </span>
                            <span
                              style={{
                                fontSize: '11.5px',
                                fontWeight: 700,
                                padding: '3px 9px',
                                borderRadius: '6px',
                                background: 'rgba(148, 163, 184, 0.14)',
                                color: 'var(--text-main)',
                              }}
                            >
                              {getCategoryLabel(req.category)}
                            </span>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                              {formatDateTime(req.createdAt)}
                            </span>
                          </div>

                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '12px',
                              fontWeight: 700,
                              background: meta.bg,
                              color: meta.color,
                              border: `1px solid ${meta.border}`,
                            }}
                          >
                            <StatusIcon size={13} />
                            {tr(meta.vi, meta.en)}
                          </span>
                        </div>

                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 6px' }}>
                          {req.subject}
                        </h3>
                        <p
                          style={{
                            fontSize: '14px',
                            color: 'var(--text-muted)',
                            margin: 0,
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.55,
                          }}
                        >
                          {req.description}
                        </p>

                        {(req.adminNote || req.handledBy) && (
                          <div
                            style={{
                              marginTop: '14px',
                              padding: '12px 14px',
                              borderRadius: '8px',
                              background: 'var(--primary-light)',
                              borderLeft: '3px solid var(--primary)',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: '6px',
                                fontSize: '12px',
                                fontWeight: 700,
                                color: 'var(--primary)',
                                marginBottom: req.adminNote ? '6px' : 0,
                              }}
                            >
                              <span>
                                {tr('Phản hồi từ Quản trị viên', 'Admin Response')}
                                {req.handledBy?.fullName ? ` • ${req.handledBy.fullName}` : ''}
                              </span>
                              {req.resolvedAt && (
                                <span style={{ fontWeight: 500 }}>
                                  {formatDateTime(req.resolvedAt)}
                                </span>
                              )}
                            </div>
                            {req.adminNote && (
                              <div
                                style={{
                                  fontSize: '13.5px',
                                  color: 'var(--text-main)',
                                  whiteSpace: 'pre-wrap',
                                  lineHeight: 1.55,
                                }}
                              >
                                {req.adminNote}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '10px',
                    marginTop: '18px',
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
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
