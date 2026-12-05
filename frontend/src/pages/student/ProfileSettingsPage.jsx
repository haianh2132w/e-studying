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

export function ProfileSettingsPage() {
  const { isLive, currentUser, setCurrentUser, updateProfile, expireSession, notify, addAuditLog } = useApp();
  const navigate = useNavigate();
  const [fullname, setFullname] = useState(currentUser?.fullname || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatar_url || '');
  const [savedBanner, setSavedBanner] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      setFullname(currentUser.fullname || '');
      setUsername(currentUser.username || '');
      setBio(currentUser.bio || '');
      setAvatarUrl(currentUser.avatar_url || '');
    }
  }, [currentUser]);

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await updateProfile({ fullname, username, bio, avatar_url: avatarUrl });
    if (res.success) setSavedBanner(true);
    if (res.flagged) {
      notify('Warning: XSS script tags were sanitized!', 'error');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify('Avatar image must not exceed 2MB!', 'error');
      return;
    }

    if (isLive) {
      try {
        const res = await api.users.uploadAvatar(file);
        setAvatarUrl(res.avatarUrl);
        setCurrentUser((prev) => (prev ? { ...prev, avatar_url: res.avatarUrl, avatarUrl: res.avatarUrl } : prev));
        notify('Avatar uploaded to Cloudinary!', 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(reader.result);
      addAuditLog('FILE_VALIDATED', 'INFO', `Avatar "${file.name}" validated and uploaded.`);
      notify('Avatar updated!', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = async () => {
    if (isLive) {
      try {
        await api.users.removeAvatar();
        const me = await api.users.getMe();
        setCurrentUser(adaptUser(me));
        notify('Avatar removed.', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const comp = validatePasswordComplexity(newPass);
    if (!comp.valid) {
      notify('New password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.', 'error');
      return;
    }
    if (isLive) {
      try {
        await api.users.changePassword(currentPass, newPass);
        setShowPassModal(false);
        setCurrentPass('');
        setNewPass('');
        await expireSession('Password changed successfully! Please sign in again with your new password.');
        navigate('/login');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    await updateProfile({ password_plain: newPass });
    setShowPassModal(false);
    setCurrentPass('');
    setNewPass('');
    await expireSession('Password changed successfully! Please sign in again with your new password.');
    navigate('/login');
  };

  return (
    <PublicLayout>
      <div className="container-main" style={{ maxWidth: '820px' }}>
        <div className="card" style={{ padding: '36px 40px' }}>
          <div style={{ borderBottom: '2px solid #0066ff', paddingBottom: '18px', marginBottom: '28px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <UserCog size={30} color="#0066ff" /> My Profile Settings
            </h1>
            <p style={{ fontSize: '14.5px', color: 'var(--text-muted)' }}>
              Manage your account information and preferences.
            </p>
          </div>

          <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: '210px 1fr', gap: '32px', alignItems: 'start' }}>
            <div style={{ border: '1px solid var(--border-color)', borderRadius: '10px', padding: '24px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '14px' }}>Avatar</div>
              <div
                style={{
                  width: '115px',
                  height: '115px',
                  borderRadius: '50%',
                  border: '2px solid #0066ff',
                  margin: '0 auto 18px',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span>Avatar</span>
                )}
              </div>

              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handleAvatarUpload} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => fileInputRef.current?.click()}>
                  <Image size={14} /> Select Picture
                </button>
                {isLive && currentUser?.avatarUrl && (
                  <button type="button" className="btn btn-light btn-sm" onClick={handleRemoveAvatar}>
                    <Trash2 size={14} /> Remove Avatar
                  </button>
                )}
              </div>
            </div>

            <div>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" value={fullname} onChange={(e) => setFullname(e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea rows={2} className="form-control" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Short bio about yourself..." />
              </div>

              <div className="form-group">
                <label className="form-label">Username</label>
                <input type="text" className="form-control" value={username} disabled={isLive} onChange={(e) => setUsername(e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={currentUser?.email || ''} disabled />
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>Email address cannot be changed.</div>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '18px' }}>
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" onClick={() => setShowPassModal(true)} className="btn btn-light">
                  <Key size={14} /> Change Password
                </button>
              </div>

              {savedBanner && (
                <div
                  style={{
                    marginTop: '18px',
                    background: '#d1e7dd',
                    border: '1px solid #badbcc',
                    color: '#0f5132',
                    padding: '13px 16px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '14.5px'
                  }}
                >
                  <span>Updated successfully!</span>
                  <button type="button" onClick={() => setSavedBanner(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#0f5132' }}>
                    <X size={18} />
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>

        {showPassModal && (
          <div className="modal-backdrop">
            <div className="modal-card" style={{ maxWidth: '420px' }}>
              <div className="modal-header">
                <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Change Password (BCrypt)</h3>
                <button type="button" onClick={() => setShowPassModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handlePasswordChange}>
                <div className="modal-body">
                  {isLive && (
                    <div className="form-group">
                      <label className="form-label">Current Password</label>
                      <input type="password" className="form-control" value={currentPass} onChange={(e) => setCurrentPass(e.target.value)} required />
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="Min 8 chars, Upper, Lower, Digit & Special"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light" onClick={() => setShowPassModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Update Password</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
