import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import AuthCard from './AuthCard';

export const AUTH_ROUTE_BY_MODE = {
  login: '/login',
  register: '/register',
  forgot: '/forgot-password',
  verify: '/verify'
};

const AUTH_ROUTES = Object.values(AUTH_ROUTE_BY_MODE);

export function resolveAuthRedirect(user, target) {
  if (user?.role === 'Admin' && target === '/support') return '/admin/support';
  return target;
}

export function AuthOverlayShell({ mode, onModeChange, onClose, onAuthSuccess }) {
  const { tr } = useLanguage();

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const dialogLabel =
    mode === 'register'
      ? tr('Đăng ký tài khoản', 'Register')
      : mode === 'verify'
        ? tr('Xác thực Email', 'Verify Email')
        : mode === 'forgot'
          ? tr('Quên mật khẩu', 'Forgot Password')
          : tr('Đăng nhập', 'Sign in');

  return (
    <div className="auth-modal-backdrop" onClick={onClose}>
      <div
        className="auth-modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={dialogLabel}
        onClick={(e) => e.stopPropagation()}
      >
        <AuthCard
          mode={mode}
          onModeChange={onModeChange}
          onClose={onClose}
          onAuthSuccess={onAuthSuccess}
        />
      </div>
    </div>
  );
}

export default function AuthModal() {
  const { authModal, switchAuthModalMode, closeAuthModal } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthRoute = AUTH_ROUTES.includes(location.pathname);

  useEffect(() => {
    if (authModal.open && isAuthRoute) {
      const targetRoute = AUTH_ROUTE_BY_MODE[authModal.mode] || '/login';
      const redirectTo = authModal.redirectTo;
      closeAuthModal();
      navigate(targetRoute, {
        replace: true,
        state: redirectTo ? { from: redirectTo } : location.state
      });
    }
  }, [authModal.open, authModal.mode, authModal.redirectTo, isAuthRoute, closeAuthModal, navigate, location.state]);

  if (!authModal.open || isAuthRoute) return null;

  const handleAuthSuccess = (user) => {
    const target = authModal.redirectTo;
    closeAuthModal();
    if (target) {
      navigate(resolveAuthRedirect(user, target));
    }
  };

  return (
    <AuthOverlayShell
      mode={authModal.mode}
      onModeChange={switchAuthModalMode}
      onClose={closeAuthModal}
      onAuthSuccess={handleAuthSuccess}
    />
  );
}
