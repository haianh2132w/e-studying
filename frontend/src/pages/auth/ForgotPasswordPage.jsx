import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp, validatePasswordComplexity } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';

export function ForgotPasswordPage() {
  const { isLive, users, setUsers, notify, addAuditLog } = useApp();
<<<<<<< HEAD
  const { tr } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [step, setStep] = useState(1); // 1: Email, 2: OTP + New Password (Live) or OTP -> New Password (Demo)
  const [email, setEmail] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    if (isLive) {
      setSubmitting(true);
      try {
        const res = await api.auth.forgotPassword(email.trim());
        notify(res.message || 'If the email is valid, a password reset code has been sent.', 'info');
        setStep(2);
      } catch (err) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      setError('No account found with that email address.');
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setInputOtp(code);
    addAuditLog('PASSWORD_RESET_REQUEST', 'INFO', `Password reset OTP generated for ${email}`);
    setStep(2);
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const comp = validatePasswordComplexity(newPassword);
    if (!comp.valid) {
      setError('New password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.');
      return;
    }

    if (isLive) {
      setSubmitting(true);
      try {
        const res = await api.auth.resetPassword(email.trim(), inputOtp.trim(), newPassword);
        notify(res.message || 'Password reset successfully!', 'success');
        navigate('/login');
      } catch (err) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (inputOtp.trim() !== generatedOtp) {
      setError('Invalid verification code!');
      return;
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() ? { ...u, password_plain: newPassword } : u
      )
    );
    addAuditLog('PASSWORD_CHANGE', 'INFO', `Password reset completed via OTP for ${email}`);
    notify('Password updated successfully! Please log in.', 'success');
    navigate('/login');
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a' }}>
            <span style={{ color: '#0066ff' }}>&lt;/&gt;</span> Programmize
          </div>
          <div style={{ fontSize: '16px', color: '#475569', marginTop: '4px' }}>
<<<<<<< HEAD
            {step === 1 ? tr('Quên mật khẩu', 'Forgot Password') : tr('Xác thực OTP & Đặt mật khẩu mới', 'Verify OTP & Set New Password')}
=======
            {step === 1 ? 'Forgot Password' : 'Verify OTP & Set New Password'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
        </div>

        {error && (
          <div style={{ color: '#dc2626', fontSize: '13px', marginBottom: '12px', fontWeight: 500 }}>
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestCode}>
            <div className="form-group">
<<<<<<< HEAD
              <label className="form-label">{tr('Email đã đăng ký', 'Registered Email Address')}</label>
=======
              <label className="form-label">Registered Email Address</label>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              <input
                type="email"
                className="form-control"
                placeholder="e.g., admin@programmize.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={submitting} className="btn btn-primary btn-block">
<<<<<<< HEAD
              {submitting ? tr('Đang gửi...', 'Sending...') : tr('Gửi mã đặt lại', 'Send Reset Code')}
=======
              {submitting ? 'Sending...' : 'Send Reset Code'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit}>
            {!isLive && (
              <div
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '8px',
                  padding: '10px',
                  marginBottom: '14px',
                  fontSize: '12.5px',
                  color: '#166534'
                }}
              >
                Reset OTP sent to <strong>{email}</strong>: <code>{generatedOtp}</code>
              </div>
            )}
            <div className="form-group">
<<<<<<< HEAD
              <label className="form-label">{tr('Mã xác thực 6 chữ số', '6-Digit Reset Code')}</label>
=======
              <label className="form-label">6-Digit Reset Code</label>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              <input
                type="text"
                maxLength={6}
                className="form-control"
                value={inputOtp}
                onChange={(e) => setInputOtp(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
<<<<<<< HEAD
              <label className="form-label">{tr('Mật khẩu mới', 'New Password')}</label>
              <input
                type="password"
                className="form-control"
                placeholder={tr('Tối thiểu 8 ký tự, chữ hoa, thường, số & ký tự đặc biệt', 'Min 8 chars, Upper, Lower, Digit & Special')}
=======
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Min 8 chars, Upper, Lower, Digit & Special"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={submitting} className="btn btn-primary btn-block">
<<<<<<< HEAD
              {submitting ? tr('Đang cập nhật...', 'Updating...') : tr('Đặt lại mật khẩu', 'Reset Password')}
=======
              {submitting ? 'Updating...' : 'Reset Password'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13.5px' }}>
          <Link to="/login" style={{ color: '#0066ff', fontWeight: 600 }}>
<<<<<<< HEAD
            {tr('← Quay lại đăng nhập', '← Back to Login')}
=======
            ← Back to Login
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </Link>
        </div>
      </div>
    </div>
  );
}
