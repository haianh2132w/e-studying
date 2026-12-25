import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';

export function EnrollmentSuccessPage() {
  const { tr } = useLanguage();
=======

export function EnrollmentSuccessPage() {
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  return (
    <PublicLayout>
      <div className="container-main" style={{ maxWidth: '620px', textAlign: 'center', padding: '60px 20px' }}>
        <div className="card" style={{ padding: '40px 32px' }}>
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              background: '#dcfce7',
              color: '#16a34a',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '18px'
            }}
          >
            <CheckCircle2 size={38} />
          </div>
<<<<<<< HEAD
          <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '10px' }}>
            {tr('Đăng ký thành công!', 'Enrollment Successful!')}
          </h1>
          <p style={{ fontSize: '14.5px', color: 'var(--text-muted)', marginBottom: '26px' }}>
            {tr(
              'Giao dịch của bạn đã được xác nhận và khóa học/lớp học đã được kích hoạt.',
              'Your transaction has been confirmed and your course/class enrollment is now ACTIVE.'
            )}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/my-courses" className="btn btn-primary">{tr('Vào Khóa học của tôi', 'Go to My Courses')}</Link>
            <Link to="/my-enrollments" className="btn btn-outline-primary">{tr('Xem lịch sử đăng ký', 'View My Enrollments')}</Link>
=======
          <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '10px' }}>Enrollment Successful!</h1>
          <p style={{ fontSize: '14.5px', color: 'var(--text-muted)', marginBottom: '26px' }}>
            Your transaction has been confirmed and your course/class enrollment is now ACTIVE.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/my-courses" className="btn btn-primary">Go to My Courses</Link>
            <Link to="/my-enrollments" className="btn btn-outline-primary">View My Enrollments</Link>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

// Interactive Lesson & Quiz Player (Live NestJS + Demo fallback)
