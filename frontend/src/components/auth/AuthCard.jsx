import React, { useState, useEffect, useRef } from 'react';
import { Eye, EyeOff, AlertTriangle, Info, Mail, X } from 'lucide-react';
import { useApp, validatePasswordComplexity } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

function LoginForm({ onModeChange, onAuthSuccess }) {
  const { tr } = useLanguage();
  const {
    login,
    loginWithGoogle,
    failedLoginAttempts,
    setFailedLoginAttempts,
    lockoutUntil,
    setLockoutUntil,
    reloginNotice,
    setReloginNotice
  } = useApp();

  const [userOrEmail, setUserOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const googleBtnRef = useRef(null);
  const onAuthSuccessRef = useRef(onAuthSuccess);

  useEffect(() => {
    onAuthSuccessRef.current = onAuthSuccess;
  }, [onAuthSuccess]);

  useEffect(() => {
    if (!lockoutUntil) {
      setLockSecondsLeft(0);
      return undefined;
    }
    const updateTimer = () => {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockSecondsLeft(0);
        setLockoutUntil(null);
        setFailedLoginAttempts(0);
      } else {
        setLockSecondsLeft(remaining);
      }
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [lockoutUntil, setLockoutUntil, setFailedLoginAttempts]);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
    if (!clientId) return undefined;

    let cancelled = false;
    const renderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
      const isDark = document.body.classList.contains('dark-mode');
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setSubmitting(true);
          const res = await loginWithGoogle(response.credential);
          setSubmitting(false);
          if (!res.success) {
            setErrorMsg(res.message);
            return;
          }
          setErrorMsg('');
          onAuthSuccessRef.current?.(res.user);
        }
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: isDark ? 'filled_black' : 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with'
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      existingScript.addEventListener('load', renderGoogleButton);
      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', renderGoogleButton);
      };
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [loginWithGoogle]);

  const isLockedOut = lockSecondsLeft > 0;
  const attemptsRemaining = Math.max(0, 5 - failedLoginAttempts);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLockedOut) return;
    setSubmitting(true);
    const res = await login(userOrEmail, password);
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }
    setErrorMsg('');
    onAuthSuccess?.(res.user);
  };

  return (
    <>
      {reloginNotice && (
        <div
          style={{
            background: 'var(--badge-blue-bg)',
            border: '1px solid var(--fc-answer-border)',
            borderRadius: '8px',
            padding: '10px 12px',
            marginBottom: '16px',
            fontSize: '13px',
            color: 'var(--badge-blue-text)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{reloginNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setReloginNotice('')}
            aria-label={tr('Đóng thông báo', 'Dismiss notice')}
            style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">{tr('Tên đăng nhập hoặc Email', 'Username or Email')}</label>
          <input
            type="text"
            className="form-control"
            autoFocus
            value={userOrEmail}
            onChange={(e) => setUserOrEmail(e.target.value)}
            placeholder={tr('Nhập tên đăng nhập hoặc email', 'Enter your username or email')}
            required
          />
          {errorMsg && (
            <div style={{ color: 'var(--badge-red-text)', fontSize: '13px', marginTop: '6px', fontWeight: 500 }}>
              {errorMsg}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">{tr('Mật khẩu', 'Password')}</label>
          <div className="auth-input-wrap">
            <input
              type={showPass ? 'text' : 'password'}
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={tr('Nhập mật khẩu', 'Enter your password')}
              required
            />
            <button
              type="button"
              className="auth-pass-toggle"
              onClick={() => setShowPass((v) => !v)}
              title={showPass ? tr('Ẩn mật khẩu', 'Hide password') : tr('Hiện mật khẩu', 'Show password')}
              aria-label={showPass ? tr('Ẩn mật khẩu', 'Hide password') : tr('Hiện mật khẩu', 'Show password')}
            >
              {showPass ? <Eye size={17} /> : <EyeOff size={17} />}
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            fontSize: '13.5px',
            marginBottom: '16px'
          }}
        >
          <button type="button" className="auth-link-btn" onClick={() => onModeChange('forgot')}>
            {tr('Quên mật khẩu?', 'Forgot password?')}
          </button>
        </div>

        {(failedLoginAttempts > 0 || isLockedOut) && (
          <div
            style={{
              background: isLockedOut ? 'var(--badge-red-bg)' : 'var(--badge-amber-bg)',
              border: `1px solid ${isLockedOut ? 'var(--badge-red-border)' : 'var(--badge-amber-border)'}`,
              borderRadius: '8px',
              padding: '12px 14px',
              marginBottom: '16px',
              fontSize: '13.5px',
              color: isLockedOut ? 'var(--badge-red-text)' : 'var(--badge-amber-text)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px'
            }}
          >
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              {isLockedOut
                ? tr(
                    `Tài khoản tạm khóa do đăng nhập sai quá nhiều lần. Thử lại sau ${lockSecondsLeft} giây.`,
                    `Account temporarily locked due to too many failed attempts. Try again in ${lockSecondsLeft}s.`
                  )
                : tr(
                    `Còn ${attemptsRemaining} lần thử trước khi bị tạm khóa.`,
                    `${attemptsRemaining} attempt(s) remaining before rate limit / lockout.`
                  )}
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || isLockedOut}
          className="btn btn-primary btn-block"
          style={{ padding: '11px', fontSize: '15px', opacity: isLockedOut ? 0.65 : 1 }}
        >
          {isLockedOut
            ? tr(`Đã khóa (${lockSecondsLeft}s)`, `Locked (${lockSecondsLeft}s)`)
            : submitting
              ? tr('Đang đăng nhập...', 'Signing in...')
              : tr('Đăng nhập', 'Sign in')}
        </button>
      </form>

      {import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() && (
        <>
          <div className="auth-divider">
            <span>{tr('hoặc', 'or')}</span>
          </div>
          <div ref={googleBtnRef} style={{ display: 'flex', justifyContent: 'center', minHeight: '40px' }} />
        </>
      )}

      <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '13.5px', color: 'var(--text-muted)' }}>
        {tr('Chưa có tài khoản?', "Don't have an account?")}{' '}
        <button type="button" className="auth-link-btn" onClick={() => onModeChange('register')}>
          {tr('Đăng ký ngay', 'Register')}
        </button>
      </div>
    </>
  );
}

function RegisterForm({ onModeChange }) {
  const { startRegistration } = useApp();
  const { tr } = useLanguage();
  const [fullname, setFullname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const complexity = validatePasswordComplexity(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError(tr('Mật khẩu xác nhận không khớp!', 'Confirm password does not match!'));
      return;
    }
    setSubmitting(true);
    const res = await startRegistration({ fullname, username, email, password });
    setSubmitting(false);
    if (!res.success) {
      setError(res.message);
      return;
    }
    onModeChange('verify');
  };

  return (
    <>
      {error && (
        <div
          style={{
            background: 'var(--badge-red-bg)',
            border: '1px solid var(--badge-red-border)',
            color: 'var(--badge-red-text)',
            padding: '10px 12px',
            borderRadius: '8px',
            fontSize: '13px',
            marginBottom: '14px'
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">{tr('Họ và tên', 'Full Name')}</label>
          <input
            type="text"
            className="form-control"
            autoFocus
            placeholder={tr('VD: Nguyễn Văn A', 'e.g., Nguyen Van A')}
            value={fullname}
            onChange={(e) => setFullname(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">{tr('Tên đăng nhập', 'Username')}</label>
          <input
            type="text"
            className="form-control"
            placeholder={tr('VD: nguyenvana (chữ, số, _)', 'e.g., nguyenvana (letters, numbers, _)')}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">{tr('Địa chỉ Email', 'Email Address')}</label>
          <input
            type="email"
            className="form-control"
            placeholder="student@usth.edu.vn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">{tr('Mật khẩu', 'Password')}</label>
          <div className="auth-input-wrap">
            <input
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              placeholder={tr('Tối thiểu 8 ký tự, chữ hoa, thường, số & ký tự đặc biệt', 'Min 8 chars, Upper, Lower, Digit & Special char')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="auth-pass-toggle"
              onClick={() => setShowPassword((v) => !v)}
              title={showPassword ? tr('Ẩn mật khẩu', 'Hide password') : tr('Hiện mật khẩu', 'Show password')}
              aria-label={showPassword ? tr('Ẩn mật khẩu', 'Hide password') : tr('Hiện mật khẩu', 'Show password')}
            >
              {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginTop: '8px', fontSize: '11.5px' }}>
            <span style={{ color: complexity.hasMinLen ? 'var(--badge-green-text)' : 'var(--text-muted)' }}>✓ {tr('Tối thiểu 8 ký tự', 'Min 8 characters')}</span>
            <span style={{ color: complexity.hasLower ? 'var(--badge-green-text)' : 'var(--text-muted)' }}>✓ {tr('Chữ thường (a-z)', 'Lowercase (a-z)')}</span>
            <span style={{ color: complexity.hasUpper ? 'var(--badge-green-text)' : 'var(--text-muted)' }}>✓ {tr('Chữ in hoa (A-Z)', 'Uppercase (A-Z)')}</span>
            <span style={{ color: complexity.hasDigit ? 'var(--badge-green-text)' : 'var(--text-muted)' }}>✓ {tr('Chữ số (0-9)', 'Digit (0-9)')}</span>
            <span style={{ color: complexity.hasSpecial ? 'var(--badge-green-text)' : 'var(--text-muted)' }}>✓ {tr('Ký tự đặc biệt (!@#$)', 'Special char (!@#$)')}</span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">{tr('Xác nhận mật khẩu', 'Confirm Password')}</label>
          <div className="auth-input-wrap">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              className="form-control"
              placeholder={tr('Nhập lại mật khẩu', 'Re-enter your password')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="auth-pass-toggle"
              onClick={() => setShowConfirmPassword((v) => !v)}
              title={showConfirmPassword ? tr('Ẩn mật khẩu xác nhận', 'Hide confirm password') : tr('Hiện mật khẩu xác nhận', 'Show confirm password')}
              aria-label={showConfirmPassword ? tr('Ẩn mật khẩu xác nhận', 'Hide confirm password') : tr('Hiện mật khẩu xác nhận', 'Show confirm password')}
            >
              {showConfirmPassword ? <Eye size={17} /> : <EyeOff size={17} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn btn-primary btn-block" style={{ padding: '11px' }}>
          {submitting ? tr('Đang đăng ký...', 'Registering...') : tr('Đăng ký & Gửi mã OTP', 'Register & Send OTP Code')}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13.5px', color: 'var(--text-muted)' }}>
        {tr('Đã có tài khoản?', 'Already have an account?')}{' '}
        <button type="button" className="auth-link-btn" onClick={() => onModeChange('login')}>
          {tr('Đăng nhập', 'Sign in')}
        </button>
      </div>
    </>
  );
}

function VerifyEmailForm({ onModeChange, onAuthSuccess }) {
  const { pendingRegistration, verifyRegistrationOtp, notify } = useApp();
  const { tr } = useLanguage();
  const [email, setEmail] = useState(pendingRegistration?.email || '');
  const [otp, setOtp] = useState(pendingRegistration?.otpCode || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (pendingRegistration?.email) {
      setEmail(pendingRegistration.email);
    }
    if (pendingRegistration?.otpCode) {
      setOtp(pendingRegistration.otpCode);
    }
  }, [pendingRegistration?.email, pendingRegistration?.otpCode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await verifyRegistrationOtp(otp, email);
    setSubmitting(false);
    if (!res.success) {
      setError(res.message);
      return;
    }
    setError('');
    if (res.redirectLogin) {
      onModeChange('login');
      return;
    }
    onAuthSuccess?.(res.user);
  };

  const handleResend = async () => {
    if (!email) return;
    try {
      const res = await api.auth.resendCode(email);
      notify(res.message || 'Verification OTP resent.', 'info');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div style={{ textAlign: 'center', marginBottom: '18px' }}>
        <div
          style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '10px'
          }}
        >
          <Mail size={26} />
        </div>
        <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
          {tr('Nhập mã OTP 6 chữ số đã gửi tới', 'Enter the 6-digit OTP code sent to')}{' '}
          <strong style={{ color: 'var(--text-main)' }}>{email || tr('email của bạn', 'your email')}</strong>
        </p>
      </div>

      <div
        style={{
          background: 'var(--badge-blue-bg)',
          border: '1px solid var(--fc-answer-border)',
          borderRadius: '8px',
          padding: '10px 12px',
          marginBottom: '16px',
          fontSize: '12.5px',
          color: 'var(--badge-blue-text)'
        }}
      >
        <strong>Dev Tip:</strong> If SMTP is not configured in <code>.env</code>, check the 6-digit code directly in the NestJS Backend terminal output.
      </div>

      {error && (
        <div style={{ color: 'var(--badge-red-text)', fontSize: '13px', marginBottom: '12px', fontWeight: 500 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">{tr('Email đã đăng ký', 'Registered Email')}</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">{tr('Mã OTP xác thực (6 chữ số)', '6-Digit OTP Verification Code')}</label>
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
          {submitting ? tr('Đang xác thực...', 'Verifying...') : tr('Xác thực & Kích hoạt tài khoản', 'Verify & Activate Account')}
        </button>

        <button
          type="button"
          onClick={handleResend}
          className="btn btn-light btn-block"
          style={{ marginTop: '10px' }}
        >
          {tr('Gửi lại mã OTP', 'Resend OTP Code')}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13.5px' }}>
        <button type="button" className="auth-link-btn" onClick={() => onModeChange('login')}>
          {tr('← Quay lại đăng nhập', '← Back to Login')}
        </button>
      </div>
    </>
  );
}

function ForgotPasswordForm({ onModeChange }) {
  const { notify } = useApp();
  const { tr } = useLanguage();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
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
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const comp = validatePasswordComplexity(newPassword);
    if (!comp.valid) {
      setError('New password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.auth.resetPassword(email.trim(), inputOtp.trim(), newPassword);
      notify(res.message || 'Password reset successfully!', 'success');
      onModeChange('login');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {error && (
        <div style={{ color: 'var(--badge-red-text)', fontSize: '13px', marginBottom: '12px', fontWeight: 500 }}>
          {error}
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleRequestCode}>
          <div className="form-group">
            <label className="form-label">{tr('Email đã đăng ký', 'Registered Email Address')}</label>
            <input
              type="email"
              className="form-control"
              autoFocus
              placeholder="e.g., admin@programmize.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={submitting} className="btn btn-primary btn-block" style={{ padding: '11px' }}>
            {submitting ? tr('Đang gửi...', 'Sending...') : tr('Gửi mã đặt lại', 'Send Reset Code')}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetSubmit}>
          <div className="form-group">
            <label className="form-label">{tr('Mã xác thực 6 chữ số', '6-Digit Reset Code')}</label>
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
            <label className="form-label">{tr('Mật khẩu mới', 'New Password')}</label>
            <div className="auth-input-wrap">
              <input
                type={showNewPassword ? 'text' : 'password'}
                className="form-control"
                placeholder={tr('Tối thiểu 8 ký tự, chữ hoa, thường, số & ký tự đặc biệt', 'Min 8 chars, Upper, Lower, Digit & Special')}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="auth-pass-toggle"
                onClick={() => setShowNewPassword((v) => !v)}
                title={showNewPassword ? tr('Ẩn mật khẩu', 'Hide password') : tr('Hiện mật khẩu', 'Show password')}
                aria-label={showNewPassword ? tr('Ẩn mật khẩu', 'Hide password') : tr('Hiện mật khẩu', 'Show password')}
              >
                {showNewPassword ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn btn-primary btn-block" style={{ padding: '11px' }}>
            {submitting ? tr('Đang cập nhật...', 'Updating...') : tr('Đặt lại mật khẩu', 'Reset Password')}
          </button>
        </form>
      )}

      <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13.5px' }}>
        <button type="button" className="auth-link-btn" onClick={() => onModeChange('login')}>
          {tr('← Quay lại đăng nhập', '← Back to Login')}
        </button>
      </div>
    </>
  );
}

export default function AuthCard({ mode = 'login', onModeChange, onClose, onAuthSuccess }) {
  const { tr } = useLanguage();
  const isTabMode = mode === 'login' || mode === 'register';

  const subtitle =
    mode === 'login'
      ? tr('Chào mừng trở lại! Đăng nhập để tiếp tục học.', 'Welcome back! Sign in to continue learning.')
      : mode === 'register'
        ? tr('Tạo tài khoản Học viên miễn phí.', 'Create your free student account.')
        : mode === 'verify'
          ? tr('Xác thực Email', 'Verify Your Email')
          : tr('Quên mật khẩu', 'Forgot Password');

  return (
    <>
      <button
        type="button"
        className="auth-modal-close"
        onClick={onClose}
        aria-label={tr('Đóng', 'Close')}
        title={tr('Đóng (Esc)', 'Close (Esc)')}
      >
        <X size={18} />
      </button>

      <div className="auth-modal-header">
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '24px',
            fontWeight: 800,
            color: 'var(--text-main)',
            marginBottom: '6px'
          }}
        >
          <span style={{ color: 'var(--primary)', fontWeight: 900 }}>&lt;/&gt;</span> Programmize
        </div>
        <div style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>
          {subtitle}
        </div>
      </div>

      {isTabMode && (
        <div className="auth-modal-tabs" role="tablist" aria-label={tr('Chọn chế độ', 'Authentication mode')}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-modal-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => onModeChange('login')}
          >
            {tr('Đăng nhập', 'Sign in')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-modal-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => onModeChange('register')}
          >
            {tr('Đăng ký', 'Register')}
          </button>
        </div>
      )}

      {mode === 'login' && <LoginForm onModeChange={onModeChange} onAuthSuccess={onAuthSuccess} />}
      {mode === 'register' && <RegisterForm onModeChange={onModeChange} />}
      {mode === 'verify' && <VerifyEmailForm onModeChange={onModeChange} onAuthSuccess={onAuthSuccess} />}
      {mode === 'forgot' && <ForgotPasswordForm onModeChange={onModeChange} />}
    </>
  );
}
