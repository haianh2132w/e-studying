import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertTriangle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';
import PublicLayout from '../../components/layout/PublicLayout';

export function LoginPage() {
  const { tr } = useLanguage();
=======
import PublicLayout from '../../components/layout/PublicLayout';

export function LoginPage() {
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const {
    login,
    loginWithGoogle,
    failedLoginAttempts,
<<<<<<< HEAD
    setFailedLoginAttempts,
    lockoutUntil,
    setLockoutUntil,
=======
    lockoutUntil,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    reloginNotice,
    setReloginNotice
  } = useApp();

  const [userOrEmail, setUserOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
<<<<<<< HEAD
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const googleBtnRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
<<<<<<< HEAD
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
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
    if (!clientId) return undefined;

    let cancelled = false;
    const renderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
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
          if (res.user.role === 'Admin') {
            navigate('/admin/dashboard');
          } else if (res.user.role === 'Instructor') {
<<<<<<< HEAD
            navigate('/instructor/dashboard');
=======
            navigate('/instructor/courses');
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          } else {
            navigate('/');
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with',
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return () => { cancelled = true; };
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
  }, [loginWithGoogle, navigate]);

<<<<<<< HEAD
  const isLockedOut = lockSecondsLeft > 0;
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const attemptsRemaining = Math.max(0, 5 - failedLoginAttempts);

  const handleSubmit = async (e) => {
    e.preventDefault();
<<<<<<< HEAD
    if (isLockedOut) return;
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    setSubmitting(true);
    const res = await login(userOrEmail, password);
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }
    setErrorMsg('');
    if (res.user.role === 'Admin') {
      navigate('/admin/dashboard');
    } else if (res.user.role === 'Instructor') {
<<<<<<< HEAD
      navigate('/instructor/dashboard');
=======
      navigate('/instructor/courses');
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    } else {
      navigate('/');
    }
  };

  return (
    <PublicLayout hideFooter>
    <div className="auth-bg auth-bg-embedded">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '26px',
              fontWeight: 800,
              color: '#0f172a',
              marginBottom: '6px'
            }}
          >
            <span style={{ color: '#0066ff', fontWeight: 900 }}>&lt;/&gt;</span> Programmize
          </Link>
<<<<<<< HEAD
          <div style={{ fontSize: '18px', color: '#475569', fontWeight: 500 }}>{tr('Đăng nhập', 'Login')}</div>
=======
          <div style={{ fontSize: '18px', color: '#475569', fontWeight: 500 }}>Login</div>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        </div>

        {/* Notice when session expired or password changed */}
        {reloginNotice && (
          <div
            style={{
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              padding: '10px 12px',
              marginBottom: '16px',
              fontSize: '13px',
              color: '#1e40af',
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
              style={{ background: 'transparent', border: 'none', color: '#1e40af', cursor: 'pointer' }}
            >
              <X size={15} />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
<<<<<<< HEAD
            <label className="form-label">{tr('Tên đăng nhập hoặc Email', 'Username or Email')}</label>
=======
            <label className="form-label">Username or Email</label>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            <input
              type="text"
              className="form-control"
              style={{ background: '#eef4ff' }}
              value={userOrEmail}
              onChange={(e) => setUserOrEmail(e.target.value)}
<<<<<<< HEAD
              placeholder={tr('Nhập tên đăng nhập hoặc email', 'Enter your username or email')}
=======
              placeholder="Enter your username or email"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              required
            />
            {errorMsg && (
              <div style={{ color: '#dc2626', fontSize: '13px', marginTop: '6px', fontWeight: 500 }}>
                {errorMsg}
              </div>
            )}
          </div>

          <div className="form-group">
<<<<<<< HEAD
            <label className="form-label">{tr('Mật khẩu', 'Password')}</label>
=======
            <label className="form-label">Password</label>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type={showPass ? 'text' : 'password'}
                className="form-control"
                style={{ background: '#eef4ff' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
<<<<<<< HEAD
                placeholder={tr('Nhập mật khẩu', 'Enter your password')}
=======
                placeholder="Enter your password"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  padding: '0 12px',
                  borderRadius: '7px',
                  border: '1px solid #94a3b8',
                  background: '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#475569'
                }}
                title={showPass ? 'Hide password' : 'Show password'}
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
            <Link to="/forgot-password" style={{ color: '#0066ff', fontWeight: 500 }}>
<<<<<<< HEAD
              {tr('Quên mật khẩu?', 'Forgot password?')}
            </Link>
          </div>

          {(failedLoginAttempts > 0 || isLockedOut) && (
            <div
              style={{
                background: isLockedOut ? '#fef2f2' : '#fff8db',
                border: `1px solid ${isLockedOut ? '#fecaca' : '#fde047'}`,
=======
              Forgot password?
            </Link>
          </div>

          {failedLoginAttempts > 0 && (
            <div
              style={{
                background: '#fff8db',
                border: '1px solid #fde047',
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                borderRadius: '8px',
                padding: '12px 14px',
                marginBottom: '16px',
                fontSize: '13.5px',
<<<<<<< HEAD
                color: isLockedOut ? '#991b1b' : '#713f12',
=======
                color: '#713f12',
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px'
              }}
            >
<<<<<<< HEAD
              <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px', color: isLockedOut ? '#dc2626' : '#854d0e' }} />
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
=======
              <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px', color: '#854d0e' }} />
              <span>
                {lockoutUntil && Date.now() < lockoutUntil
                  ? 'Account temporarily locked due to too many failed attempts.'
                  : `${attemptsRemaining} attempt(s) remaining before rate limit / lockout.`}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </span>
            </div>
          )}

<<<<<<< HEAD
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
                : tr('Đăng nhập', 'Login')}
          </button>
        </form>

        {import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '16px 0', color: '#94a3b8', fontSize: '12.5px' }}>
              <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
              <span>or</span>
              <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
            </div>
            <div ref={googleBtnRef} style={{ display: 'flex', justifyContent: 'center', minHeight: '40px' }} />
          </>
        )}

        <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '13.5px', color: '#334155' }}>
          {tr('Chưa có tài khoản?', "Don't have an account?")}{' '}
          <Link to="/register" style={{ color: '#0066ff', fontWeight: 600 }}>
            {tr('Đăng ký ngay', 'Register')}
=======
          <button type="submit" disabled={submitting} className="btn btn-primary btn-block" style={{ padding: '11px', fontSize: '15px' }}>
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '16px 0', color: '#94a3b8', fontSize: '12.5px' }}>
          <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
          <span>or</span>
          <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
        </div>

        {import.meta.env.VITE_GOOGLE_CLIENT_ID ? (
          <div ref={googleBtnRef} style={{ display: 'flex', justifyContent: 'center', minHeight: '40px' }} />
        ) : (
          import.meta.env.DEV && (
            <div style={{ textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
              Configure <code>VITE_GOOGLE_CLIENT_ID</code> in <code>frontend/.env</code> to enable Google Sign-In
            </div>
          )
        )}

        <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '13.5px', color: '#334155' }}>
          Don&apos;t have an account?{' '}
          <Link to="/register" style={{ color: '#0066ff', fontWeight: 600 }}>
            Register
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </Link>
        </div>
      </div>
    </div>
    </PublicLayout>
  );
}
