import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Users,
  BookOpen,
  Monitor,
  TrendingUp,
  UserPlus,
  Star,
  Search,
  Wrench,
  PlusCircle,
  Edit3,
  Ban,
  Trash2,
  ChevronDown,
  FileSpreadsheet,
  X,
  RefreshCw,
  Download
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp, formatVND } from '../../context/AppContext';
import { api } from '../../services/api';
import { adaptUser, adaptCourse, adaptClass, adaptSetting, adaptPost, adaptAuditLog, toBackendRole } from '../../services/adapters';


export function AdminDashboardPage() {
  const { isLive, users, courses, classes, notify } = useApp();
  const [liveDash, setLiveDash] = useState(null);

  useEffect(() => {
    if (!isLive) return;
    api.admin.dashboard().then(setLiveDash).catch((err) => notify(err.message, 'error'));
  }, [isLive, notify]);

  const totalUsers = liveDash ? liveDash.users?.total : Math.max(32, users.length + 18);
  const totalCourses = liveDash ? liveDash.activeCourses : Math.max(32, courses.length + 20);
  const totalClasses = liveDash ? liveDash.activeClasses : Math.max(28, classes.length + 25);
  const monthlyRevenue = liveDash
    ? `VND${Number(liveDash.revenue?.last30Days || 0).toLocaleString('en-US')}`
    : 'VND98,000';

  const topCourses = liveDash
    ? (liveDash.topCourses || []).map((c, i) => ({ rank: i + 1, name: c.title, students: c.enrollments, extra: `${c.enrollments} enrolled` }))
    : [
        { rank: 1, name: 'Cyber Security Basics', students: 1, extra: 'VND3,000,000' },
        { rank: 2, name: '中文', students: 1, extra: 'VND500,000' },
        { rank: 3, name: 'Linux', students: 1, extra: 'VND275,000' }
      ];

  const topInstructorsOrUsers = liveDash
    ? (liveDash.topInstructors || []).map((inst, i) => ({ id: inst.id || i + 1, fullname: inst.fullName, role: 'Instructor', status: `${inst.enrollments} students` }))
    : [
        { id: 34, fullname: 'Trung Hieu', role: 'Student', status: 'Active' },
        { id: 33, fullname: 'hjhj', role: 'Student', status: 'Active' },
        { id: 32, fullname: 'Cuong Test', role: 'Student', status: 'Active' }
      ];

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <DashboardLayout mode="admin">
      <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
        📊 Admin Dashboard
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '26px' }}>
        <div className="card" style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0dcaf0', marginBottom: '6px' }}>Total Users</div>
            <div style={{ fontSize: '30px', fontWeight: 800 }}>{totalUsers}</div>
          </div>
          <Users size={44} color="#bfe5ee" />
        </div>

        <div className="card" style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#198754', marginBottom: '6px' }}>Active Courses</div>
            <div style={{ fontSize: '30px', fontWeight: 800 }}>{totalCourses}</div>
          </div>
          <BookOpen size={44} color="#c3e6cb" />
        </div>

        <div className="card" style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0d6efd', marginBottom: '6px' }}>Active Classes</div>
            <div style={{ fontSize: '30px', fontWeight: 800 }}>{totalClasses}</div>
          </div>
          <Monitor size={44} color="#b6d4fe" />
        </div>

        <div className="card" style={{ padding: '22px 24px', borderLeft: '4px solid #ffc107', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#ffc107', marginBottom: '6px' }}>Last 30d Revenue</div>
            <div style={{ fontSize: '24px', fontWeight: 800 }}>{monthlyRevenue}</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden', marginBottom: '26px' }}>
        <div style={{ background: '#0d6efd', color: '#ffffff', padding: '12px 20px', fontSize: '14.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={16} /> Monthly Revenue Trend
        </div>

        <div style={{ padding: '24px 28px' }}>
          <svg viewBox="0 0 960 240" style={{ width: '100%', height: '220px', overflow: 'visible' }}>
            {[100, 80, 60, 40, 20, 0].map((val, idx) => {
              const y = 15 + idx * 38;
              return (
                <g key={val}>
                  <text x="58" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">{val === 0 ? '0 ₫' : `${val}.000 ₫`}</text>
                  <line x1="68" y1={y} x2="940" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                </g>
              );
            })}
            <polygon points="68,19 147,205 940,205 68,205" fill="rgba(13, 110, 253, 0.14)" />
            <polyline fill="none" stroke="#0d6efd" strokeWidth="2.5" points="68,19 147,205 226,205 305,205 384,205 463,205 542,205 621,205 700,205 779,205 858,205 937,205" />
            {months.map((m, i) => {
              const x = 68 + i * 79;
              const y = i === 0 ? 19 : 205;
              return (
                <g key={m}>
                  <circle cx={x} cy={y} r="3.5" fill="#ffffff" stroke="#0d6efd" strokeWidth="2" />
                  <text x={x} y="224" textAnchor="middle" fontSize="10.5" fill="#64748b">{m}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ background: '#6c757d', color: '#ffffff', padding: '12px 18px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={16} /> {liveDash ? 'Top Performative Instructors' : 'Recent Registered Users'}
          </div>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>FULL NAME</th><th>ROLE</th><th>STATUS</th></tr>
            </thead>
            <tbody>
              {topInstructorsOrUsers.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td style={{ fontWeight: 500 }}>{u.fullname}</td>
                  <td>{u.role}</td>
                  <td><span className="badge-pill badge-active">{u.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ background: '#212529', color: '#ffffff', padding: '12px 18px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Star size={16} fill="#ffffff" /> Top 3 Selling Courses
          </div>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>COURSE NAME</th><th>STUDENTS</th><th>METRIC</th></tr>
            </thead>
            <tbody>
              {topCourses.map((c) => (
                <tr key={c.rank}>
                  <td>{c.rank}</td>
                  <td style={{ fontWeight: 500 }}>{c.name}</td>
                  <td>{c.students}</td>
                  <td>{c.extra}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

// 2. Admin Account List Management
