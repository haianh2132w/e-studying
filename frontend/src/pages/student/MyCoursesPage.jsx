import React, { useState, useEffect } from 'react';
<<<<<<< HEAD
import { Link, Navigate } from 'react-router-dom';
import { PlayCircle, Star } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
=======
import { Link } from 'react-router-dom';
import { PlayCircle, Star } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp } from '../../context/AppContext';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';
import { adaptCourse } from '../../services/adapters';

export function MyCoursesPage() {
  const { isLive, currentUser, enrollments, classes, courses } = useApp();
<<<<<<< HEAD
  const { tr, localizeCourse } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [liveList, setLiveList] = useState([]);

  useEffect(() => {
    if (!isLive || !currentUser) return;
    api.student.myCourses({ page: 1, limit: 50 }).then((r) => setLiveList((r.items || []).map(adaptCourse))).catch(() => {});
  }, [isLive, currentUser]);

<<<<<<< HEAD
  if (currentUser?.role === 'Instructor') {
    return <Navigate to="/instructor/courses" replace />;
  }

=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const demoCourses = (() => {
    const direct = enrollments
      .filter((e) => (!currentUser || e.user_id === currentUser.id) && e.type === 'course' && e.status === 1)
      .map((e) => ({ ...e, unlockedViaClass: null }));

    const directIds = new Set(direct.map((d) => Number(d.item_id)));
    const enrolledClassIds = enrollments
      .filter((e) => (!currentUser || e.user_id === currentUser.id) && e.type === 'class' && e.status === 1)
      .map((e) => Number(e.item_id));

    const viaClasses = [];
    classes
      .filter((cls) => enrolledClassIds.includes(Number(cls.id)))
      .forEach((cls) => {
        (cls.included_course_ids || []).forEach((cid) => {
          if (directIds.has(Number(cid))) return;
          const c = courses.find((item) => Number(item.id) === Number(cid));
          if (!c) return;
          directIds.add(Number(cid));
          viaClasses.push({
            id: `class_${cls.id}_course_${c.id}`,
            item_id: c.id,
            title: c.title,
            thumbnail_url: c.thumbnail_url,
            instructor_name: c.instructor_name,
            unlockedViaClass: cls.title
          });
        });
      });

    return [...direct, ...viaClasses];
  })();

  const myCourses = isLive
<<<<<<< HEAD
    ? liveList.map(localizeCourse).map((c) => ({
=======
    ? liveList.map((c) => ({
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        id: c.id,
        item_id: c.id,
        title: c.title,
        thumbnail_url: c.thumbnail_url,
        instructor_name: c.instructor_name,
        enrolled_at: ''
      }))
    : demoCourses;

  return (
    <PublicLayout>
      <div className="container-main">
<<<<<<< HEAD
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '22px' }}>{tr('Khóa học của tôi', 'My Enrolled Courses')}</h1>
        {myCourses.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>{tr('Bạn chưa đăng ký khóa học nào.', 'You are not enrolled in any courses yet.')}</p>
            <Link to="/public-courses" className="btn btn-primary">{tr('Khám phá khóa học', 'Browse Courses')}</Link>
=======
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '22px' }}>My Enrolled Courses</h1>
        {myCourses.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>You are not enrolled in any courses yet.</p>
            <Link to="/public-courses" className="btn btn-primary">Browse Courses</Link>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '24px' }}>
            {myCourses.map((item) => (
              <div key={item.id} className="course-card">
                <div style={{ position: 'relative' }}>
                  <img src={item.thumbnail_url} alt={item.title} className="course-card-thumb" />
                  {item.unlockedViaClass && (
                    <span
                      className="badge-pill"
                      style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
<<<<<<< HEAD
                        background: 'var(--class-solid)',
=======
                        background: 'rgba(124, 58, 237, 0.92)',
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                        color: '#ffffff',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.18)'
                      }}
                    >
<<<<<<< HEAD
                      {tr('Thuộc lộ trình lớp', 'Part of class')} {item.unlockedViaClass}
=======
                      Included via {item.unlockedViaClass}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                    </span>
                  )}
                </div>
                <div className="course-card-body">
                  <h3 style={{ fontSize: '19px', fontWeight: 700, marginBottom: '6px' }}>{item.title}</h3>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
<<<<<<< HEAD
                    {tr('Giảng viên', 'Instructor')}: <strong>{item.instructor_name}</strong>
=======
                    Instructor: <strong>{item.instructor_name}</strong>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                    <Link
                      to={`/learn/${item.item_id}`}
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                    >
<<<<<<< HEAD
                      <PlayCircle size={16} /> {tr('Vào học', 'Learn')}
=======
                      <PlayCircle size={16} /> Learn
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                    </Link>
                    <Link
                      to={`/public-course-details/${item.item_id}#reviews`}
                      className="btn"
                      style={{ border: '1px solid var(--border-color)' }}
<<<<<<< HEAD
                      title={tr('Đánh giá khóa học', 'Rate & Review')}
                    >
                      <Star size={16} color="#f59e0b" /> {tr('Đánh giá', 'Review')}
=======
                      title="Rate & Review"
                    >
                      <Star size={16} color="#f59e0b" /> Review
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
