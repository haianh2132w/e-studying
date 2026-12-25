import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
<<<<<<< HEAD
import { RefreshCw, LogOut, ShieldAlert } from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
=======
import { RefreshCw, LogOut } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';
import { adaptAuditLog } from '../../services/adapters';

export function AdminSecurityAuditPage() {
  const { isLive, auditLogs, csrfToken, sessionMeta, rotateSession, expireSession, notify } = useApp();
<<<<<<< HEAD
  const { tr } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [liveLogs, setLiveLogs] = useState([]);
  const navigate = useNavigate();

  const loadLogs = useCallback(async () => {
    if (!isLive) return;
    try {
      const res = await api.admin.auditLogs({ page: 1, limit: 50 });
      setLiveLogs((res.items || []).map(adaptAuditLog));
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, notify]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const logs = isLive ? liveLogs : auditLogs;

  const securityMatrix = [
    { id: 1, feature: 'Bcrypt Password Hashing', files: 'auth.service.ts, users.service.ts', methods: 'bcrypt.hash(pw, 12), dummyHash timing defense', defense: 'Password theft, Rainbow tables, User enumeration' },
    { id: 2, feature: 'RBAC Authorization', files: 'jwt-auth.guard.ts, roles.guard.ts', methods: '@Roles(), OwnershipService, AccessService', defense: 'Unauthorized access, Privilege escalation (HTTP 403)' },
    { id: 3, feature: 'Session & Refresh Rotation', files: 'auth.controller.ts, auth.service.ts', methods: 'HttpOnly access_token + refresh_token rotation', defense: 'Token theft, Session fixation, Replay attacks' },
    { id: 4, feature: 'CSRF Protection', files: 'csrf.guard.ts', methods: 'Double-Submit Cookie (x-csrf-token == csrf_token)', defense: 'Cross-Site Request Forgery on POST/PATCH/PUT/DELETE' },
    { id: 5, feature: 'SQL Injection Prevention', files: 'PrismaService (All modules)', methods: 'Parameterized Prisma ORM queries', defense: 'SQL Injection attacks' },
    { id: 6, feature: 'XSS Protection', files: 'sanitize.ts', methods: 'sanitize-html strict whitelist (blocks javascript:/data:)', defense: 'Stored & Reflected XSS in posts and lessons' },
    { id: 7, feature: 'Security Headers', files: 'main.ts (helmet)', methods: 'CSP, HSTS, X-Frame-Options, nosniff', defense: 'Clickjacking, MIME sniffing, SSL stripping' },
    { id: 8, feature: 'Rate Limiting', files: 'app.module.ts (@nestjs/throttler)', methods: 'Global 100/min, Auth 3-5/min, Upload 10-20/min', defense: 'Brute force & DoS attacks (HTTP 429)' },
    { id: 9, feature: 'Audit Logging', files: 'audit.interceptor.ts, audit.service.ts', methods: 'Logs all Instructor/Admin writes & auth events (never req.body)', defense: 'Forensics, Compliance, Incident response' },
    { id: 10, feature: 'Secure File & Excel Upload', files: 'file-validator.ts, xlsx-reader.ts', methods: 'Magic Bytes + MIME + Zip Bomb <=30MB + Formula block', defense: 'Malware upload, Zip bombs, Excel Formula Injection' }
  ];

  return (
<<<<<<< HEAD
    <AdminShell>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
            <ShieldAlert size={13} /> {tr('BẢO MẬT & NHẬT KÝ KIỂM TOÁN', 'SECURITY & AUDIT LOGS')}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {tr('Kiến trúc Bảo mật & Nhật ký hệ thống', 'Security Architecture & Audit Logs')}
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
            {tr('Giám sát phiên đăng nhập JWT HttpOnly, mã CSRF và luồng nhật ký thao tác thời gian thực.', 'Real-time inspection of NestJS Guards, CSRF Token, and Database AuditLog stream.')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
=======
    <DashboardLayout mode="admin">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff' }}>🛡️ Security Architecture &amp; Audit Logs</h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
            Real-time inspection of NestJS Guards, CSRF Token, and Database AuditLog stream.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={async () => {
              await rotateSession();
              if (isLive) await loadLogs();
              notify('Session rotated & CSRF token refreshed!', 'success');
            }}
          >
<<<<<<< HEAD
            <RefreshCw size={15} /> {tr('Làm mới phiên & Nhật ký', 'Rotate Session & Refresh')}
=======
            <RefreshCw size={15} /> Rotate Session &amp; Refresh Logs
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={async () => {
              await expireSession('Session revoked. Please sign in again!');
              navigate('/login');
            }}
          >
<<<<<<< HEAD
            <LogOut size={15} /> {tr('Thu hồi phiên', 'Revoke Session')}
=======
            <LogOut size={15} /> Revoke Session &amp; Force Re-login
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </button>
        </div>
      </div>

<<<<<<< HEAD
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div className="card" style={{ padding: '20px', borderTop: '3px solid var(--primary)' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--primary)', marginBottom: '6px' }}>
=======
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0066ff', marginBottom: '6px' }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            ACTIVE AUTH SESSION (HttpOnly JWT + Refresh Rotation)
          </div>
          <code style={{ fontSize: '14px', fontWeight: 700 }}>{isLive ? 'HttpOnly Cookie (Protected from JS)' : sessionMeta.sessionId}</code>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>Last Rotated: {sessionMeta.lastRotatedAt}</div>
        </div>
<<<<<<< HEAD
        <div className="card" style={{ padding: '20px', borderTop: '3px solid #16a34a' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--badge-green-text)', marginBottom: '6px' }}>
=======
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#16a34a', marginBottom: '6px' }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            DOUBLE-SUBMIT CSRF TOKEN (x-csrf-token)
          </div>
          <code style={{ fontSize: '14px', fontWeight: 700 }}>{csrfToken || '(login to generate)'}</code>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>Auto-attached by src/services/api.js on all mutations</div>
        </div>
      </div>

<<<<<<< HEAD
      <div className="card" style={{ overflow: 'hidden', marginBottom: '26px', borderLeft: '4px solid var(--primary)' }}>
        <div style={{ background: 'var(--fc-answer-bg)', borderBottom: '1px solid var(--fc-answer-border)', color: 'var(--fc-answer-accent)', padding: '14px 20px', fontSize: '15px', fontWeight: 800 }}>
          {tr('Nhật ký thao tác hệ thống', 'Audit Log Stream')} ({logs.length})
        </div>
        <div style={{ padding: '18px 20px', overflowX: 'auto' }}>
=======
      <div className="card" style={{ padding: '22px', marginBottom: '26px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '14px' }}>📋 Audit Log Stream ({logs.length} records)</h2>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        <table className="data-table">
          <thead>
            <tr>
              <th>TIMESTAMP</th>
              <th>ACTION</th>
              <th>SEVERITY</th>
              <th>ACTOR / IP</th>
              <th style={{ textAlign: 'left' }}>DETAILS</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td style={{ fontSize: '12.5px', whiteSpace: 'nowrap' }}>{log.timestamp}</td>
                <td><code>{log.event}</code></td>
                <td>
<<<<<<< HEAD
                  <span className="badge-pill" style={{ background: log.severity === 'CRITICAL' ? 'var(--badge-red-bg)' : log.severity === 'WARNING' ? 'var(--badge-amber-bg)' : 'var(--badge-blue-bg)', color: log.severity === 'CRITICAL' ? 'var(--badge-red-text)' : log.severity === 'WARNING' ? 'var(--badge-amber-text)' : 'var(--badge-blue-text)' }}>
=======
                  <span className="badge-pill" style={{ background: log.severity === 'CRITICAL' ? '#dc2626' : log.severity === 'WARNING' ? '#f59e0b' : '#0284c7', color: '#fff' }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                    {log.severity}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>{log.actor}</td>
                <td style={{ textAlign: 'left', fontSize: '13px' }}>{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
<<<<<<< HEAD
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden', borderLeft: '4px solid var(--class-accent)' }}>
        <div style={{ background: 'var(--fc-answer-bg)', borderBottom: '1px solid var(--fc-answer-border)', color: 'var(--fc-answer-accent)', padding: '14px 20px', fontSize: '15px', fontWeight: 800 }}>
          {tr('Ma trận phòng vệ Bảo mật (Backend + Frontend)', 'Backend + Frontend Security Defense Matrix')}
        </div>
        <div style={{ padding: '18px 20px', overflowX: 'auto' }}>
=======
      </div>

      <div className="card" style={{ padding: '22px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '14px' }}>🔒 Backend + Frontend Security Defense Matrix</h2>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th style={{ textAlign: 'left' }}>FEATURE</th>
              <th style={{ textAlign: 'left' }}>FILES</th>
              <th style={{ textAlign: 'left' }}>MECHANISM</th>
              <th style={{ textAlign: 'left' }}>PROTECTION AGAINST</th>
            </tr>
          </thead>
          <tbody>
            {securityMatrix.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{row.feature}</td>
                <td style={{ textAlign: 'left' }}><code>{row.files}</code></td>
                <td style={{ textAlign: 'left', fontSize: '12.5px' }}><code>{row.methods}</code></td>
<<<<<<< HEAD
                <td style={{ textAlign: 'left', color: 'var(--badge-green-text)', fontWeight: 600 }}>{row.defense}</td>
=======
                <td style={{ textAlign: 'left', color: '#15803d', fontWeight: 600 }}>{row.defense}</td>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </tr>
            ))}
          </tbody>
        </table>
<<<<<<< HEAD
        </div>
      </div>
    </AdminShell>
=======
      </div>
    </DashboardLayout>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  );
}
