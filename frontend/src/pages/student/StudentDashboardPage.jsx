import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PlayCircle } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptCourse, adaptClass } from '../../services/adapters';

export function StudentDashboardPage() {
  const { isLive, currentUser, enrollments } = useApp();
  const { tr, localizeCourse, localizeClass } = useLanguage();
  const [liveCourses, setLiveCourses] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);

  useEffect(() => {
    if (!isLive || !currentUser) return;
    api.student.myCourses({ page: 1, limit: 20 }).then((r) => setLiveCourses((r.items || []).map(adaptCourse))).catch(() => {});
    api.student.myClasses({ page: 1, limit: 20 }).then((r) => setLiveClasses((r.items || []).map(adaptClass))).catch(() => {});
  }, [isLive, currentUser]);

  if (currentUser?.role === 'Instructor') {
    return <Navigate to="/instructor/dashboard" replace />;
  }
  if (currentUser?.role === 'Admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const myEnrollments = isLive ? enrollments : enrollments.filter((e) => !currentUser || e.user_id === currentUser.id);
  const myCourses = isLive
    ? liveCourses.map(localizeCourse).map((c) => ({ id: c.id, item_id: c.id, title: c.title, thumbnail_url: c.thumbnail_url, progress: 0 }))
    : myEnrollments.filter((e) => e.type === 'course');
  const myClasses = isLive
    ? liveClasses.map(localizeClass).map((c) => ({ id: c.id, item_id: c.id, title: c.title, thumbnail_url: c.thumbnail_url, instructor_name: c.instructor_name }))
    : myEnrollments.filter((e) => e.type === 'class');

  return (
    <PublicLayout>
      <div className="container-main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '26px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800 }}>
              {tr('Bảng điều khiển Học viên', 'Student Dashboard')} — {currentUser?.fullName}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14.5px' }}>
              {tr('Theo dõi các khóa học, lớp học, bài kiểm tra và lịch sử thanh toán của bạn.', 'Track your enrolled courses, live classes, quizzes, and payment history.')}
            </p>
          </div>
          <Link to="/profile" className="btn btn-outline-primary">{tr('Hồ sơ cá nhân', 'My Profile Settings')}</Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ fontSize: '13px', color: '#0066ff', fontWeight: 700 }}>{tr('Khóa học đã đăng ký', 'Enrolled Courses')}</div>
            <div style={{ fontSize: '32px', fontWeight: 800, marginTop: '6px' }}>{myCourses.length}</div>
          </div>
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ fontSize: '13px', color: '#16a34a', fontWeight: 700 }}>{tr('Lớp học đã tham gia', 'Enrolled Live Classes')}</div>
            <div style={{ fontSize: '32px', fontWeight: 800, marginTop: '6px' }}>{myClasses.length}</div>
          </div>
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ fontSize: '13px', color: '#ca8a04', fontWeight: 700 }}>{tr('Tổng số giao dịch', 'Total Transactions')}</div>
            <div style={{ fontSize: '32px', fontWeight: 800, marginTop: '6px' }}>{myEnrollments.length}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>{tr('Khóa học đang học', 'My Active Courses')}</h3>
              <Link to="/my-courses" style={{ color: '#0066ff', fontSize: '13.5px', fontWeight: 600 }}>{tr('Xem tất cả →', 'View All →')}</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {myCourses.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{tr('Bạn chưa đăng ký khóa học nào.', "You haven't enrolled in any courses yet.")}</p>}
              {myCourses.map((e) => (
                <div key={e.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={e.thumbnail_url} alt={e.title} style={{ width: '64px', height: '46px', borderRadius: '6px', objectFit: 'cover' }} />
                    <div style={{ fontWeight: 700, fontSize: '14.5px' }}>{e.title}</div>
                  </div>
                  <Link to={`/learn/${e.item_id}`} className="btn btn-primary btn-sm">
                    <PlayCircle size={14} /> {tr('Tiếp tục', 'Continue')}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>{tr('Lớp học đã tham gia', 'My Enrolled Classes')}</h3>
              <Link to="/my-classes" style={{ color: '#0066ff', fontSize: '13.5px', fontWeight: 600 }}>{tr('Xem tất cả →', 'View All →')}</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {myClasses.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{tr('Bạn chưa tham gia lớp học nào.', "You haven't joined any classes yet.")}</p>}
              {myClasses.map((e) => (
                <div key={e.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={e.thumbnail_url} alt={e.title} style={{ width: '64px', height: '46px', borderRadius: '6px', objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14.5px' }}>{e.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tr('Giảng viên', 'Instructor')}: {e.instructor_name}</div>
                    </div>
                  </div>
                  <Link to={`/my-class-details/${e.item_id}`} className="btn btn-outline-primary btn-sm">{tr('Vào lớp', 'Class Portal')}</Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
