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


export function AdminSettingListPage() {
  const { isLive, settings, setSettings, notify, refreshPublicData } = useApp();
  const [liveSettings, setLiveSettings] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ setting_name: '', description: '' });

  const loadLive = useCallback(async () => {
    if (!isLive) return;
    try {
      const res = await api.admin.listSettings({ page: 1, limit: 50 });
      setLiveSettings((res.items || []).map(adaptSetting));
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [isLive, notify]);

  useEffect(() => {
    void loadLive();
  }, [loadLive]);

  const list = isLive ? liveSettings : settings;

  const handleSave = async (e) => {
    e.preventDefault();
    if (isLive) {
      try {
        if (modal.mode === 'add') {
          await api.admin.createSetting({ type: 'CATEGORY', name: form.setting_name.trim(), description: form.description || undefined });
          notify('Category created successfully!', 'success');
        } else {
          await api.admin.updateSetting(modal.setting.setting_id, { name: form.setting_name.trim(), description: form.description || undefined });
          notify('Setting updated successfully!', 'success');
        }
        await loadLive();
        await refreshPublicData();
        setModal(null);
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    if (modal.mode === 'add') {
      const next = { setting_id: Math.max(0, ...settings.map((s) => s.setting_id)) + 1, setting_name: form.setting_name, type_name: 'Course Category', value: `CAT_${Date.now()}`, priority: 1, status: 1, description: form.description };
      setSettings((prev) => [...prev, next]);
      notify('New setting added!', 'success');
    } else {
      setSettings((prev) => prev.map((s) => (s.setting_id === modal.setting.setting_id ? { ...s, ...form } : s)));
      notify('Setting updated!', 'success');
    }
    setModal(null);
  };

  const handleToggle = async (s) => {
    const nextActive = s.status !== 1;
    if (isLive) {
      try {
        await api.admin.setSettingStatus(s.setting_id, nextActive);
        await loadLive();
        await refreshPublicData();
        notify('Setting status updated!', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setSettings((prev) => prev.map((item) => (item.setting_id === s.setting_id ? { ...item, status: nextActive ? 1 : 0 } : item)));
    notify('Setting status toggled!', 'info');
  };

  return (
    <DashboardLayout mode="admin">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff' }}>🏷️ Setting List (Roles &amp; Categories)</h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>Master data configurations for Roles and Categories.</p>
        </div>
        <button
          type="button"
          className="btn btn-success btn-sm"
          onClick={() => { setForm({ setting_name: '', description: '' }); setModal({ mode: 'add' }); }}
        >
          <PlusCircle size={15} /> Add Category Setting
        </button>
      </div>

      <div className="card" style={{ padding: '22px' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th style={{ textAlign: 'left' }}>SETTING NAME</th>
              <th>TYPE</th>
              <th style={{ textAlign: 'left' }}>DESCRIPTION</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.setting_id}>
                <td>{s.setting_id}</td>
                <td style={{ textAlign: 'left', fontWeight: 700 }}>{s.setting_name}</td>
                <td><span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>{s.type || s.type_name}</span></td>
                <td style={{ textAlign: 'left', color: 'var(--text-muted)' }}>{s.description}</td>
                <td><span className={`badge-pill ${s.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{s.status === 1 ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div className="action-btn-group">
                    <button type="button" className="action-icon-btn edit" onClick={() => { setForm({ setting_name: s.setting_name, description: s.description }); setModal({ mode: 'edit', setting: s }); }}><Edit3 size={14} /></button>
                    <button type="button" className="action-icon-btn toggle" onClick={() => handleToggle(s)}><Ban size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{modal.mode === 'add' ? 'Add New Category' : 'Update Setting'}</h3>
              <button type="button" onClick={() => setModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Setting Name</label>
                  <input type="text" className="form-control" value={form.setting_name} onChange={(e) => setForm({ ...form, setting_name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea rows={2} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Setting</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// 6. Admin Poster Moderation List (with required reason for Audit Log!)
