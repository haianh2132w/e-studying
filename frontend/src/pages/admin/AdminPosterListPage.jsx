import React, { useState, useEffect, useCallback } from 'react';
<<<<<<< HEAD
import { FileText, Trash2, X } from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
=======
import { Monitor, Trash2, X } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../../context/AppContext';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';
import { adaptPost } from '../../services/adapters';


export function AdminPosterListPage() {
  const { isLive, posters, setPosters, notify, addAuditLog, refreshPublicData } = useApp();
<<<<<<< HEAD
  const { tr } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
        await api.admin.deletePost(deleteTarget.id, deleteReason.trim());
        await loadLive();
        await refreshPublicData();
        notify(`Deleted post "${deleteTarget.title}" and recorded Audit Log.`, 'info');
        setDeleteTarget(null);
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    setPosters((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    addAuditLog('DELETE_POST', 'WARNING', `Deleted poster "${deleteTarget.title}" (${deleteReason})`);
    notify(`Deleted poster "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  };

  return (
<<<<<<< HEAD
    <AdminShell>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
          <FileText size={13} /> {tr('KIỂM DUYỆT BÀI VIẾT CỘNG ĐỒNG', 'COMMUNITY BLOG MODERATION')}
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
          {tr('Quản lý Bài viết & Blog', 'Blog & Poster Moderation')}
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>
          {tr('Theo dõi toàn bộ bài viết cộng đồng và xử lý vi phạm kèm ghi nhận nhật ký kiểm toán.', 'Monitor all community blog posts and remove violations with audit trail reason.')}
        </p>
      </div>

      <div className="card" style={{ padding: '22px' }}>
        <div style={{ overflowX: 'auto' }}>
=======
    <DashboardLayout mode="admin">
      <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff', marginBottom: '8px' }}>📄 Poster &amp; Blog Moderation List</h1>
      <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '20px' }}>
        Monitor all community blog posts (published &amp; drafts) and remove violations with audit trail reason.
      </p>

      <div className="card" style={{ padding: '22px' }}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
<<<<<<< HEAD
              <th style={{ textAlign: 'left' }}>{tr('TIÊU ĐỀ BÀI VIẾT', 'POSTER TITLE')}</th>
              <th>{tr('TÁC GIẢ', 'AUTHOR')}</th>
              <th>{tr('DANH MỤC', 'CATEGORY')}</th>
              <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
              <th>{tr('THAO TÁC', 'ACTIONS')}</th>
=======
              <th style={{ textAlign: 'left' }}>POSTER TITLE</th>
              <th>AUTHOR</th>
              <th>CATEGORY</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{p.title}</td>
                <td>{p.author_name}</td>
                <td>{p.category_name}</td>
<<<<<<< HEAD
                <td><span className={`badge-pill ${p.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{p.status === 1 ? tr('Đã đăng', 'Published') : tr('Bản nháp', 'Draft')}</span></td>
                <td>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(p)}>
                    <Trash2 size={14} /> {tr('Xóa', 'Delete')}
=======
                <td><span className={`badge-pill ${p.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{p.status === 1 ? 'Published' : 'Draft'}</span></td>
                <td>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(p)}>
                    <Trash2 size={14} /> Delete
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
<<<<<<< HEAD
        </div>
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      </div>

      {deleteTarget && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '450px' }}>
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
<<<<<<< HEAD
    </AdminShell>
=======
    </DashboardLayout>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  );
}

// 7. Security Implementation & Live Audit Logs Console
