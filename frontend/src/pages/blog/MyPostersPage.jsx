import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  PlusCircle,
  Folder,
  List,
  FileEdit,
  Trash2,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, sanitizeInput } from '../../context/AppContext';
import { api } from '../../services/api';
import { adaptPost } from '../../services/adapters';

export function MyPostersPage({ defaultTab = 'published' }) {
  const { isLive, posters, setPosters, settings, currentUser, notify, csrfToken, refreshPublicData } = useApp();
  const [tab, setTab] = useState(defaultTab);
  const [editingPost, setEditingPost] = useState(null);
  const [showEditor, setShowEditor] = useState(defaultTab === 'create');
  const [livePublished, setLivePublished] = useState([]);
  const [liveDrafts, setLiveDrafts] = useState([]);

  const categories = settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);

  const [form, setForm] = useState({
    title: '',
    category_id: categories[0]?.setting_id || '',
    category_name: categories[0]?.setting_name || 'Backend',
    excerpt: '',
    content: '',
    thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80'
  });

  const loadLiveMine = useCallback(async () => {
    if (!isLive || !currentUser) return;
    try {
      const [pub, drf] = await Promise.all([
        api.student.myPosts({ page: 1, limit: 50 }),
        api.student.myDrafts({ page: 1, limit: 50 })
      ]);
      setLivePublished((pub.items || []).map(adaptPost));
      setLiveDrafts((drf.items || []).map(adaptPost));
    } catch {
      // ignore
    }
  }, [isLive, currentUser]);

  useEffect(() => {
    void loadLiveMine();
  }, [loadLiveMine]);

  if (!currentUser) {
    return (
      <PublicLayout>
        <div className="container-main" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <h2>Please log in to manage your blog posts and drafts.</h2>
          <Link to="/login" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Go to Login
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const myPublished = isLive ? livePublished : posters.filter((p) => p.user_id === currentUser.user_id && p.status === 1);
  const myDrafts = isLive ? liveDrafts : posters.filter((p) => p.user_id === currentUser.user_id && p.status === 0);

  const openCreate = () => {
    setEditingPost(null);
    setForm({
      title: '',
      category_id: categories[0]?.setting_id || '',
      category_name: categories[0]?.setting_name || 'Backend',
      excerpt: '',
      content: '',
      thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80'
    });
    setShowEditor(true);
  };

  const openEdit = async (post) => {
    let full = post;
    if (isLive) {
      try {
        const res = await api.student.getMyPost(post.post_id);
        full = adaptPost(res);
      } catch (err) {
        notify(err.message, 'error');
        return;
      }
    }
    setEditingPost(full);
    setForm({
      title: full.title,
      category_id: full.category_id || '',
      category_name: full.category_name,
      excerpt: full.excerpt,
      content: full.content.replace(/<[^>]+>/g, ''),
      thumbnail_url: full.thumbnail_url
    });
    setShowEditor(true);
  };

  const handleSave = async (targetStatus) => {
    if (!form.title.trim() || !form.content.trim()) {
      notify('Please enter both a title and content for your post.', 'error');
      return;
    }

    if (isLive) {
      try {
        const payload = {
          title: form.title.trim(),
          content: `<p>${form.content.trim()}</p>`,
          status: targetStatus === 1 ? 'PUBLISHED' : 'DRAFT',
          ...(form.category_id ? { categoryId: Number(form.category_id) } : {})
        };
        if (editingPost) {
          await api.student.updatePost(editingPost.post_id, payload);
        } else {
          await api.student.createPost(payload);
        }
        await loadLiveMine();
        await refreshPublicData();
        notify(targetStatus === 1 ? 'Post published successfully!' : 'Draft saved successfully!', 'success');
        setShowEditor(false);
        setTab(targetStatus === 1 ? 'published' : 'drafts');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }

    const cleanTitle = sanitizeInput(form.title).clean;
    const cleanExcerpt = sanitizeInput(form.excerpt).clean;
    const cleanContent = `<p>${sanitizeInput(form.content).clean}</p>`;

    if (editingPost) {
      setPosters((prev) =>
        prev.map((p) =>
          p.post_id === editingPost.post_id
            ? { ...p, title: cleanTitle, category_name: form.category_name, excerpt: cleanExcerpt, content: cleanContent, status: targetStatus }
            : p
        )
      );
      notify(targetStatus === 1 ? 'Post updated and published!' : 'Saved to My Drafts!', 'success');
    } else {
      const newPost = {
        post_id: Math.max(0, ...posters.map((p) => p.post_id)) + 1,
        user_id: currentUser.user_id,
        author_name: currentUser.fullname,
        author_avatar: currentUser.avatar_url,
        title: cleanTitle,
        slug: cleanTitle.toLowerCase().replace(/\s+/g, '-'),
        excerpt: cleanExcerpt || cleanTitle,
        content: cleanContent,
        thumbnail_url: form.thumbnail_url,
        status: targetStatus,
        category_id: 10,
        category_name: form.category_name,
        view_count: 1,
        created_at: 'Just now'
      };
      setPosters((prev) => [newPost, ...prev]);
      notify(targetStatus === 1 ? 'New blog post published!' : 'Draft saved successfully!', 'success');
    }
    setShowEditor(false);
    setTab(targetStatus === 1 ? 'published' : 'drafts');
  };

  const handleDelete = async (postId) => {
    if (isLive) {
      try {
        await api.student.deletePost(postId);
        await loadLiveMine();
        await refreshPublicData();
        notify('Post deleted.', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setPosters((prev) => prev.filter((p) => p.post_id !== postId));
    notify('Poster deleted.', 'info');
  };

  const listToDisplay = tab === 'published' ? myPublished : myDrafts;

  return (
    <PublicLayout>
      <div className="container-main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 800 }}>My Blog Posters &amp; Drafts</h1>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Author workspace for <strong>{currentUser.fullname}</strong>
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/blog" className="btn btn-light">← Public Blog</Link>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <PlusCircle size={16} /> Create New Poster
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '22px' }}>
          <button
            type="button"
            className={`btn ${tab === 'published' && !showEditor ? 'btn-primary' : 'btn-light'}`}
            onClick={() => { setShowEditor(false); setTab('published'); }}
          >
            Published Posters ({myPublished.length})
          </button>
          <button
            type="button"
            className={`btn ${tab === 'drafts' && !showEditor ? 'btn-primary' : 'btn-light'}`}
            onClick={() => { setShowEditor(false); setTab('drafts'); }}
          >
            My Drafts ({myDrafts.length})
          </button>
        </div>

        {showEditor ? (
          <div className="card" style={{ padding: '28px', maxWidth: '780px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '18px' }}>
              {editingPost ? `Edit Poster: ${editingPost.title}` : 'Create New Blog Poster'}
            </h2>
            <input type="hidden" name="csrfToken" value={csrfToken} />

            <div className="form-group">
              <label className="form-label">Poster Title</label>
              <input
                type="text"
                className="form-control"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Learning NestJS & Prisma"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={form.category_id}
                onChange={(e) => {
                  const chosen = categories.find((c) => String(c.setting_id) === e.target.value);
                  setForm({
                    ...form,
                    category_id: e.target.value,
                    category_name: chosen?.setting_name || form.category_name
                  });
                }}
              >
                {categories.map((cat) => (
                  <option key={cat.setting_id} value={cat.setting_id}>
                    {cat.setting_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Full Article Content (HTML Sanitized on Server)</label>
              <textarea
                rows={7}
                className="form-control"
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Write your article content here..."
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '18px' }}>
              <button type="button" className="btn btn-light" onClick={() => setShowEditor(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-outline-primary" onClick={() => handleSave(0)}>
                📁 Save as Draft
              </button>
              <button type="button" className="btn btn-primary" onClick={() => handleSave(1)}>
                <CheckCircle2 size={16} /> Publish Now
              </button>
            </div>
          </div>
        ) : (
          <div className="card" style={{ overflow: 'hidden' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th style={{ textAlign: 'left' }}>TITLE</th>
                  <th>CATEGORY</th>
                  <th>STATUS</th>
                  <th>CREATED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {listToDisplay.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '32px', color: 'var(--text-muted)' }}>
                      No posters found in this view. Click &quot;Create New Poster&quot; to write one!
                    </td>
                  </tr>
                ) : (
                  listToDisplay.map((p, i) => (
                    <tr key={p.post_id}>
                      <td>{i + 1}</td>
                      <td style={{ textAlign: 'left', fontWeight: 700 }}>{p.title}</td>
                      <td>
                        <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>
                          {p.category_name}
                        </span>
                      </td>
                      <td>
                        <span className={`badge-pill ${p.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                          {p.status === 1 ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td>{p.created_at}</td>
                      <td>
                        <div className="action-btn-group">
                          <button type="button" className="action-icon-btn edit" onClick={() => openEdit(p)} title="Edit">
                            <FileEdit size={14} />
                          </button>
                          <button type="button" className="action-icon-btn delete" onClick={() => handleDelete(p.post_id)} title="Delete">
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
