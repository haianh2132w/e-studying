import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ROLE_LEVEL = {
  Student: 1,
  Instructor: 2,
  Admin: 3
};

export default function RequireRole({ minRole, children }) {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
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
            403 Forbidden — Access Denied
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '22px', lineHeight: 1.6 }}>
            Your current account (<strong>{currentUser.role}</strong>) does not have permission to access this{' '}
            <strong>{minRole}</strong> area.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn-primary">
              Return Home
            </Link>
            <Link to="/login" className="btn btn-light">
              Sign in with another account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
