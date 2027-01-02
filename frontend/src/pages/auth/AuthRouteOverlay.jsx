import React, { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { HomePage } from '../public/HomePage';
import {
  AUTH_ROUTE_BY_MODE,
  AuthOverlayShell,
  resolveAuthRedirect
} from '../../components/auth/AuthModal';

export default function AuthRouteOverlay({ mode = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();

  const rawFrom = location.state?.from;
  const redirectTo =
    typeof rawFrom === 'string' && rawFrom.startsWith('/') && !rawFrom.startsWith('//')
      ? rawFrom
      : null;

  const handleClose = useCallback(() => {
    navigate('/', { replace: true });
  }, [navigate]);

  const handleModeChange = (nextMode) => {
    const targetRoute = AUTH_ROUTE_BY_MODE[nextMode] || '/login';
    navigate(targetRoute, { replace: true, state: location.state });
  };

  const handleAuthSuccess = (user) => {
    if (redirectTo) {
      navigate(resolveAuthRedirect(user, redirectTo), { replace: true });
      return;
    }
    if (user?.role === 'Admin') {
      navigate('/admin/dashboard', { replace: true });
    } else if (user?.role === 'Instructor') {
      navigate('/instructor/dashboard', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  return (
    <>
      <HomePage />
      <AuthOverlayShell
        mode={mode}
        onModeChange={handleModeChange}
        onClose={handleClose}
        onAuthSuccess={handleAuthSuccess}
      />
    </>
  );
}
