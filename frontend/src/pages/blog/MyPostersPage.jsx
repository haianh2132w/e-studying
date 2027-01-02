import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  FileEdit,
  Trash2,
  CheckCircle2,
  Save,
  ArrowLeft,
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import CustomSelect from '../../components/common/CustomSelect';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptPost } from '../../services/adapters';

export function MyPostersPage({ defaultTab = 'published' }) {
  const { settings, currentUser, notify, refreshPublicData, openAuthModal } = useApp();
  const { tr, localizePost } = useLanguage();
  const [tab, setTab] = useState(defaultTab === 'drafts' ? 'drafts' : 'published');
  const [editingPost, setEditingPost] = useState(null);
  const [showEditor, setShowEditor] = useState(defaultTab === 'create');
  const [publishedPosts, setPublishedPosts] = useState([]);
  const [draftPosts, setDraftPosts] = useState([]);

  const categories = settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);

  const [form, setForm] = useState({
    title: '',
    category_id: categories[0]?.setting_id || '',
    category_name: categories[0]?.setting_name || 'Backend',
    excerpt: '',
    content: '',
    thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
  });

  useEffect(() => {
    setShowEditor(defaultTab === 'create');
    if (defaultTab === 'published' || defaultTab === 'drafts') {
      setTab(defaultTab);
    }
  }, [defaultTab]);

  const loadMine = useCallback(async () => {
    if (!currentUser) return;
    try {
      const [pub, drf] = await Promise.all([
        api.student.myPosts({ page: 1, limit: 50 }),
        api.student.myDrafts({ page: 1, limit: 50 }),
      ]);
      setPublishedPosts((pub.items || []).map(adaptPost));
      setDraftPosts((drf.items || []).map(adaptPost));
    } catch (err) {
      notify(
        err.message || tr('Không thể tải danh sách bài viết.', 'Failed to load your posts.'),
        'error'
      );
    }
  }, [currentUser, notify, tr]);

  useEffect(() => {
    void loadMine();
  }, [loadMine]);

  if (!currentUser) {
    return (
      <PublicLayout>
        <div className="container-main" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <h2>{tr('Vui lòng đăng nhập để quản lý bài viết và bản nháp của bạn.', 'Please log in to manage your blog posts and drafts.')}</h2>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: '16px' }}
            onClick={() => openAuthModal('login')}
          >
            {tr('Đăng nhập', 'Go to Login')}
          </button>
        </div>
      </PublicLayout>
    );
  }

  const myPublished = publishedPosts.map(localizePost);
  const myDrafts = draftPosts.map(localizePost);

  const openCreate = () => {
    setEditingPost(null);
    setForm({
      title: '',
      category_id: categories[0]?.setting_id || '',
      category_name: categories[0]?.setting_name || 'Backend',
      excerpt: '',
      content: '',
      thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
    });
    setShowEditor(true);
  };

  const openEdit = async (post) => {
    try {
      const res = await api.student.getMyPost(post.id);
      const full = adaptPost(res);
      setEditingPost(full);
      setForm({
        title: full.title,
        category_id: full.category_id || '',
        category_name: full.category_name,
        excerpt: full.excerpt,
        content: full.content.replace(/<[^>]+>/g, ''),
        thumbnail_url: full.thumbnail_url,
      });
      setShowEditor(true);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSave = async (targetStatus) => {
    if (!form.title.trim() || !form.content.trim()) {
      notify(
        tr('Vui lòng nhập đầy đủ tiêu đề và nội dung bài viết.', 'Please enter both a title and content for your post.'),
        'error'
      );
      return;
    }

    try {
      const payload = {
        title: form.title.trim(),
        content: `<p>${form.content.trim()}</p>`,
        status: targetStatus === 1 ? 'PUBLISHED' : 'DRAFT',
        ...(form.category_id ? { categoryId: Number(form.category_id) } : {}),
      };
      if (editingPost) {
        await api.student.updatePost(editingPost.id, payload);
      } else {
        await api.student.createPost(payload);
      }
      await loadMine();
      await refreshPublicData();
      notify(
        targetStatus === 1
          ? tr('Đã đăng bài viết thành công!', 'Post published successfully!')
          : tr('Đã lưu bản nháp thành công!', 'Draft saved successfully!'),
        'success'
      );
      setShowEditor(false);
      setTab(targetStatus === 1 ? 'published' : 'drafts');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (postId) => {
    try {
      await api.student.deletePost(postId);
      await loadMine();
      await refreshPublicData();
      notify(tr('Đã xóa bài viết.', 'Post deleted.'), 'info');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const listToDisplay = tab === 'published' ? myPublished : myDrafts;

  return (
    <PublicLayout>
      <div className="container-main">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '24px',
          }}
        >
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 800 }}>
              {tr('Bài viết & Bản nháp của tôi', 'My Blog Posts & Drafts')}
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              {tr('Không gian tác giả của', 'Author workspace for')} <strong>{currentUser.fullName}</strong>
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/blog" className="btn btn-light">
              <ArrowLeft size={15} /> {tr('Blog cộng đồng', 'Public Blog')}
            </Link>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <PlusCircle size={16} /> {tr('Tạo bài viết mới', 'Create New Post')}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${tab === 'published' && !showEditor ? 'btn-primary' : 'btn-light'}`}
            onClick={() => {
              setShowEditor(false);
              setTab('published');
            }}
          >
            {tr('Bài viết đã đăng', 'Published Posts')} ({myPublished.length})
          </button>
          <button
            type="button"
            className={`btn ${tab === 'drafts' && !showEditor ? 'btn-primary' : 'btn-light'}`}
            onClick={() => {
              setShowEditor(false);
              setTab('drafts');
            }}
          >
            {tr('Bản nháp của tôi', 'My Drafts')} ({myDrafts.length})
          </button>
        </div>

        {showEditor ? (
          <div className="card" style={{ padding: '28px', maxWidth: '780px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '18px' }}>
              {editingPost
                ? tr(`Chỉnh sửa bài viết: ${editingPost.title}`, `Edit Post: ${editingPost.title}`)
                : tr('Tạo bài viết Blog mới', 'Create New Blog Post')}
            </h2>

            <div className="form-group">
              <label className="form-label" htmlFor="post-title">
                {tr('Tiêu đề bài viết', 'Post Title')}
              </label>
              <input
                id="post-title"
                type="text"
                className="form-control"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={tr('Ví dụ: Học NestJS và Prisma từ cơ bản', 'e.g., Learning NestJS & Prisma')}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="post-category">
                {tr('Danh mục', 'Category')}
              </label>
              <CustomSelect
                id="post-category"
                value={form.category_id}
                onChange={(val) => {
                  const chosen = categories.find((c) => String(c.setting_id) === String(val));
                  setForm({
                    ...form,
                    category_id: val,
                    category_name: chosen?.setting_name || form.category_name,
                  });
                }}
                placeholder={tr('Chọn danh mục...', 'Select category...')}
                options={categories.map((cat) => ({
                  value: cat.setting_id,
                  label: cat.setting_name,
                }))}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="post-content">
                {tr('Nội dung bài viết', 'Full Article Content')}
              </label>
              <textarea
                id="post-content"
                rows={7}
                className="form-control"
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder={tr('Nhập nội dung bài viết tại đây...', 'Write your article content here...')}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '18px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-light" onClick={() => setShowEditor(false)}>
                {tr('Hủy', 'Cancel')}
              </button>
              <button type="button" className="btn btn-outline-primary" onClick={() => handleSave(0)}>
                <Save size={15} /> {tr('Lưu bản nháp', 'Save as Draft')}
              </button>
              <button type="button" className="btn btn-primary" onClick={() => handleSave(1)}>
                <CheckCircle2 size={16} /> {tr('Đăng bài ngay', 'Publish Now')}
              </button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th style={{ textAlign: 'left' }}>{tr('TIÊU ĐỀ', 'TITLE')}</th>
                  <th>{tr('DANH MỤC', 'CATEGORY')}</th>
                  <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
                  <th>{tr('NGÀY TẠO', 'CREATED')}</th>
                  <th>{tr('THAO TÁC', 'ACTIONS')}</th>
                </tr>
              </thead>
              <tbody>
                {listToDisplay.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '32px', color: 'var(--text-muted)' }}>
                      {tr(
                        'Chưa có bài viết nào ở mục này. Bấm "Tạo bài viết mới" để bắt đầu viết!',
                        'No posts found in this view. Click "Create New Post" to write one!'
                      )}
                    </td>
                  </tr>
                ) : (
                  listToDisplay.map((p, i) => (
                    <tr key={p.id}>
                      <td>{i + 1}</td>
                      <td style={{ textAlign: 'left', fontWeight: 700 }}>{p.title}</td>
                      <td>
                        <span className="badge-pill" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                          {p.category_name}
                        </span>
                      </td>
                      <td>
                        <span className={`badge-pill ${p.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                          {p.status === 1 ? tr('Đã đăng', 'Published') : tr('Bản nháp', 'Draft')}
                        </span>
                      </td>
                      <td>{p.created_at}</td>
                      <td>
                        <div className="action-btn-group">
                          <button
                            type="button"
                            className="action-icon-btn edit"
                            onClick={() => openEdit(p)}
                            title={tr('Chỉnh sửa', 'Edit')}
                          >
                            <FileEdit size={14} />
                          </button>
                          <button
                            type="button"
                            className="action-icon-btn delete"
                            onClick={() => handleDelete(p.id)}
                            title={tr('Xóa', 'Delete')}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
