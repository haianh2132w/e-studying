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


export function AdminPosterListPage() {
  const { isLive, posters, setPosters, notify, addAuditLog, refreshPublicData } = useApp();
  const [livePosts, setLivePosts] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteReason, setDeleteReason] = useState('Community guideline violation');

  const loadLive = useCallback(async () => {
    if (!isLive) return;
    try {
      const res = await api.admin.listPosts({ page: 1, limit: 50 });
      setLivePosts((res.items || []).map(adaptPost));
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, notify]);

  useEffect(() => {
    void loadLive();
  }, [loadLive]);

  const list = isLive ? livePosts : posters;

  const confirmDelete = async (e) => {
    e.preventDefault();
    if (!deleteTarget) return;
    if (isLive) {
      try {
        await api.admin.deletePost(deleteTarget.post_id, deleteReason.trim());
        await loadLive();
        await refreshPublicData();
        notify(`Deleted post "${deleteTarget.title}" and recorded Audit Log.`, 'info');
        setDeleteTarget(null);
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    setPosters((prev) => prev.filter((p) => p.post_id !== deleteTarget.post_id));
    addAuditLog('DELETE_POST', 'WARNING', `Deleted poster "${deleteTarget.title}" (${deleteReason})`);
    notify(`Deleted poster "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  };

  return (
    <DashboardLayout mode="admin">
      <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff', marginBottom: '8px' }}>📄 Poster &amp; Blog Moderation List</h1>
      <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '20px' }}>
        Monitor all community blog posts (published &amp; drafts) and remove violations with audit trail reason.
      </p>

      <div className="card" style={{ padding: '22px' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>POSTER TITLE</th>
              <th>AUTHOR</th>
              <th>CATEGORY</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.post_id}>
                <td>{p.post_id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{p.title}</td>
                <td>{p.author_name}</td>
                <td>{p.category_name}</td>
                <td><span className={`badge-pill ${p.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{p.status === 1 ? 'Published' : 'Draft'}</span></td>
                <td>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(p)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deleteTarget && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Delete Post — Audit Reason</h3>
              <button type="button" onClick={() => setDeleteTarget(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={confirmDelete}>
              <div className="modal-body">
                <p style={{ fontSize: '14px', marginBottom: '12px' }}>
                  Deleting: <strong>{deleteTarget.title}</strong>
                </p>
                <div className="form-group">
                  <label className="form-label">Reason (5–500 chars, recorded in AuditLog)</label>
                  <textarea rows={3} className="form-control" value={deleteReason} onChange={(e) => setDeleteReason(e.target.value)} minLength={5} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setDeleteTarget(null)}>Cancel</button>
                <button type="submit" className="btn btn-danger">Confirm Delete</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// 7. Security Implementation & Live Audit Logs Console
