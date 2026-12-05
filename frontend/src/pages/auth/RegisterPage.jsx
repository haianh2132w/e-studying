import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertTriangle, Mail } from 'lucide-react';
import { useApp, validatePasswordComplexity } from '../../context/AppContext';
import { api } from '../../services/api';

export function RegisterPage() {
  const { startRegistration, csrfToken } = useApp();
  const [fullname, setFullname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const complexity = validatePasswordComplexity(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Confirm password does not match!');
      return;
    }
    setSubmitting(true);
    const res = await startRegistration({ fullname, username, email, password });
    setSubmitting(false);
    if (!res.success) {
      setError(res.message);
      return;
    }
    navigate('/verify');
  };

  return (
    <div className="auth-bg">
      <div className="auth-card" style={{ maxWidth: '450px' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '25px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
            <span style={{ color: '#0066ff' }}>&lt;/&gt;</span> Programmize
          </div>
          <div style={{ fontSize: '17px', color: '#475569', fontWeight: 500 }}>Create Student Account</div>
        </div>

        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              padding: '10px 12px',
              borderRadius: '7px',
              fontSize: '13px',
              marginBottom: '14px'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input type="hidden" name="csrfToken" value={csrfToken} />

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., Nguyen Van A"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., nguyenvana (letters, numbers, _)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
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
            <label className="form-label">Password (BCrypt cost 12)</label>
            <input
              type="password"
              className="form-control"
              placeholder="Min 8 chars, Upper, Lower, Digit & Special char"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginTop: '8px', fontSize: '11.5px' }}>
              <span style={{ color: complexity.hasMinLen ? '#16a34a' : '#64748b' }}>✓ Min 8 characters</span>
              <span style={{ color: complexity.hasLower ? '#16a34a' : '#64748b' }}>✓ Lowercase (a-z)</span>
              <span style={{ color: complexity.hasUpper ? '#16a34a' : '#64748b' }}>✓ Uppercase (A-Z)</span>
              <span style={{ color: complexity.hasDigit ? '#16a34a' : '#64748b' }}>✓ Digit (0-9)</span>
              <span style={{ color: complexity.hasSpecial ? '#16a34a' : '#64748b' }}>✓ Special char (!@#$)</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary btn-block" style={{ padding: '11px' }}>
            {submitting ? 'Registering...' : 'Register & Send OTP Code'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13.5px' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#0066ff', fontWeight: 600 }}>
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
