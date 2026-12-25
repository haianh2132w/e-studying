import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Trash2, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { StarRating } from './RatingStars';

const RATING_LABELS_VI = {
  1: 'Kém',
  2: 'Trung bình',
  3: 'Khá',
  4: 'Tốt',
  5: 'Xuất sắc',
};

const RATING_LABELS_EN = {
=======
import { api } from '../../services/api';
import { StarRating } from './RatingStars';

const RATING_LABELS = {
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';

export default function CourseReviewsSection({ courseId, onSummaryChange }) {
  const { isLive, currentUser, notify } = useApp();
<<<<<<< HEAD
  const { tr, isVi } = useLanguage();
  const RATING_LABELS = isVi ? RATING_LABELS_VI : RATING_LABELS_EN;
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalReviews: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const [myReview, setMyReview] = useState(null);
  const [canReview, setCanReview] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!isLive || !courseId) return;
    setLoading(true);
    try {
      const res = await api.public.getCourseReviews(Number(courseId), { page, limit: 5 });
      setReviews(res.items || []);
      const nextSummary = res.summary || {
        averageRating: 0,
        totalReviews: 0,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      };
      setSummary(nextSummary);
      setTotalPages(res.totalPages || 1);
      setCanReview(Boolean(res.canReview));
      setMyReview(res.myReview || null);
      if (res.myReview) {
        setRating(res.myReview.rating);
        setComment(res.myReview.comment || '');
      } else {
        setRating(5);
        setComment('');
      }
      onSummaryChange?.(nextSummary);
    } catch {
      // Ignore load errors
    } finally {
      setLoading(false);
    }
  }, [isLive, courseId, page, onSummaryChange]);

  useEffect(() => {
    setPage(1);
  }, [courseId]);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews, currentUser?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLive) {
      notify('Backend is offline. Please connect to submit a review.', 'error');
      return;
    }
    if (rating < 1 || rating > 5) {
      notify('Please select a star rating from 1 to 5.', 'error');
      return;
    }
    const trimmedComment = comment.trim();
    if (!trimmedComment) {
      notify('Please write a comment for your review.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.student.upsertCourseReview(Number(courseId), {
        rating,
        comment: trimmedComment,
      });
      notify(myReview ? 'Your review has been updated!' : 'Thank you for your review!', 'success');
      if (res?.summary) {
        setSummary(res.summary);
        onSummaryChange?.(res.summary);
      }
      await fetchReviews();
    } catch (err) {
      notify(err?.message || 'Unable to submit review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!isLive || !myReview) return;
    setSubmitting(true);
    try {
      const res = await api.student.deleteMyCourseReview(Number(courseId));
      setMyReview(null);
      setRating(5);
      setComment('');
      notify('Your review has been deleted.', 'success');
      if (res?.summary) {
        setSummary(res.summary);
        onSummaryChange?.(res.summary);
      }
      await fetchReviews();
    } catch (err) {
      notify(err?.message || 'Unable to delete review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ marginTop: '36px' }}>
      <h2
        style={{
          fontSize: '24px',
          fontWeight: 800,
          color: '#0066ff',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
<<<<<<< HEAD
        <MessageSquare size={22} /> {tr('Đánh giá của học viên', 'Student Reviews')} ({summary.totalReviews})
=======
        <MessageSquare size={22} /> Student Reviews ({summary.totalReviews})
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      </h2>

      {/* Summary Card */}
      <div
        className="card"
        style={{
          padding: '24px',
          marginBottom: '22px',
          display: 'grid',
          gridTemplateColumns: '180px 1fr',
          gap: '24px',
          alignItems: 'center',
        }}
      >
        <div style={{ textAlign: 'center', borderRight: '1px solid var(--border-color)', paddingRight: '18px' }}>
          <div style={{ fontSize: '42px', fontWeight: 800, color: '#f59e0b', lineHeight: 1.1 }}>
            {summary.totalReviews > 0 ? Number(summary.averageRating).toFixed(1) : '0.0'}
          </div>
          <div style={{ margin: '8px 0 6px' }}>
            <StarRating value={summary.averageRating} size={18} />
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
<<<<<<< HEAD
            {summary.totalReviews} {tr('đánh giá', summary.totalReviews === 1 ? 'review' : 'reviews')}
=======
            {summary.totalReviews} {summary.totalReviews === 1 ? 'review' : 'reviews'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.distribution?.[star] || 0;
            const pct = summary.totalReviews > 0 ? Math.round((count / summary.totalReviews) * 100) : 0;
            return (
              <div
                key={star}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '48px 1fr 44px',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '13px',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                  {star} <Star size={13} color="#f59e0b" fill="#f59e0b" />
                </span>
                <div
                  style={{
                    height: '8px',
                    borderRadius: '999px',
                    background: 'var(--border-color)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: '#f59e0b',
                      borderRadius: '999px',
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>
                <span style={{ color: 'var(--text-muted)', textAlign: 'right' }}>{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write / Edit Review Form */}
      <div className="card" style={{ padding: '22px 24px', marginBottom: '22px' }}>
        {!currentUser ? (
          <div style={{ fontSize: '14.5px', color: 'var(--text-muted)' }}>
            <Link to="/login" style={{ color: '#0066ff', fontWeight: 600 }}>
<<<<<<< HEAD
              {tr('Đăng nhập', 'Sign in')}
            </Link>{' '}
            {tr('để viết đánh giá cho khóa học này.', 'to write a review for this course.')}
=======
              Sign in
            </Link>{' '}
            to write a review for this course.
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
        ) : !canReview ? (
          <div style={{ fontSize: '14.5px', color: 'var(--text-muted)' }}>
            {currentUser.role !== 'Student'
<<<<<<< HEAD
              ? tr('Chỉ học viên đã đăng ký mới có thể gửi đánh giá.', 'Only enrolled students can submit course reviews.')
              : tr('Hãy đăng ký khóa học này để chia sẻ đánh giá của bạn.', 'Enroll in this course to share your rating and comment.')}
=======
              ? 'Only enrolled students can submit course reviews.'
              : 'Enroll in this course to share your rating and comment.'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>
<<<<<<< HEAD
                {myReview ? tr('Đánh giá của bạn', 'Your Review') : tr('Viết đánh giá', 'Write a Review')}
=======
                {myReview ? 'Your Review' : 'Write a Review'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </h3>
              {myReview && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={submitting}
                  className="btn btn-sm"
                  style={{
                    background: 'rgba(220, 38, 38, 0.1)',
                    color: '#dc2626',
                    border: '1px solid rgba(220, 38, 38, 0.25)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
<<<<<<< HEAD
                  <Trash2 size={14} /> {tr('Xóa', 'Delete')}
=======
                  <Trash2 size={14} /> Delete
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <StarRating value={rating} size={24} interactive onChange={setRating} />
              <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#d97706' }}>
                {RATING_LABELS[rating]}
              </span>
            </div>

            <textarea
              className="form-control"
              rows={3}
              required
              maxLength={2000}
<<<<<<< HEAD
              placeholder={tr('Chia sẻ cảm nhận của bạn về khóa học này...', 'Write your comment about this course...')}
=======
              placeholder="Write your comment about this course..."
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={{ marginBottom: '12px', resize: 'vertical' }}
            />

            <button type="submit" className="btn btn-primary" disabled={submitting}>
<<<<<<< HEAD
              {submitting ? tr('Đang lưu...', 'Saving...') : myReview ? tr('Cập nhật đánh giá', 'Update Review') : tr('Gửi đánh giá', 'Submit Review')}
=======
              {submitting ? 'Saving...' : myReview ? 'Update Review' : 'Submit Review'}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </button>
          </form>
        )}
      </div>

      {/* Review List */}
      {loading && reviews.length === 0 ? (
        <div className="card" style={{ padding: '24px', color: 'var(--text-muted)' }}>
<<<<<<< HEAD
          {tr('Đang tải đánh giá...', 'Loading reviews...')}
        </div>
      ) : reviews.length === 0 ? (
        <div className="card" style={{ padding: '24px', color: 'var(--text-muted)', textAlign: 'center' }}>
          {tr('Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá khóa học này!', 'No reviews yet. Be the first to review this course!')}
=======
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="card" style={{ padding: '24px', color: 'var(--text-muted)', textAlign: 'center' }}>
          No reviews yet. Be the first to review this course!
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {reviews.map((rev) => (
            <div key={rev.id} className="card" style={{ padding: '18px 22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={rev.user?.avatarUrl || DEFAULT_AVATAR}
                    alt={rev.user?.fullName || 'Student'}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14.5px' }}>
                      {rev.user?.fullName || 'Student'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                      <StarRating value={rev.rating} size={14} />
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {rev.updatedAt ? String(rev.updatedAt).slice(0, 10) : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              {rev.comment && (
                <p style={{ marginTop: '12px', marginBottom: 0, fontSize: '14.5px', lineHeight: 1.55, whiteSpace: 'pre-line' }}>
                  {rev.comment}
                </p>
              )}
            </div>
          ))}

          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
              <button
                type="button"
                className="btn btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span style={{ fontSize: '13.5px', alignSelf: 'center', color: 'var(--text-muted)' }}>
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
