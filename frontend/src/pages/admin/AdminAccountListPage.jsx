import React, {
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';
import {
  Users,
  Search,
  Wrench,
  PlusCircle,
  Edit3,
  Ban,
  ChevronDown,
  FileSpreadsheet,
  X,
  Download
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptUser, toBackendRole } from '../../services/adapters';


export function AdminAccountListPage() {
  const { currentUser, setCurrentUser, refreshPublicData, notify } = useApp();
  const { tr } = useLanguage();
  const [list, setList] = useState([]);
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page] = useState(1);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [accountModal, setAccountModal] = useState(null);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    fullname: '',
    username: '',
    email: '',
    role: 'Student',
    status: 1,
    password_plain: ''
  });

  const loadLiveUsers = useCallback(async () => {
    try {
      const res = await api.admin.listUsers({
        page,
        limit: 20,
        ...(search ? { q: search } : {}),
        ...(roleFilter !== 'All' ? { role: toBackendRole(roleFilter) } : {}),
        ...(statusFilter !== 'All' ? { isActive: statusFilter === 'Active' } : {})
      });
      setList((res.items || []).map(adaptUser));
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [page, search, roleFilter, statusFilter, notify]);

  useEffect(() => {
    void loadLiveUsers();
  }, [loadLiveUsers]);

  const handleToggleStatus = async (user) => {
    const nextActive = user.status !== 1;
    try {
      await api.admin.setUserStatus(user.id, nextActive);
      await loadLiveUsers();
      notify(`Changed ${user.username} status to ${nextActive ? 'Active' : 'Inactive'}`, 'info');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const openAddModal = () => {
    setForm({ fullname: '', username: '', email: '', role: 'Student', status: 1, password_plain: '' });
    setAccountModal({ mode: 'add' });
  };

  const openEditModal = (u) => {
    setForm({ fullname: u.fullName, username: u.username, email: u.email, role: u.role, status: u.status, password_plain: '' });
    setAccountModal({ mode: 'edit', user: u });
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    try {
      if (accountModal.mode === 'add') {
        await api.admin.createUser({
          email: form.email.trim(),
          username: form.username.trim(),
          fullName: form.fullname.trim(),
          password: form.password_plain,
          role: toBackendRole(form.role)
        });
        notify('New account created!', 'success');
      } else {
        await api.admin.updateUser(accountModal.user.id, {
          fullName: form.fullname.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          role: toBackendRole(form.role)
        });
        await refreshPublicData();
        if (currentUser && Number(accountModal.user.id) === Number(currentUser.id)) {
          const me = await api.users.getMe();
          if (me) setCurrentUser(adaptUser(me));
        }
        notify('Account updated!', 'success');
      }
      await loadLiveUsers();
      setAccountModal(null);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleImportUsersFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const res = await api.admin.importUsers(file);
      await loadLiveUsers();
      setToolsOpen(false);
      notify(`Accounts imported successfully (${res.imported ?? 'OK'})!`, 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <AdminShell>
      <input ref={fileRef} type="file" accept=".xlsx" style={{ display: 'none' }} onChange={handleImportUsersFile} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
            <Users size={13} /> {tr('QUẢN TRỊ NGƯỜI DÙNG • PHÂN QUYỀN RBAC', 'USER MANAGEMENT • RBAC')}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {tr('Quản lý Tài khoản', 'Account Management')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
            {tr('Tìm kiếm, tạo mới, phân quyền Học viên / Giảng viên / Quản trị viên và khóa/mở tài khoản.', 'Search, create, assign Student / Instructor / Admin roles, and toggle account status.')}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
          <div style={{ position: 'relative' }}>
            <button type="button" onClick={() => setToolsOpen(!toolsOpen)} className="btn btn-light btn-sm">
              <Wrench size={14} /> {tr('Công cụ', 'Tools')} <ChevronDown size={13} />
            </button>
            {toolsOpen && (
              <div style={{ position: 'absolute', right: 0, top: '40px', width: '220px', background: 'var(--bg-card)', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.14)', border: '1px solid var(--border-color)', padding: '6px 0', zIndex: 100 }}>
                <a href={api.instructor.templateUrl('users')} style={{ width: '100%', padding: '9px 14px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
                  <Download size={15} color="var(--primary)" /> {tr('Tệp mẫu users.xlsx', 'Template users.xlsx')}
                </a>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  style={{ width: '100%', padding: '9px 14px', background: 'transparent', border: 'none', textAlign: 'left', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}
                >
                  <FileSpreadsheet size={15} color="#16a34a" /> {tr('Nhập Excel (.xlsx)', 'Import Accounts (.xlsx)')}
                </button>
              </div>
            )}
          </div>

          <button type="button" onClick={openAddModal} className="btn btn-primary btn-sm">
            <PlusCircle size={15} /> {tr('Thêm tài khoản mới', 'Add New Account')}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, flexWrap: 'wrap' }}>
            <select className="form-control" style={{ width: '160px' }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="All">{tr('Tất cả vai trò', 'All Roles')}</option>
              <option value="Student">Student</option>
              <option value="Instructor">Instructor</option>
              <option value="Admin">Admin</option>
            </select>
            <select className="form-control" style={{ width: '160px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">{tr('Tất cả trạng thái', 'All Statuses')}</option>
              <option value="Active">{tr('Hoạt động', 'Active')}</option>
              <option value="Inactive">{tr('Đã khóa', 'Inactive')}</option>
            </select>
            <div style={{ display: 'flex', maxWidth: '340px', width: '100%' }}>
              <input type="text" className="form-control" style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }} placeholder={tr('Tìm theo tên hoặc email...', 'Search by name or email...')} value={search} onChange={(e) => setSearch(e.target.value)} />
              <button type="button" style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderTopRightRadius: '6px', borderBottomRightRadius: '6px', padding: '0 14px', cursor: 'pointer' }}>
                <Search size={16} />
              </button>
            </div>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>{tr('ẢNH', 'AVATAR')}</th>
              <th style={{ textAlign: 'left' }}>{tr('HỌ VÀ TÊN', 'FULL NAME')}</th>
              <th>USERNAME</th>
              <th>EMAIL</th>
              <th>{tr('VAI TRÒ', 'ROLE')}</th>
              <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
              <th>{tr('THAO TÁC', 'ACTIONS')}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td><img src={u.avatarUrl} alt={u.fullName} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} /></td>
                <td style={{ textAlign: 'left', fontWeight: 600 }}>{u.fullName}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td><span className={`badge-pill ${u.role === 'Admin' ? 'badge-role-admin' : 'badge-role-student'}`}>{u.role}</span></td>
                <td><span className={`badge-pill ${u.status === 1 ? 'badge-active' : 'badge-inactive'}`}>{u.status === 1 ? tr('Hoạt động', 'Active') : tr('Đã khóa', 'Inactive')}</span></td>
                <td>
                  <div className="action-btn-group">
                    <button type="button" className="action-icon-btn edit" onClick={() => openEditModal(u)}><Edit3 size={14} /></button>
                    <button type="button" className="action-icon-btn toggle" onClick={() => handleToggleStatus(u)}><Ban size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {accountModal && (
        <div className="modal-backdrop">
          <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
                {accountModal.mode === 'add' ? 'Add New User Account' : `Update Account #${accountModal.user.id}`}
              </h3>
              <button type="button" onClick={() => setAccountModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveAccount}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" value={form.fullname} onChange={(e) => setForm({ ...form, fullname: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input type="text" className="form-control" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                {accountModal.mode === 'add' && (
                  <div className="form-group">
                    <label className="form-label">Password (BCrypt)</label>
                    <input type="password" className="form-control" value={form.password_plain} onChange={(e) => setForm({ ...form, password_plain: e.target.value })} required />
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Role Assignment (RBAC)</label>
                  <select className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    <option value="Student">Student</option>
                    <option value="Instructor">Instructor</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-light" onClick={() => setAccountModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

// 3. Admin Course List Management
