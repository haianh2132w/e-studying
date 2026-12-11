import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertTriangle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PublicLayout from '../../components/layout/PublicLayout';

export function LoginPage() {
  const {
    login,
    loginWithGoogle,
    failedLoginAttempts,
    lockoutUntil,
    savedAccount,
    clearSavedAccount,
    reloginNotice,
    setReloginNotice
  } = useApp();

  const [userOrEmail, setUserOrEmail] = useState(savedAccount?.email || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const googleBtnRef = useRef(null);
  const rememberMeRef = useRef(rememberMe);
  const navigate = useNavigate();

  useEffect(() => {
    rememberMeRef.current = rememberMe;
  }, [rememberMe]);

  useEffect(() => {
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
          const res = await loginWithGoogle(response.credential, rememberMeRef.current);
          setSubmitting(false);
          if (!res.success) {
            setErrorMsg(res.message);
            return;
          }
          setErrorMsg('');
          if (res.user.role === 'Admin') {
            navigate('/admin/dashboard');
          } else if (res.user.role === 'Instructor') {
            navigate('/instructor/courses');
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

  useEffect(() => {
    if (savedAccount?.email && !userOrEmail) {
      setUserOrEmail(savedAccount.email);
    }
  }, [savedAccount]);

  const attemptsRemaining = Math.max(0, 5 - failedLoginAttempts);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await login(userOrEmail, password, rememberMe);
    setSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }
    setErrorMsg('');
    if (res.user.role === 'Admin') {
      navigate('/admin/dashboard');
    } else if (res.user.role === 'Instructor') {
      navigate('/instructor/courses');
    } else {
      navigate('/');
    }
  };

  const handleSwitchAccount = () => {
    clearSavedAccount();
    setUserOrEmail('');
    setPassword('');
    setErrorMsg('');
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
          <div style={{ fontSize: '18px', color: '#475569', fontWeight: 500 }}>Login</div>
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

        {/* Saved Account Card (Remembered account requiring password re-entry) */}
        {savedAccount && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: '10px',
              border: '1px solid #dbeafe',
              background: '#f8fafc',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <img
                src={savedAccount.avatarUrl || savedAccount.avatar_url}
                alt={savedAccount.fullName || savedAccount.fullname}
                style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #0066ff' }}
              />
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {savedAccount.fullName || savedAccount.fullname}
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {savedAccount.email} • {savedAccount.role}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSwitchAccount}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#0066ff',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0,
                marginLeft: '8px'
              }}
            >
              Switch account
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username or Email</label>
            <input
              type="text"
              className="form-control"
              style={{ background: '#eef4ff' }}
              value={userOrEmail}
              onChange={(e) => setUserOrEmail(e.target.value)}
              placeholder="Enter your username or email"
              required
            />
            {errorMsg && (
              <div style={{ color: '#dc2626', fontSize: '13px', marginTop: '6px', fontWeight: 500 }}>
                {errorMsg}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type={showPass ? 'text' : 'password'}
                className="form-control"
                style={{ background: '#eef4ff' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoFocus={Boolean(savedAccount)}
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
              justifyContent: 'space-between',
              fontSize: '13.5px',
              marginBottom: '16px'
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#334155' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: '#0066ff', width: '15px', height: '15px' }}
              />
              Remember me
            </label>
            <Link to="/forgot-password" style={{ color: '#0066ff', fontWeight: 500 }}>
              Forgot password?
            </Link>
          </div>

          {failedLoginAttempts > 0 && (
            <div
              style={{
                background: '#fff8db',
                border: '1px solid #fde047',
                borderRadius: '8px',
                padding: '12px 14px',
                marginBottom: '16px',
                fontSize: '13.5px',
                color: '#713f12',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px'
              }}
            >
              <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px', color: '#854d0e' }} />
              <span>
                {lockoutUntil && Date.now() < lockoutUntil
                  ? 'Account temporarily locked due to too many failed attempts.'
                  : `${attemptsRemaining} attempt(s) remaining before rate limit / lockout.`}
              </span>
            </div>
          )}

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
          </Link>
        </div>
      </div>
    </div>
    </PublicLayout>
  );
}
