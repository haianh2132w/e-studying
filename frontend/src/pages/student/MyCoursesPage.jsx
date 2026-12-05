import React, { useState, useRef, useEffect } from 'react';
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  QrCode,
  Landmark,
  CreditCard,
  Clock,
  Award,
  ArrowLeft,
  Video,
  Folder,
  HelpCircle,
  CheckCircle2,
  Download,
  UserCog,
  Image,
  Key,
  X,
  BookOpen,
  PlayCircle,
  ShieldCheck,
  Trash2,
  FileText,
  ExternalLink
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, formatVND, validatePasswordComplexity } from '../../context/AppContext';
import { api } from '../../services/api';
import { adaptCourse, adaptClass, adaptEnrollment, adaptUser } from '../../services/adapters';

export function MyCoursesPage() {
  const { isLive, currentUser, enrollments, classes, courses } = useApp();
  const [liveList, setLiveList] = useState([]);

  useEffect(() => {
    if (!isLive || !currentUser) return;
    api.student.myCourses({ page: 1, limit: 50 }).then((r) => setLiveList((r.items || []).map(adaptCourse))).catch(() => {});
  }, [isLive, currentUser]);

  const demoCourses = (() => {
    const direct = enrollments
      .filter((e) => (!currentUser || e.user_id === currentUser.user_id) && e.type === 'course' && e.status === 1)
      .map((e) => ({ ...e, unlockedViaClass: null }));

    const directIds = new Set(direct.map((d) => Number(d.item_id)));
    const enrolledClassIds = enrollments
      .filter((e) => (!currentUser || e.user_id === currentUser.user_id) && e.type === 'class' && e.status === 1)
      .map((e) => Number(e.item_id));

    const viaClasses = [];
    classes
      .filter((cls) => enrolledClassIds.includes(Number(cls.class_id)))
      .forEach((cls) => {
        (cls.included_course_ids || []).forEach((cid) => {
          if (directIds.has(Number(cid))) return;
          const c = courses.find((item) => Number(item.course_id) === Number(cid));
          if (!c) return;
          directIds.add(Number(cid));
          viaClasses.push({
            enrollment_id: `class_${cls.class_id}_course_${c.course_id}`,
            item_id: c.course_id,
            title: c.course_name,
            thumbnail_url: c.thumbnail_url,
            instructor_name: c.instructor_name,
            unlockedViaClass: cls.class_name || cls.full_title
          });
        });
      });

    return [...direct, ...viaClasses];
  })();

  const myCourses = isLive
    ? liveList.map((c) => ({
        enrollment_id: c.course_id,
        item_id: c.course_id,
        title: c.course_name,
        thumbnail_url: c.thumbnail_url,
        instructor_name: c.instructor_name,
        enrolled_at: ''
      }))
    : demoCourses;

  return (
    <PublicLayout>
      <div className="container-main">
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '22px' }}>My Enrolled Courses</h1>
        {myCourses.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>You are not enrolled in any courses yet.</p>
            <Link to="/public-courses" className="btn btn-primary">Browse Courses</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '24px' }}>
            {myCourses.map((item) => (
              <div key={item.enrollment_id} className="course-card">
                <div style={{ position: 'relative' }}>
                  <img src={item.thumbnail_url} alt={item.title} className="course-card-thumb" />
                  {item.unlockedViaClass && (
                    <span
                      className="badge-pill"
                      style={{
                        position: 'absolute',
                        top: '12px',
                        left: '12px',
                        background: 'rgba(124, 58, 237, 0.92)',
                        color: '#ffffff',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.18)'
                      }}
                    >
                      Included via {item.unlockedViaClass}
                    </span>
                  )}
                </div>
                <div className="course-card-body">
                  <h3 style={{ fontSize: '19px', fontWeight: 700, marginBottom: '6px' }}>{item.title}</h3>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Instructor: <strong>{item.instructor_name}</strong>
                  </div>
                  <Link
                    to={`/learn/${item.item_id}`}
                    className="btn btn-primary btn-block"
                    style={{ marginTop: 'auto' }}
                  >
                    <PlayCircle size={16} /> Learn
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
