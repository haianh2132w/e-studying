import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  QrCode,
  Wallet,
  Clock,
  Award,
  ShieldCheck
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'course';
  const id = Number(searchParams.get('id')) || 1;

  const { courses, classes, currentUser, initiateEnrollment, notify, openAuthModal } = useApp();
  const { tr } = useLanguage();
  const [paymentMethod, setPaymentMethod] = useState('QR'); // 'QR' | 'PAYPAL'
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const item =
    type === 'class'
      ? classes.find((c) => Number(c.id) === id) || classes[0]
      : courses.find((c) => Number(c.id) === id) || courses[0];

  if (!item) {
    return (
      <PublicLayout>
        <div className="container-main" style={{ maxWidth: '1080px' }}>
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {tr('Đang tải thông tin thanh toán...', 'Loading checkout details...')}
          </div>
        </div>
      </PublicLayout>
    );
  }

  const title = item.title;
  const price = item.sale_price ?? item.listed_price;
  const durationLabel = type === 'class' ? `${item.total_hours} ${tr('giờ', 'hrs')}` : `${item.duration || 0} ${tr('phút', 'min')}`;

  const handleCompleteEnrollment = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('login');
      return;
    }
    setSubmitting(true);
    try {
      const pending = await initiateEnrollment({ type, item, paymentMethod });
      if (!pending.requiresPayment) {
        notify(tr('Đăng ký khóa học miễn phí thành công!', 'Enrolled for free successfully!'), 'success');
        navigate('/enrollment-success', { state: { enrollment: pending } });
      } else {
        navigate('/vnpay-sandbox');
      }
    } catch (err) {
      notify(err.message || tr('Không thể khởi tạo giao dịch.', 'Unable to initiate enrollment.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const methods = [
    {
      key: 'QR',
      label: tr('Chuyển khoản VietQR', 'VietQR Bank Transfer'),
      badge: 'SePay',
      desc: tr(
        'Quét mã QR bằng ứng dụng ngân hàng Việt Nam. Khóa học tự động mở ngay khi tiền về tài khoản.',
        'Scan with any Vietnamese banking app. Unlocks automatically right after transfer confirmation.'
      ),
      icon: <QrCode size={26} color="#0066ff" />
    },
    {
      key: 'PAYPAL',
      label: 'PayPal',
      badge: 'USD / Visa / Mastercard',
      desc: tr(
        'Thanh toán quốc tế qua ví PayPal hoặc thẻ Visa/Mastercard. Tự động quy đổi VND sang USD và kích hoạt ngay.',
        'Pay securely with your PayPal balance or Visa/Mastercard. Auto-converts VND to USD and unlocks instantly.'
      ),
      icon: <Wallet size={26} color="#003087" />
    }
  ];

  return (
    <PublicLayout>
      <div className="container-main" style={{ maxWidth: '1080px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '22px' }}>
          {tr('Thanh toán đăng ký', 'Checkout')}
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '28px', alignItems: 'start' }}>
          <form onSubmit={handleCompleteEnrollment} className="card" style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '16.5px', fontWeight: 700, marginBottom: '16px' }}>
              {tr('1. Chọn phương thức thanh toán', '1. Select Payment Method')}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '24px' }}>
              {methods.map((m) => {
                const selected = paymentMethod === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setPaymentMethod(m.key)}
                    style={{
                      textAlign: 'left',
                      border: selected ? '2px solid #0066ff' : '1px solid var(--border-color)',
                      background: selected ? 'var(--primary-light)' : 'var(--bg-card)',
                      borderRadius: '12px',
                      padding: '18px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      color: 'var(--text-main)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '10px',
                          background: '#ffffff',
                          border: '1px solid var(--border-color)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {m.icon}
                      </div>
                      <span
                        className="badge-pill"
                        style={{
                          background: m.key === 'PAYPAL' ? '#e0f2fe' : '#dcfce7',
                          color: m.key === 'PAYPAL' ? '#003087' : '#166534',
                          fontSize: '11px'
                        }}
                      >
                        {m.badge}
                      </span>
                    </div>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '4px' }}>{m.label}</div>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', lineHeight: 1.45 }}>{m.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-block btn-lg"
              style={{ fontWeight: 700, letterSpacing: '0.4px' }}
            >
              {submitting
                ? tr('ĐANG KHỞI TẠO GIAO DỊCH...', 'PROCESSING...')
                : price === 0
                  ? tr('ĐĂNG KÝ MIỄN PHÍ', 'ENROLL FOR FREE')
                  : paymentMethod === 'PAYPAL'
                    ? tr('TIẾP TỤC VỚI PAYPAL', 'CONTINUE WITH PAYPAL')
                    : tr('TIẾN HÀNH THANH TOÁN VIETQR', 'PROCEED TO VIETQR PAYMENT')}
            </button>

            <div
              style={{
                marginTop: '18px',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'rgba(148, 163, 184, 0.08)',
                border: '1px solid var(--border-color)',
                fontSize: '12px',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ShieldCheck size={16} color="#16a34a" />
              <span>
                {tr(
                  'Khóa học chỉ mở khóa sau khi hệ thống xác nhận thanh toán thật qua VietQR (SePay) hoặc PayPal & đối chiếu giá từ máy chủ.',
                  'Courses unlock only after real payment confirmation via VietQR (SePay) or PayPal & authoritative server-side price verification.'
                )}
              </span>
            </div>
          </form>

          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '14px' }}>
              {tr('Tóm tắt đơn hàng', 'Order Summary')}
            </h3>
            <img
              src={item.thumbnail_url}
              alt={title}
              style={{ width: '100%', height: '165px', objectFit: 'cover', borderRadius: '8px', marginBottom: '14px' }}
            />
            <h4 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '10px' }}>{title}</h4>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', gap: '4px' }}>
                <Clock size={12} /> {durationLabel}
              </span>
              <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', gap: '4px' }}>
                <Award size={12} /> {tr('Chứng nhận', 'Certificate')}
              </span>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '18px' }}>{item.description}</p>

            <div
              style={{
                paddingTop: '16px',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span style={{ fontSize: '19px', fontWeight: 800, color: '#0066ff' }}>{tr('Tổng cộng:', 'Total:')}</span>
              <span style={{ fontSize: '21px', fontWeight: 800, color: '#0066ff', textDecoration: 'underline' }}>
                {price === 0 ? tr('MIỄN PHÍ', 'FREE') : formatVND(price)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
