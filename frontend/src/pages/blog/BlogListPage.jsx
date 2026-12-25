import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  PlusCircle,
  Folder,
  List,
  FileEdit
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';

export function BlogListPage() {
  const { posters, currentUser } = useApp();
  const { tr } = useLanguage();
=======

export function BlogListPage() {
  const { posters, currentUser } = useApp();
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const navigate = useNavigate();

  const publishedPosters = posters.filter((p) => p.status === 1);
  const categories = Array.from(new Set(publishedPosters.map((p) => p.category_name)));

  const filtered = publishedPosters.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.excerpt || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'All' || p.category_name === categoryFilter;
    return matchSearch && matchCat;
  });

  const handleProtectedAction = (path) => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    navigate(path);
  };

  return (
    <PublicLayout>
      <div className="container-main">
        <div
          className="card"
          style={{
            padding: '14px 20px',
            marginBottom: '26px',
            display: 'flex',
            gap: '14px',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}
        >
          <input
            type="text"
            className="form-control"
            style={{ flex: 2, minWidth: '240px' }}
<<<<<<< HEAD
            placeholder={tr('Tìm kiếm bài viết theo từ khóa...', 'Search blog posts by keyword...')}
=======
            placeholder="Search blog posts by keyword..."
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-control"
            style={{ flex: 1, minWidth: '180px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
<<<<<<< HEAD
            <option value="All">{tr('Tất cả danh mục', 'All Categories')}</option>
=======
            <option value="All">All Categories</option>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '28px', alignItems: 'start' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '24px' }}>
            {filtered.map((post) => (
              <div
                key={post.id}
                className="card"
                onClick={() => navigate(`/poster-details/${post.id}`)}
                style={{ overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ position: 'relative', height: '215px' }}>
                  <img
                    src={post.thumbnail_url}
                    alt={post.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '14px',
                      left: '14px',
                      background: '#0066ff',
                      color: '#ffffff',
                      padding: '5px 14px',
                      borderRadius: '20px',
                      fontSize: '12.5px',
                      fontWeight: 700
                    }}
                  >
                    {post.category_name}
                  </span>
                </div>

                <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '10px' }}>{post.title}</h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '20px', flex: 1 }}>
                    {post.excerpt}
                  </p>

                  <div
                    style={{
                      paddingTop: '14px',
                      borderTop: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      color: 'var(--text-muted)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                      <img
                        src={post.author_avatar}
                        alt={post.author_name}
                        style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <span style={{ fontWeight: 500 }}>{post.author_name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Clock size={14} /> {post.created_at}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div
              style={{
                background: 'linear-gradient(135deg, #3b66f5 0%, #5b42f3 100%)',
                borderRadius: '14px',
                padding: '24px',
                color: '#ffffff',
                boxShadow: '0 8px 24px rgba(59, 102, 245, 0.25)'
              }}
            >
              <h3 style={{ fontSize: '19px', fontWeight: 800, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
<<<<<<< HEAD
                <FileEdit size={20} /> {tr('Muốn viết bài mới?', 'Want to add new post?')}
              </h3>
              <p style={{ fontSize: '14px', color: '#e0e7ff', marginBottom: '20px', lineHeight: 1.5 }}>
                {tr('Chia sẻ kiến thức và kinh nghiệm lập trình cùng cộng đồng!', 'Share your knowledge and experience with the community!')}
=======
                <FileEdit size={20} /> Want to add new post?
              </h3>
              <p style={{ fontSize: '14px', color: '#e0e7ff', marginBottom: '20px', lineHeight: 1.5 }}>
                Share your knowledge and experience with the community!
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </p>
              <button
                type="button"
                onClick={() => handleProtectedAction('/create-poster')}
                style={{
                  width: '100%',
                  background: '#ffffff',
                  color: '#2563eb',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '14.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px'
                }}
              >
<<<<<<< HEAD
                <PlusCircle size={17} /> {tr('Tạo bài viết mới', 'Create New Post')}
=======
                <PlusCircle size={17} /> Create New Post
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </button>
            </div>

            <div className="card" style={{ padding: '24px' }}>
<<<<<<< HEAD
              <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>📄 {tr('Bản nháp của tôi', 'My Drafts')}</h3>
              <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '18px' }}>{tr('Quản lý các bài viết đang soạn thảo', 'Manage your draft posters')}</p>
=======
              <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>📄 My Drafts</h3>
              <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '18px' }}>Manage your draft posters</p>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              <button
                type="button"
                onClick={() => handleProtectedAction('/my-drafts')}
                className="btn btn-outline-primary btn-block"
                style={{ padding: '11px' }}
              >
<<<<<<< HEAD
                <Folder size={16} /> {tr('Xem tất cả bản nháp', 'View All Drafts')}
=======
                <Folder size={16} /> View All Drafts
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </button>
            </div>

            <div className="card" style={{ padding: '24px' }}>
<<<<<<< HEAD
              <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>📰 {tr('Bài viết của tôi', 'My Posters')}</h3>
              <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '18px' }}>{tr('Quản lý các bài viết đã xuất bản', 'Manage your published posters')}</p>
=======
              <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>📰 My Posters</h3>
              <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '18px' }}>Manage your published posters</p>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              <button
                type="button"
                onClick={() => handleProtectedAction('/my-posters')}
                className="btn btn-outline-primary btn-block"
                style={{ padding: '11px' }}
              >
<<<<<<< HEAD
                <List size={16} /> {tr('Xem tất cả bài viết', 'View All Posters')}
=======
                <List size={16} /> View All Posters
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </button>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
