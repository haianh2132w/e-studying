import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
<<<<<<< HEAD
import { Eye, EyeOff } from 'lucide-react';
import { useApp, validatePasswordComplexity } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
=======
import { useApp, validatePasswordComplexity } from '../../context/AppContext';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import PublicLayout from '../../components/layout/PublicLayout';

export function RegisterPage() {
  const { startRegistration } = useApp();
<<<<<<< HEAD
  const { tr } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [fullname, setFullname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
<<<<<<< HEAD
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const complexity = validatePasswordComplexity(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
<<<<<<< HEAD
      setError(tr('Mật khẩu xác nhận không khớp!', 'Confirm password does not match!'));
=======
      setError('Confirm password does not match!');
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
    <PublicLayout hideFooter>
    <div className="auth-bg auth-bg-embedded">
      <div className="auth-card" style={{ maxWidth: '450px' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ fontSize: '25px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
            <span style={{ color: '#0066ff' }}>&lt;/&gt;</span> Programmize
          </div>
<<<<<<< HEAD
          <div style={{ fontSize: '17px', color: '#475569', fontWeight: 500 }}>{tr('Tạo tài khoản Học viên', 'Create Student Account')}</div>
=======
          <div style={{ fontSize: '17px', color: '#475569', fontWeight: 500 }}>Create Student Account</div>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
          <div className="form-group">
<<<<<<< HEAD
            <label className="form-label">{tr('Họ và tên', 'Full Name')}</label>
            <input
              type="text"
              className="form-control"
              placeholder={tr('VD: Nguyễn Văn A', 'e.g., Nguyen Van A')}
=======
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., Nguyen Van A"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
<<<<<<< HEAD
            <label className="form-label">{tr('Tên đăng nhập', 'Username')}</label>
            <input
              type="text"
              className="form-control"
              placeholder={tr('VD: nguyenvana (chữ, số, _)', 'e.g., nguyenvana (letters, numbers, _)')}
=======
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., nguyenvana (letters, numbers, _)"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
<<<<<<< HEAD
            <label className="form-label">{tr('Địa chỉ Email', 'Email Address')}</label>
=======
            <label className="form-label">Email Address</label>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
            <label className="form-label">{tr('Mật khẩu', 'Password')}</label>
            <div style={{ display: 'flex', gap: '6px' }}>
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
                onClick={() => setShowPassword((v) => !v)}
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
                title={showPassword ? 'Hide password' : 'Show password'}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginTop: '8px', fontSize: '11.5px' }}>
              <span style={{ color: complexity.hasMinLen ? '#16a34a' : '#64748b' }}>✓ {tr('Tối thiểu 8 ký tự', 'Min 8 characters')}</span>
              <span style={{ color: complexity.hasLower ? '#16a34a' : '#64748b' }}>✓ {tr('Chữ thường (a-z)', 'Lowercase (a-z)')}</span>
              <span style={{ color: complexity.hasUpper ? '#16a34a' : '#64748b' }}>✓ {tr('Chữ in hoa (A-Z)', 'Uppercase (A-Z)')}</span>
              <span style={{ color: complexity.hasDigit ? '#16a34a' : '#64748b' }}>✓ {tr('Chữ số (0-9)', 'Digit (0-9)')}</span>
              <span style={{ color: complexity.hasSpecial ? '#16a34a' : '#64748b' }}>✓ {tr('Ký tự đặc biệt (!@#$)', 'Special char (!@#$)')}</span>
=======
            <label className="form-label">Password</label>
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
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </div>
          </div>

          <div className="form-group">
<<<<<<< HEAD
            <label className="form-label">{tr('Xác nhận mật khẩu', 'Confirm Password')}</label>
            <div style={{ display: 'flex', gap: '6px' }}>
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
                onClick={() => setShowConfirmPassword((v) => !v)}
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
                title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary btn-block" style={{ padding: '11px' }}>
            {submitting ? tr('Đang đăng ký...', 'Registering...') : tr('Đăng ký & Gửi mã OTP', 'Register & Send OTP Code')}
=======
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
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
    </PublicLayout>
  );
}
