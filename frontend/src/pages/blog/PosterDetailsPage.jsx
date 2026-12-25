import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { List, ArrowLeft } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { sanitizeHtml } from '../../utils/security';
import { api } from '../../services/api';
import { adaptPost } from '../../services/adapters';

export function PosterDetailsPage() {
  const { id } = useParams();
  const { isLive, posters } = useApp();
<<<<<<< HEAD
  const { tr, localizePost } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [livePost, setLivePost] = useState(null);

  useEffect(() => {
    let active = true;
    if (isLive && id) {
      api.public
        .getPost(Number(id))
        .then((res) => {
          if (active) setLivePost(adaptPost(res));
        })
        .catch(() => setLivePost(null));
    }
    return () => {
      active = false;
    };
  }, [isLive, id]);

<<<<<<< HEAD
  const localizedLivePost = livePost ? localizePost(livePost) : null;
  const post = (isLive && localizedLivePost) || posters.find((p) => Number(p.id) === Number(id)) || posters[0];

  if (!post) {
    return (
      <PublicLayout>
        <div className="container-main" style={{ maxWidth: '940px' }}>
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {tr('Đang tải bài viết...', 'Loading article...')}
          </div>
        </div>
      </PublicLayout>
    );
  }

  const related =
    isLive && localizedLivePost?.related?.length
      ? localizedLivePost.related.map(localizePost)
=======
  const post = (isLive && livePost) || posters.find((p) => Number(p.id) === Number(id)) || posters[0];
  const related =
    isLive && livePost?.related?.length
      ? livePost.related
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      : posters.filter((p) => p.status === 1 && p.id !== post.id).slice(0, 3);

  return (
    <PublicLayout>
      <div className="container-main" style={{ maxWidth: '940px' }}>
        <Link
          to="/blog"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: '#0066ff',
            fontWeight: 600,
            marginBottom: '18px',
            fontSize: '14px'
          }}
        >
<<<<<<< HEAD
          <ArrowLeft size={16} /> {tr('Quay lại danh sách bài viết', 'Back to Blog List')}
=======
          <ArrowLeft size={16} /> Back to Blog List
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        </Link>

        <article className="card" style={{ overflow: 'hidden', marginBottom: '32px' }}>
          <img src={post.thumbnail_url} alt={post.title} style={{ width: '100%', height: '320px', objectFit: 'cover' }} />
          <div style={{ padding: '32px' }}>
            <span className="badge-pill" style={{ background: '#0066ff', color: '#fff', marginBottom: '12px' }}>
              {post.category_name}
            </span>
            <h1 style={{ fontSize: '30px', fontWeight: 800, marginBottom: '14px' }}>{post.title}</h1>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                paddingBottom: '20px',
                marginBottom: '22px',
                borderBottom: '1px solid var(--border-color)',
                fontSize: '13.5px',
                color: 'var(--text-muted)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img
                  src={post.author_avatar}
                  alt={post.author_name}
                  style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <strong>{post.author_name}</strong>
              </div>
              <span>•</span>
<<<<<<< HEAD
              <span>{tr('Xuất bản', 'Published')}: {post.created_at}</span>
=======
              <span>Published: {post.created_at}</span>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </div>

            <div style={{ fontSize: '15.5px', lineHeight: 1.75 }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }} />
          </div>
        </article>

        {related.length > 0 && (
          <>
<<<<<<< HEAD
            <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '16px' }}>{tr('Bài viết liên quan', 'Related Articles')}</h3>
=======
            <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '16px' }}>Related Articles</h3>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '18px' }}>
              {related.map((r) => (
                <Link key={r.id} to={`/poster-details/${r.id}`} className="card" style={{ padding: '16px' }}>
                  <span style={{ fontSize: '11.5px', color: '#0066ff', fontWeight: 700 }}>{r.category_name}</span>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, marginTop: '4px', marginBottom: '6px' }}>{r.title}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{r.excerpt}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  );
}
