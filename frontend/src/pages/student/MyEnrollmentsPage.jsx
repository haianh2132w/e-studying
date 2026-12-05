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

export function MyEnrollmentsPage() {
  const { isLive, currentUser, enrollments, refreshMyEnrollments } = useApp();

  useEffect(() => {
    if (isLive && currentUser) void refreshMyEnrollments();
  }, [isLive, currentUser, refreshMyEnrollments]);

  const list = isLive ? enrollments : enrollments.filter((e) => !currentUser || e.user_id === currentUser.user_id);

  return (
    <PublicLayout>
      <div className="container-main">
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>My Enrollments &amp; Payment History</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', marginBottom: '22px' }}>
          View all course and class registrations, enrollment dates, payment methods, and statuses.
        </p>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>TYPE</th>
                <th style={{ textAlign: 'left' }}>COURSE / CLASS TITLE</th>
                <th>PRICE PAID</th>
                <th>PAYMENT METHOD</th>
                <th>ENROLLED DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '32px', color: 'var(--text-muted)' }}>No enrollment records found.</td>
                </tr>
              ) : (
                list.map((e) => (
                  <tr key={e.enrollment_id}>
                    <td>#{e.enrollment_id}</td>
                    <td>
                      <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', textTransform: 'uppercase' }}>
                        {e.type}
                      </span>
                    </td>
                    <td style={{ textAlign: 'left', fontWeight: 700 }}>{e.title}</td>
                    <td style={{ fontWeight: 700, color: '#16a34a' }}>{formatVND(e.price_paid)}</td>
                    <td>{e.payment_method}</td>
                    <td>{e.enrolled_at}</td>
                    <td>
                      <span className={`badge-pill ${e.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                        {e.statusRaw || (e.status === 1 ? 'ACTIVE' : 'PENDING')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PublicLayout>
  );
}
