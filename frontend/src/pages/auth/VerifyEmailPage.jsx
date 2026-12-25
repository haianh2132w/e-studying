import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';

export function VerifyEmailPage() {
  const { isLive, pendingRegistration, verifyRegistrationOtp, notify } = useApp();
<<<<<<< HEAD
  const { tr } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [email, setEmail] = useState(pendingRegistration?.email || '');
  const [otp, setOtp] = useState(pendingRegistration?.otpCode || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await verifyRegistrationOtp(otp, email);
    setSubmitting(false);
    if (!res.success) {
      setError(res.message);
      return;
    }
    navigate(res.redirectLogin ? '/login' : '/');
  };

  const handleResend = async () => {
    if (!isLive || !email) return;
    try {
      const res = await api.auth.resendCode(email);
      notify(res.message || 'Verification OTP resent.', 'info');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: '#eef5ff',
              color: '#0066ff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '10px'
            }}
          >
            <Mail size={26} />
          </div>
<<<<<<< HEAD
          <h2 style={{ fontSize: '21px', fontWeight: 800, color: '#0f172a' }}>{tr('Xác thực Email', 'Verify Your Email')}</h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            {tr('Nhập mã OTP 6 chữ số đã gửi tới', 'Enter the 6-digit OTP code sent to')}{' '}
            <strong>{email || tr('email của bạn', 'your email')}</strong>
=======
          <h2 style={{ fontSize: '21px', fontWeight: 800, color: '#0f172a' }}>Verify Your Email</h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            Enter the 6-digit OTP code sent to <strong>{email || 'your email'}</strong>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </p>
        </div>

        {!isLive ? (
          <div
            style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: '8px',
              padding: '10px 12px',
              marginBottom: '16px',
              fontSize: '12.5px',
              color: '#166534'
            }}
          >
            <strong>Simulated Email Inbox:</strong> Your Programmize OTP is{' '}
            <code style={{ fontSize: '14px', fontWeight: 800 }}>{pendingRegistration?.otpCode || '123456'}</code>
          </div>
        ) : (
          <div
            style={{
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              padding: '10px 12px',
              marginBottom: '16px',
              fontSize: '12.5px',
              color: '#1e40af'
            }}
          >
            <strong>Dev Tip:</strong> If SMTP is not configured in <code>.env</code>, check the 6-digit code directly in the NestJS Backend terminal output.
          </div>
        )}

        {error && (
          <div style={{ color: '#dc2626', fontSize: '13px', marginBottom: '12px', fontWeight: 500 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
<<<<<<< HEAD
            <label className="form-label">{tr('Email đã đăng ký', 'Registered Email')}</label>
=======
            <label className="form-label">Registered Email</label>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
<<<<<<< HEAD
            <label className="form-label">{tr('Mã OTP xác thực (6 chữ số)', '6-Digit OTP Verification Code')}</label>
=======
            <label className="form-label">6-Digit OTP Verification Code</label>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            <input
              type="text"
              maxLength={6}
              className="form-control"
              style={{ textAlign: 'center', fontSize: '20px', letterSpacing: '6px', fontWeight: 700 }}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary btn-block" style={{ padding: '11px' }}>
<<<<<<< HEAD
            {submitting ? tr('Đang xác thực...', 'Verifying...') : tr('Xác thực & Kích hoạt tài khoản', 'Verify & Activate Account')}
=======
            {submitting ? 'Verifying...' : 'Verify & Activate Account'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </button>

          {isLive && (
            <button
              type="button"
              onClick={handleResend}
              className="btn btn-light btn-block"
              style={{ marginTop: '10px' }}
            >
<<<<<<< HEAD
              {tr('Gửi lại mã OTP', 'Resend OTP Code')}
=======
              Resend OTP Code
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
