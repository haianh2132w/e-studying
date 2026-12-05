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

export function MyClassesPage() {
  const { isLive, currentUser, enrollments, classes } = useApp();
  const [liveList, setLiveList] = useState([]);

  useEffect(() => {
    if (!isLive || !currentUser) return;
    api.student.myClasses({ page: 1, limit: 50 }).then((r) => setLiveList((r.items || []).map(adaptClass))).catch(() => {});
  }, [isLive, currentUser]);

  const items = isLive
    ? liveList
    : enrollments
        .filter((e) => (!currentUser || e.user_id === currentUser.user_id) && e.type === 'class')
        .map((enr) => classes.find((c) => Number(c.class_id) === Number(enr.item_id)) || classes[0]);

  return (
    <PublicLayout>
      <div className="container-main">
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '22px' }}>My Enrolled Classes</h1>
        {items.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>You are not enrolled in any classes yet.</p>
            <Link to="/public-classes" className="btn btn-primary">Browse Classes</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
            {items.map((cls) => (
              <div key={cls.class_id} className="course-card">
                <img src={cls.thumbnail_url} alt={cls.class_name} className="course-card-thumb" />
                <div className="course-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className="badge-pill badge-active">{cls.memberStatus || 'Active'}</span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>{cls.full_title || cls.class_name}</h3>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                    📅 {cls.start_date} → {cls.end_date}
                    <br />
                    🕒 {cls.schedule || cls.syllabus?.days_of_week?.join(', ')}
                  </p>
                  <Link to={`/my-class-details/${cls.class_id}`} className="btn btn-primary btn-block">
                    View Class Details &amp; Syllabus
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
