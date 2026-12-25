<<<<<<< HEAD
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { QrCode, ArrowLeft, Copy, Check, RefreshCw, Clock, ShieldCheck, Wallet, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

function formatCountdown(expiresAt) {
  if (!expiresAt) return null;
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (diffMs <= 0) return '00:00';
  const totalSec = Math.floor(diffMs / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function VNPaySandboxPage() {
  const { isLive, pendingEnrollment, setPendingEnrollment, confirmVNPayReturn, refreshMyEnrollments, notify } = useApp();
  const { tr, localizeText } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [pollStatus, setPollStatus] = useState('PENDING');
  const [receivedAmount, setReceivedAmount] = useState(() => Number(pendingEnrollment?.received_amount || 0));
  const [remainingAmount, setRemainingAmount] = useState(() => Number(pendingEnrollment?.price_paid || 0));
  const [qrUrl, setQrUrl] = useState(() => pendingEnrollment?.qrUrl || null);
  const [bankInfo, setBankInfo] = useState(() => pendingEnrollment?.bankInfo || null);
  const [expiresAt, setExpiresAt] = useState(() => pendingEnrollment?.expires_at || null);
  const [countdown, setCountdown] = useState(() => formatCountdown(pendingEnrollment?.expires_at));
  const [checking, setChecking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [paypalLoading, setPaypalLoading] = useState(false);
  const [paypalError, setPaypalError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const captureTriggeredRef = useRef(false);
  const navigate = useNavigate();

  const isPayPal = pendingEnrollment?.method === 'PAYPAL' || searchParams.get('paypal') === 'return' || searchParams.get('paypal') === 'cancel';

  // Handle return from PayPal Hosted Checkout (?paypal=return&txnRef=...&token=ORDER_ID)
  useEffect(() => {
    const ppState = searchParams.get('paypal');
    if (!ppState || !isLive) return;

    if (ppState === 'cancel') {
      notify(tr('Bạn đã hủy thanh toán PayPal. Bạn có thể thử lại hoặc chuyển sang VietQR.', 'PayPal payment was cancelled. You can retry or switch to VietQR.'), 'info');
      setSearchParams({}, { replace: true });
      return;
    }

    if (ppState === 'return' && !captureTriggeredRef.current) {
      const txnRef = searchParams.get('txnRef') || pendingEnrollment?.txnRef;
      const tokenOrderId = searchParams.get('token') || undefined;
      if (!txnRef) return;
      captureTriggeredRef.current = true;
      setPaypalLoading(true);
      setPaypalError('');

      api.student
        .capturePayPalOrder(txnRef, tokenOrderId)
        .then(async () => {
          await refreshMyEnrollments();
          const completedOrder = pendingEnrollment ? { ...pendingEnrollment, status: 1 } : { txnRef, status: 1 };
          setPendingEnrollment(null);
          notify(tr('Thanh toán PayPal thành công! Khóa học đã được mở khóa.', 'PayPal payment completed! Your enrollment is now active.'), 'success');
          navigate('/enrollment-success', { state: { enrollment: completedOrder }, replace: true });
        })
        .catch((err) => {
          setPaypalError(err.message || tr('Không xác nhận được giao dịch PayPal.', 'Unable to capture PayPal payment.'));
          notify(err.message || tr('Xác nhận PayPal thất bại.', 'PayPal capture failed.'), 'error');
          setSearchParams({}, { replace: true });
        })
        .finally(() => {
          setPaypalLoading(false);
        });
    }
  }, [searchParams, isLive, pendingEnrollment, refreshMyEnrollments, setPendingEnrollment, notify, navigate, setSearchParams, tr]);

  const handleCopy = async (key, text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2000);
    } catch {
      notify(tr('Không thể sao chép tự động. Vui lòng sao chép thủ công.', 'Unable to copy automatically. Please copy manually.'), 'error');
    }
  };

  const checkPaymentStatus = useCallback(
    async (manual = false) => {
      if (!isLive || !pendingEnrollment?.txnRef) return;
      if (manual) setChecking(true);
      try {
        const res = await api.student.paymentStatus(pendingEnrollment.txnRef);
        setPollStatus(res.status);
        if (res.receivedAmount !== undefined) setReceivedAmount(Number(res.receivedAmount));
        if (res.remainingAmount !== undefined) setRemainingAmount(Number(res.remainingAmount));
        if (res.qrUrl) setQrUrl(res.qrUrl);
        if (res.bankInfo) setBankInfo(res.bankInfo);
        if (res.expiresAt) setExpiresAt(res.expiresAt);

        if (res.status === 'SUCCESS') {
          await refreshMyEnrollments();
          const completedOrder = { ...pendingEnrollment, status: 1 };
          setPendingEnrollment(null);
          notify(tr('Đã nhận đủ tiền! Khóa học của bạn đã được mở khóa.', 'Payment received! Your enrollment has been unlocked.'), 'success');
          navigate('/enrollment-success', { state: { enrollment: completedOrder } });
        } else if (res.status === 'FAILED') {
          await refreshMyEnrollments();
          if (manual) {
            notify(tr('Phiên thanh toán đã hết hạn. Vui lòng tạo đơn mới.', 'Payment session expired. Please start a new checkout.'), 'error');
          }
        } else if (manual) {
          if (Number(res.receivedAmount || 0) > 0) {
            notify(
              `${tr('Đã nhận', 'Received')} ${Number(res.receivedAmount).toLocaleString('en-US')} VND. ${tr('Còn thiếu:', 'Remaining:')} ${Number(res.remainingAmount || 0).toLocaleString('en-US')} VND.`,
              'info'
            );
          } else {
            notify(
              tr('Chưa ghi nhận giao dịch chuyển khoản. Vui lòng quét QR và giữ đúng nội dung.', 'No bank transfer received yet. Please scan the QR code and keep the exact reference.'),
              'info'
            );
          }
        }
      } catch (err) {
        if (manual) notify(err.message || tr('Không thể kiểm tra trạng thái lúc này.', 'Unable to verify payment status right now.'), 'error');
      } finally {
        if (manual) setChecking(false);
      }
    },
    [isLive, pendingEnrollment, refreshMyEnrollments, setPendingEnrollment, notify, navigate, tr]
  );

  // Poll GET /api/payments/:txnRef/status every 3 seconds ONLY for QR payments
  useEffect(() => {
    if (!isLive || !pendingEnrollment?.txnRef || pendingEnrollment.method !== 'QR' || pollStatus !== 'PENDING') return undefined;
    void checkPaymentStatus(false);
    const timer = setInterval(() => {
      void checkPaymentStatus(false);
    }, 3000);
    return () => clearInterval(timer);
  }, [isLive, pendingEnrollment?.txnRef, pendingEnrollment?.method, pollStatus, checkPaymentStatus]);

  // Update countdown every second
  useEffect(() => {
    if (!expiresAt || pollStatus !== 'PENDING') return undefined;
    setCountdown(formatCountdown(expiresAt));
    const timer = setInterval(() => {
      setCountdown(formatCountdown(expiresAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt, pollStatus]);

  const handleStartPayPalCheckout = async () => {
    if (!pendingEnrollment?.txnRef) return;
    setPaypalLoading(true);
    setPaypalError('');
    try {
      const res = await api.student.createPayPalOrder(pendingEnrollment.txnRef);
      if (res.alreadyPaid) {
        await refreshMyEnrollments();
        const done = { ...pendingEnrollment, status: 1 };
        setPendingEnrollment(null);
        navigate('/enrollment-success', { state: { enrollment: done } });
        return;
      }
      if (res.approveUrl) {
        window.location.href = res.approveUrl;
      }
    } catch (err) {
      setPaypalError(err.message || tr('Không khởi tạo được cổng thanh toán PayPal.', 'Unable to start PayPal checkout.'));
      notify(err.message || tr('Lỗi PayPal', 'PayPal error'), 'error');
    } finally {
      setPaypalLoading(false);
    }
  };

  if (paypalLoading && searchParams.get('paypal') === 'return') {
    return (
      <div style={{ minHeight: '100vh', padding: '80px 16px' }}>
        <div className="card" style={{ maxWidth: '480px', margin: '0 auto', padding: '36px', textAlign: 'center' }}>
          <Wallet size={40} color="#003087" style={{ marginBottom: '14px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '8px' }}>
            {tr('Đang xác nhận giao dịch PayPal...', 'Confirming your PayPal payment...')}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            {tr('Vui lòng không đóng trình duyệt trong giây lát.', 'Please do not close this tab while we activate your course.')}
          </p>
        </div>
      </div>
    );
  }

  if (!pendingEnrollment) {
    return (
      <div style={{ minHeight: '100vh', padding: '60px 16px' }}>
        <div className="card" style={{ maxWidth: '520px', margin: '0 auto', padding: '32px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '10px' }}>
            {tr('Không có phiên thanh toán nào đang hoạt động', 'No Active Payment Session')}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
            {tr(
              'Vui lòng chọn khóa học hoặc lớp học để tạo đơn thanh toán VietQR / PayPal, hoặc tiếp tục đơn chờ trong Lịch sử đăng ký.',
              'Please select a course or class to start VietQR / PayPal checkout, or resume a pending order from My Enrollments.'
            )}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/my-enrollments')}>
              {tr('Xem lịch sử đăng ký', 'View My Enrollments')}
            </button>
            <button type="button" className="btn btn-light" onClick={() => navigate('/public-courses')}>
              {tr('Khám phá khóa học', 'Browse Courses')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const order = pendingEnrollment;
  const amountDue = Number(remainingAmount || order.price_paid || 0);
  const allowDevBypass =
    order.method === 'QR' && import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEV_PAYMENT_BYPASS === 'true';
=======
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

export function VNPaySandboxPage() {
  const { isLive, pendingEnrollment, confirmVNPayReturn, refreshMyEnrollments, notify } = useApp();
  const [pollStatus, setPollStatus] = useState('PENDING');
  const [confirming, setConfirming] = useState(false);
  const navigate = useNavigate();

  const order = pendingEnrollment || {
    title: 'Selected Program',
    price_paid: 120000,
    order_id: 'PRG1768117706116demo',
    txnRef: 'PRG1768117706116demo',
    payment_method: 'VietQR'
  };

  // Poll GET /api/payments/:txnRef/status every 3 seconds when connected to Live Backend
  useEffect(() => {
    if (!isLive || !pendingEnrollment?.txnRef) return undefined;
    const timer = setInterval(async () => {
      try {
        const res = await api.student.paymentStatus(pendingEnrollment.txnRef);
        setPollStatus(res.status);
        if (res.status === 'SUCCESS') {
          clearInterval(timer);
          await refreshMyEnrollments();
          notify('Payment confirmed automatically via SePay!', 'success');
          navigate('/enrollment-success', { state: { enrollment: pendingEnrollment } });
        }
      } catch {
        // ignore transient poll errors
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [isLive, pendingEnrollment, refreshMyEnrollments, notify, navigate]);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  const handleSuccess = async () => {
    setConfirming(true);
    const res = await confirmVNPayReturn('00');
    setConfirming(false);
    if (res.success) {
      navigate('/enrollment-success', { state: { enrollment: res.enrollment || order } });
    }
  };

<<<<<<< HEAD
  const handleBack = () => {
    navigate('/my-enrollments');
=======
  const handleCancel = async () => {
    await confirmVNPayReturn('24');
    navigate('/public-courses');
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  };

  return (
    <div style={{ minHeight: '100vh', padding: '40px 16px' }}>
<<<<<<< HEAD
      <div style={{ maxWidth: '880px', margin: '0 auto' }}>
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            onClick={handleBack}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)', fontSize: '14px' }}
          >
            <ArrowLeft size={16} /> {tr('Quay lại Lịch sử đăng ký', 'Back to My Enrollments')}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {countdown && pollStatus === 'PENDING' && (
              <span className="badge-pill" style={{ background: '#fef3c7', color: '#92400e', gap: '5px' }}>
                <Clock size={12} /> {tr('Hết hạn sau', 'Expires in')} {countdown}
              </span>
            )}
            <span
              className="badge-pill"
              style={{
                background: pollStatus === 'FAILED' ? '#fee2e2' : '#e0f2fe',
                color: pollStatus === 'FAILED' ? '#dc2626' : '#0369a1'
              }}
            >
              {tr('Trạng thái', 'Status')}: {pollStatus === 'PENDING' ? tr('CHỜ THANH TOÁN', 'PENDING') : pollStatus === 'FAILED' ? tr('HẾT HẠN', 'FAILED') : pollStatus}
            </span>
          </div>
=======
      <div style={{ maxWidth: '820px', margin: '0 auto' }}>
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={handleCancel}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)', fontSize: '14px' }}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <span className="badge-pill" style={{ background: '#e0f2fe', color: '#0369a1' }}>
            Status: {pollStatus}
          </span>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        </div>

        <div className="card" style={{ padding: '32px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '20px',
              marginBottom: '24px',
<<<<<<< HEAD
              borderBottom: '1px solid var(--border-color)',
              flexWrap: 'wrap',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ fontWeight: 900, color: '#0066ff', fontSize: '18px' }}>PROGRAMMIZE PAY</span>
              <span style={{ color: '#cbd5e1' }}>|</span>
              {isPayPal ? (
                <span style={{ fontWeight: 900, color: '#003087', fontSize: '18px' }}>
                  Pay<span style={{ color: '#0079c1' }}>Pal</span>
                  {order.paypal?.mode === 'sandbox' && (
                    <sup style={{ color: '#d97706', fontSize: '10px', marginLeft: '4px' }}>SANDBOX</sup>
                  )}
                </span>
              ) : (
                <span style={{ fontWeight: 900, color: '#dc2626', fontSize: '18px' }}>
                  VietQR<sup style={{ color: '#0066ff', fontSize: '10px' }}>SePay</sup>
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#16a34a', fontWeight: 600 }}>
              <ShieldCheck size={16} />{' '}
              {isPayPal
                ? tr('Tự động mở khóa sau khi PayPal xác nhận', 'Auto-unlocks right after PayPal confirmation')
                : tr('Tự động mở khóa sau khi nhận tiền', 'Auto-unlocks after bank transfer')}
            </div>
          </div>

          {isPayPal ? (
            /* === PAYPAL CHECKOUT VIEW === */
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '28px', alignItems: 'start' }}>
              <div style={{ background: 'rgba(148, 163, 184, 0.08)', padding: '22px', borderRadius: '10px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '16px' }}>
                  {tr('Thông tin đơn PayPal', 'PayPal Order Summary')}
                </h3>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Chương trình đăng ký', 'Program')}</div>
                  <div style={{ fontWeight: 700 }}>{localizeText(order.title)}</div>
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Giá gốc (VND)', 'Amount (VND)')}</div>
                  <div style={{ fontWeight: 700, fontSize: '16px' }}>{amountDue.toLocaleString('en-US')} VND</div>
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {tr('Số tiền thanh toán PayPal (USD)', 'PayPal Charge (USD)')}
                  </div>
                  <div style={{ fontSize: '26px', fontWeight: 800, color: '#003087' }}>
                    ${order.paypal?.usdAmount || (Math.max(0.5, amountDue / 25000)).toFixed(2)} USD
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    {tr('Tỷ giá tham chiếu:', 'Exchange rate:')} 1 USD = {(order.paypal?.exchangeRate || 25000).toLocaleString('en-US')} VND
                  </div>
                </div>
                <div style={{ paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Mã giao dịch', 'Reference ID')}</div>
                  <code style={{ fontWeight: 700, fontSize: '13.5px' }}>{order.txnRef}</code>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '10px',
                    padding: '16px',
                    fontSize: '13.5px',
                    color: '#1e3a8a',
                    lineHeight: 1.55
                  }}
                >
                  {tr(
                    'Bấm nút bên dưới để chuyển sang cổng thanh toán chính thức của PayPal. Sau khi thanh toán thành công, bạn sẽ được đưa về lại hệ thống và khóa học tự động mở khóa.',
                    'Click below to continue to the official PayPal Checkout page. Once completed, you will return here and your enrollment will activate automatically.'
                  )}
                </div>

                {order.paypal && !order.paypal.configured && (
                  <div
                    style={{
                      background: '#fffbeb',
                      border: '1px solid #fde68a',
                      borderRadius: '10px',
                      padding: '14px',
                      fontSize: '12.5px',
                      color: '#92400e',
                      lineHeight: 1.5
                    }}
                  >
                    <strong>{tr('Lưu ý cấu hình PayPal:', 'PayPal Setup Required:')}</strong>{' '}
                    {tr(
                      'Chưa điền PAYPAL_CLIENT_ID và PAYPAL_CLIENT_SECRET trong backend/.env. Hãy điền khóa PayPal Sandbox/Live rồi khởi động lại backend, hoặc chọn thanh toán bằng VietQR.',
                      'PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET are not set in backend/.env yet. Add your PayPal credentials and restart the backend, or switch to VietQR.'
                    )}
                  </div>
                )}

                {paypalError && (
                  <div
                    style={{
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      borderRadius: '8px',
                      padding: '12px',
                      fontSize: '13px',
                      color: '#dc2626'
                    }}
                  >
                    {paypalError}
                  </div>
                )}

                <button
                  type="button"
                  disabled={paypalLoading}
                  onClick={handleStartPayPalCheckout}
                  className="btn btn-block btn-lg"
                  style={{
                    background: '#ffc439',
                    color: '#003087',
                    fontWeight: 800,
                    border: 'none',
                    padding: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <Wallet size={18} />
                  {paypalLoading
                    ? tr('Đang kết nối PayPal...', 'Connecting to PayPal...')
                    : tr('Thanh toán bằng PayPal', 'Pay with PayPal')}
                  <ExternalLink size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/enrollment?type=${order.type}&id=${order.item_id}`)}
                  className="btn btn-outline-primary btn-block"
                >
                  {tr('Đổi sang chuyển khoản VietQR', 'Switch to VietQR Bank Transfer')}
                </button>

                <button type="button" onClick={handleBack} className="btn btn-light btn-block">
                  {tr('Thanh toán sau (Giữ đơn chờ)', 'Pay Later (Keep Order Pending)')}
                </button>
              </div>
            </div>
          ) : (
            /* === VIETQR / SEPAY VIEW === */
            <>
              <div
                style={{
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  fontSize: '13px',
                  color: '#92400e',
                  marginBottom: '24px'
                }}
              >
                ⚠️ {tr(
                  'Quét mã QR bằng ứng dụng ngân hàng và giữ nguyên nội dung chuyển khoản',
                  'Scan the QR code with your banking app and keep the exact transfer reference'
                )}{' '}
                <strong>{order.txnRef}</strong>.{' '}
                {tr(
                  'Khóa học sẽ tự động kích hoạt ngay khi tiền vào tài khoản.',
                  'The course unlocks automatically right after your payment arrives — do not alter the transfer note.'
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '28px', alignItems: 'start' }}>
                <div style={{ background: 'rgba(148, 163, 184, 0.08)', padding: '22px', borderRadius: '10px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '16px' }}>{tr('Thông tin chuyển khoản', 'Transfer Details')}</h3>

                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Chương trình đăng ký', 'Program')}</div>
                    <div style={{ fontWeight: 700 }}>{localizeText(order.title)}</div>
                  </div>

                  {bankInfo?.bankId && (
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Ngân hàng', 'Bank')}</div>
                      <div style={{ fontWeight: 700 }}>{bankInfo.bankId}</div>
                    </div>
                  )}

                  {bankInfo?.accountNo && (
                    <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Số tài khoản', 'Account Number')}</div>
                        <code style={{ fontWeight: 700, fontSize: '14.5px' }}>{bankInfo.accountNo}</code>
                      </div>
                      <button
                        type="button"
                        className="btn btn-light"
                        style={{ padding: '4px 10px', fontSize: '12px' }}
                        onClick={() => handleCopy('account', bankInfo.accountNo)}
                      >
                        {copiedKey === 'account' ? <Check size={13} /> : <Copy size={13} />} {copiedKey === 'account' ? tr('Đã chép', 'Copied') : tr('Chép', 'Copy')}
                      </button>
                    </div>
                  )}

                  {bankInfo?.accountName && (
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Chủ tài khoản', 'Account Holder')}</div>
                      <div style={{ fontWeight: 700 }}>{bankInfo.accountName}</div>
                    </div>
                  )}

                  <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Số tiền cần chuyển', 'Amount Due')}</div>
                      <div style={{ fontSize: '22px', fontWeight: 800, color: '#0284c7' }}>
                        {amountDue.toLocaleString('en-US')} VND
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-light"
                      style={{ padding: '4px 10px', fontSize: '12px' }}
                      onClick={() => handleCopy('amount', amountDue)}
                    >
                      {copiedKey === 'amount' ? <Check size={13} /> : <Copy size={13} />} {copiedKey === 'amount' ? tr('Đã chép', 'Copied') : tr('Chép', 'Copy')}
                    </button>
                  </div>

                  {receivedAmount > 0 && pollStatus === 'PENDING' && (
                    <div style={{ fontSize: '12.5px', color: '#16a34a', marginBottom: '12px', fontWeight: 600 }}>
                      {tr('Đã nhận:', 'Received:')} {receivedAmount.toLocaleString('en-US')} VND — {tr('vui lòng chuyển nốt phần còn thiếu với cùng nội dung.', 'please transfer the remaining amount using the same reference.')}
                    </div>
                  )}

                  {pollStatus === 'FAILED' && (
                    <div style={{ fontSize: '12.5px', color: '#dc2626', marginBottom: '12px', fontWeight: 600 }}>
                      {tr('Phiên thanh toán đã hết hạn. Vui lòng tạo mã QR mới.', 'Payment session expired. Please go back and create a new checkout.')}
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Nội dung chuyển khoản (Bắt buộc)', 'Transfer Reference (Required)')}</div>
                      <code style={{ fontWeight: 700, fontSize: '14px', color: '#dc2626' }}>{order.txnRef}</code>
                    </div>
                    <button
                      type="button"
                      className="btn btn-light"
                      style={{ padding: '4px 10px', fontSize: '12px' }}
                      onClick={() => handleCopy('ref', order.txnRef)}
                    >
                      {copiedKey === 'ref' ? <Check size={13} /> : <Copy size={13} />} {copiedKey === 'ref' ? tr('Đã chép', 'Copied') : tr('Chép', 'Copy')}
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>{tr('Quét mã VietQR', 'Scan VietQR Code')}</h4>
                  <div
                    style={{
                      width: '240px',
                      height: '240px',
                      margin: '0 auto 14px',
                      padding: '10px',
                      border: '2px solid #0284c7',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: '#fff',
                      overflow: 'hidden'
                    }}
                  >
                    {qrUrl ? (
                      <img src={qrUrl} alt="VietQR Payment" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                      <QrCode size={160} color="#0f172a" />
                    )}
                  </div>

                  {pollStatus === 'PENDING' && (
                    <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                      {tr('Đang chờ xác nhận chuyển khoản (tự kiểm tra mỗi 3 giây)...', 'Waiting for bank transfer confirmation (auto-checking every 3s)...')}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {pollStatus === 'PENDING' && (
                      <button
                        type="button"
                        disabled={checking}
                        onClick={() => checkPaymentStatus(true)}
                        className="btn btn-primary btn-block"
                        style={{ padding: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                      >
                        <RefreshCw size={15} />
                        {checking
                          ? tr('Đang kiểm tra giao dịch...', 'Checking bank transfer...')
                          : tr('Tôi đã chuyển khoản — Kiểm tra ngay', 'I Have Transferred — Check Now')}
                      </button>
                    )}

                    {pollStatus === 'FAILED' && (
                      <button
                        type="button"
                        onClick={() => navigate(`/enrollment?type=${order.type}&id=${order.item_id}`)}
                        className="btn btn-primary btn-block"
                        style={{ padding: '11px' }}
                      >
                        {tr('Tạo mã QR mới', 'Generate New QR Code')}
                      </button>
                    )}

                    {allowDevBypass && (
                      <button
                        type="button"
                        disabled={confirming}
                        onClick={handleSuccess}
                        className="btn btn-success btn-block"
                        style={{ padding: '11px' }}
                      >
                        {confirming ? tr('Đang xác nhận...', 'Confirming...') : '✓ [DEV] Confirm Payment'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => navigate(`/enrollment?type=${order.type}&id=${order.item_id}`)}
                      className="btn btn-outline-primary btn-block"
                    >
                      {tr('Đổi sang thanh toán PayPal', 'Switch to PayPal')}
                    </button>

                    <button type="button" onClick={handleBack} className="btn btn-light btn-block">
                      {tr('Thanh toán sau (Giữ đơn chờ)', 'Pay Later (Keep Order Pending)')}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
=======
              borderBottom: '1px solid var(--border-color)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ fontWeight: 900, color: '#0066ff', fontSize: '18px' }}>PROGRAMMIZE PAY</span>
              <span style={{ color: '#cbd5e1' }}>|</span>
              <span style={{ fontWeight: 900, color: '#dc2626', fontSize: '18px' }}>
                VietQR<sup style={{ color: '#0066ff', fontSize: '10px' }}>SePay</sup>
              </span>
            </div>
          </div>

          <div
            style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '13px',
              color: '#92400e',
              marginBottom: '24px'
            }}
          >
            ⚠️ Scan the QR code with your banking app and keep the exact transfer reference <strong>{order.txnRef}</strong> so your enrollment activates automatically.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px', alignItems: 'center' }}>
            <div style={{ background: 'rgba(148, 163, 184, 0.08)', padding: '22px', borderRadius: '10px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '18px' }}>Order Summary</h3>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Item</div>
                <div style={{ fontWeight: 700 }}>{order.title}</div>
              </div>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Amount Due</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#0284c7' }}>
                  {Number(order.price_paid).toLocaleString('en-US')} VND
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Transfer Reference (txnRef)</div>
                <code style={{ fontWeight: 700, fontSize: '14px' }}>{order.txnRef}</code>
              </div>
              <div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Transaction Fee</div>
                <div style={{ fontWeight: 700 }}>0 VND</div>
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>Scan VietQR Code</h4>
              <div
                style={{
                  width: '220px',
                  height: '220px',
                  margin: '0 auto 16px',
                  padding: '10px',
                  border: '2px solid #0284c7',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#fff',
                  overflow: 'hidden'
                }}
              >
                {order.qrUrl ? (
                  <img src={order.qrUrl} alt="VietQR Payment" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <QrCode size={160} color="#0f172a" />
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(!isLive || (import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEV_PAYMENT_BYPASS === 'true')) && (
                  <button
                    type="button"
                    disabled={confirming}
                    onClick={handleSuccess}
                    className="btn btn-success btn-block"
                    style={{ padding: '11px' }}
                  >
                    {confirming ? 'Confirming...' : '✓ Confirm Payment'}
                  </button>
                )}
                <button type="button" onClick={handleCancel} className="btn btn-light btn-block">
                  Cancel Payment
                </button>
              </div>
            </div>
          </div>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        </div>
      </div>
    </div>
  );
}
