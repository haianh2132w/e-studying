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

export function StudentDashboardPage() {
  const { isLive, currentUser, enrollments } = useApp();
  const [liveCourses, setLiveCourses] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);

  useEffect(() => {
    if (!isLive || !currentUser) return;
    api.student.myCourses({ page: 1, limit: 20 }).then((r) => setLiveCourses((r.items || []).map(adaptCourse))).catch(() => {});
    api.student.myClasses({ page: 1, limit: 20 }).then((r) => setLiveClasses((r.items || []).map(adaptClass))).catch(() => {});
  }, [isLive, currentUser]);

  const myEnrollments = isLive ? enrollments : enrollments.filter((e) => !currentUser || e.user_id === currentUser.user_id);
  const myCourses = isLive
    ? liveCourses.map((c) => ({ enrollment_id: c.course_id, item_id: c.course_id, title: c.course_name, thumbnail_url: c.thumbnail_url, progress: 0 }))
    : myEnrollments.filter((e) => e.type === 'course');
  const myClasses = isLive
    ? liveClasses.map((c) => ({ enrollment_id: c.class_id, item_id: c.class_id, title: c.full_title, thumbnail_url: c.thumbnail_url, instructor_name: c.instructor_name }))
    : myEnrollments.filter((e) => e.type === 'class');

  return (
    <PublicLayout>
      <div className="container-main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '26px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800 }}>
              Student Dashboard — {currentUser?.fullname}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14.5px' }}>
              Track your enrolled courses, live classes, quizzes, and payment history.
            </p>
          </div>
          <Link to="/profile" className="btn btn-outline-primary">My Profile Settings</Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ fontSize: '13px', color: '#0066ff', fontWeight: 700 }}>Enrolled Courses</div>
            <div style={{ fontSize: '32px', fontWeight: 800, marginTop: '6px' }}>{myCourses.length}</div>
          </div>
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ fontSize: '13px', color: '#16a34a', fontWeight: 700 }}>Enrolled Live Classes</div>
            <div style={{ fontSize: '32px', fontWeight: 800, marginTop: '6px' }}>{myClasses.length}</div>
          </div>
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ fontSize: '13px', color: '#ca8a04', fontWeight: 700 }}>Total Transactions</div>
            <div style={{ fontSize: '32px', fontWeight: 800, marginTop: '6px' }}>{myEnrollments.length}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>My Active Courses</h3>
              <Link to="/my-courses" style={{ color: '#0066ff', fontSize: '13.5px', fontWeight: 600 }}>View All →</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {myCourses.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>You haven&apos;t enrolled in any courses yet.</p>}
              {myCourses.map((e) => (
                <div key={e.enrollment_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={e.thumbnail_url} alt={e.title} style={{ width: '64px', height: '46px', borderRadius: '6px', objectFit: 'cover' }} />
                    <div style={{ fontWeight: 700, fontSize: '14.5px' }}>{e.title}</div>
                  </div>
                  <Link to={`/learn/${e.item_id}`} className="btn btn-primary btn-sm">
                    <PlayCircle size={14} /> Continue
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>My Enrolled Classes</h3>
              <Link to="/my-classes" style={{ color: '#0066ff', fontSize: '13.5px', fontWeight: 600 }}>View All →</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {myClasses.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>You haven&apos;t joined any classes yet.</p>}
              {myClasses.map((e) => (
                <div key={e.enrollment_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={e.thumbnail_url} alt={e.title} style={{ width: '64px', height: '46px', borderRadius: '6px', objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14.5px' }}>{e.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Instructor: {e.instructor_name}</div>
                    </div>
                  </div>
                  <Link to={`/my-class-details/${e.item_id}`} className="btn btn-outline-primary btn-sm">Class Portal</Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
