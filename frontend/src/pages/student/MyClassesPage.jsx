import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptClass } from '../../services/adapters';

export function MyClassesPage() {
  const { isLive, currentUser, enrollments, classes } = useApp();
  const { tr, localizeClass } = useLanguage();
  const [liveList, setLiveList] = useState([]);

  useEffect(() => {
    if (!isLive || !currentUser) return;
    api.student.myClasses({ page: 1, limit: 50 }).then((r) => setLiveList((r.items || []).map(adaptClass))).catch(() => {});
  }, [isLive, currentUser]);

  if (currentUser?.role === 'Instructor') {
    return <Navigate to="/instructor/classes" replace />;
  }

  const items = isLive
    ? liveList.map(localizeClass)
    : enrollments
        .filter((e) => (!currentUser || e.user_id === currentUser.id) && e.type === 'class')
        .map((enr) => classes.find((c) => Number(c.id) === Number(enr.item_id)) || classes[0]);

  return (
    <PublicLayout>
      <div className="container-main">
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '22px' }}>{tr('Lớp học của tôi', 'My Enrolled Classes')}</h1>
        {items.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>{tr('Bạn chưa đăng ký lớp học nào.', 'You are not enrolled in any classes yet.')}</p>
            <Link to="/public-classes" className="btn btn-primary">{tr('Khám phá lớp học', 'Browse Classes')}</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
            {items.map((cls) => (
              <div key={cls.id} className="course-card">
                <img src={cls.thumbnail_url} alt={cls.title} className="course-card-thumb" />
                <div className="course-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className="badge-pill badge-active">{cls.memberStatus || tr('Đang học', 'Active')}</span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>{cls.title}</h3>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                    📖 {(cls.syllabus?.lessons?.length || 0)} {tr('bài học', 'lessons')} • {cls.total_hours || 0} {tr('giờ học', 'hrs')}
                  </p>
                  <Link to={`/my-class-details/${cls.id}`} className="btn btn-primary btn-block">
                    {tr('Xem chi tiết & Giáo trình lớp', 'View Class Details & Syllabus')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
