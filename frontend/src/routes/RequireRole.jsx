import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

const ROLE_LEVEL = {
  Student: 1,
  Instructor: 2,
  Admin: 3
};

export default function RequireRole({ minRole, children }) {
  const { currentUser, backendStatus, authLoading, openAuthModal } = useApp();
  const { tr } = useLanguage();
  const location = useLocation();
  const fromPath = `${location.pathname}${location.search}`;

  if (authLoading || backendStatus === 'checking') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div className="card" style={{ padding: '24px 32px', color: 'var(--text-muted)', fontSize: '14.5px' }}>
          {tr('Đang khôi phục phiên đăng nhập...', 'Restoring session...')}
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: fromPath }} replace />;
  }

  const userLevel = ROLE_LEVEL[currentUser.role] || 0;
  const requiredLevel = ROLE_LEVEL[minRole] || 1;

  if (userLevel < requiredLevel) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div className="card" style={{ maxWidth: '500px', padding: '36px', textAlign: 'center' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: '#fef2f2',
              color: '#dc2626',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}
          >
            <ShieldAlert size={34} />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>
            {tr('403 — Không có quyền truy cập', '403 Forbidden — Access Denied')}
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '22px', lineHeight: 1.6 }}>
            {tr(
              `Tài khoản hiện tại (${currentUser.role}) không có quyền truy cập khu vực ${minRole}.`,
              `Your current account (${currentUser.role}) does not have permission to access this ${minRole} area.`
            )}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              {tr('Về trang chủ', 'Return Home')}
            </Link>
            <button
              type="button"
              className="btn btn-light"
              onClick={() => openAuthModal('login', { redirectTo: fromPath })}
            >
              {tr('Đăng nhập tài khoản khác', 'Sign in with another account')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
