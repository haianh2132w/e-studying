import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  TrendingUp,
  AlertTriangle,
  Layers,
  Users,
  MessageSquare,
  CheckCircle2,
  ClipboardList,
  ArrowRight,
  LayoutDashboard
} from 'lucide-react';
import InstructorShell from '../../components/layout/InstructorShell';
import { StarRating } from '../../components/common/RatingStars';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';

export function InstructorDashboardPage() {
  const { isLive, currentUser, notify } = useApp();
  const { tr, localizeText } = useLanguage();

  const [courses, setCourses] = useState([]);
  const [studentRows, setStudentRows] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState({ avg: 0, total: 0 });
  const [decksInfo, setDecksInfo] = useState({ decks: 0, cards: 0 });
  const [loading, setLoading] = useState(true);

  const [progressFilter, setProgressFilter] = useState('all'); // 'all' | 'low' | 'active' | 'done'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');

  const loadAnalytics = useCallback(async () => {
    if (!isLive) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [crsRes, deckRes] = await Promise.all([
        api.instructor.myCourses({ page: 1, limit: 50 }),
        api.flashcards.list().catch(() => ({ items: [] }))
      ]);
      const myCourses = crsRes.items || [];
      setCourses(myCourses);

      const myDecks = (deckRes.items || []).filter(
        (d) => !currentUser || Number(d.author?.id ?? d.authorId) === Number(currentUser.id)
      );
      setDecksInfo({
        decks: myDecks.length,
        cards: myDecks.reduce((sum, d) => sum + Number(d.cards?.length || d.cardsCount || 0), 0)
      });

      // Fetch real student learning progress & reviews across assigned courses
      const targetCourses = myCourses.slice(0, 12);
      const [studentResults, reviewResults] = await Promise.all([
        Promise.all(
          targetCourses.map((c) =>
            api.instructor
              .courseStudents(c.id, { page: 1, limit: 50 })
              .then((r) => ({ course: c, data: r }))
              .catch(() => ({ course: c, data: { items: [], totalLessons: 0 } }))
          )
        ),
        Promise.all(
          targetCourses.map((c) =>
            api.public
              .getCourseReviews(c.id, { page: 1, limit: 5 })
              .then((r) => ({ course: c, data: r }))
              .catch(() => ({ course: c, data: { items: [], summary: null } }))
          )
        )
      ]);

      const flattenedStudents = [];
      for (const { course, data } of studentResults) {
        for (const s of data.items || []) {
          flattenedStudents.push({
            key: `${course.id}-${s.id}`,
            studentId: s.id,
            fullName: s.fullName,
            email: s.email,
            courseId: course.id,
            courseTitle: course.title,
            categoryName: course.category?.name || 'General',
            source: s.source,
            completedLessons: Number(s.completedLessons || 0),
            totalLessons: Number(data.totalLessons || 0),
            percent: Number(s.percent || 0)
          });
        }
      }
      flattenedStudents.sort((a, b) => a.percent - b.percent);
      setStudentRows(flattenedStudents);

      let ratingWeightedSum = 0;
      let totalReviewCount = 0;
      const allReviews = [];
      for (const { course, data } of reviewResults) {
        const sum = data.summary;
        if (sum && sum.totalReviews > 0) {
          ratingWeightedSum += Number(sum.averageRating || 0) * Number(sum.totalReviews || 0);
          totalReviewCount += Number(sum.totalReviews || 0);
        }
        for (const rev of data.items || []) {
          allReviews.push({
            ...rev,
            courseId: course.id,
            courseTitle: course.title,
            categoryName: course.category?.name || 'General'
          });
        }
      }
      allReviews.sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
      setRecentReviews(allReviews);
      setReviewStats({
        avg: totalReviewCount > 0 ? Number((ratingWeightedSum / totalReviewCount).toFixed(1)) : 0,
        total: totalReviewCount
      });
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isLive, currentUser, notify]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  // Subject / Category options derived from instructor's courses
  const subjectCategories = useMemo(() => {
    const map = new Map();
    for (const c of courses) {
      const name = c.category?.name || 'General';
      map.set(name, (map.get(name) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [courses]);

  const coursesInCategory = useMemo(
    () => courses.filter((c) => categoryFilter === 'All' || (c.category?.name || 'General') === categoryFilter),
    [courses, categoryFilter]
  );

  const selectedCourseIds = useMemo(() => {
    if (courseFilter !== 'All') return new Set([String(courseFilter)]);
    return new Set(coursesInCategory.map((c) => String(c.id)));
  }, [coursesInCategory, courseFilter]);

  // Actionable course quality items filtered by selected subject/course
  const qualityTasks = useMemo(() => {
    const tasks = [];
    for (const c of courses) {
      if (!selectedCourseIds.has(String(c.id))) continue;
      for (const ch of c.chapters || []) {
        const missingVideo = Number(ch.lessonsCount || 0) === 0 || Number(ch.missingVideosCount || 0) > 0;
        const missingQuiz = Number(ch.quizzesCount || 0) === 0;
        if (missingVideo || missingQuiz) {
          tasks.push({
            key: `ch-${ch.id}`,
            courseId: c.id,
            chapterId: ch.id,
            courseTitle: localizeText(c.title),
            chapterTitle: `${tr('Chương', 'Ch.')} ${ch.position}: ${localizeText(ch.title)}`,
            missingVideo,
            missingVideosCount: Number(ch.lessonsCount || 0) === 0 ? 1 : Number(ch.missingVideosCount || 0),
            missingQuiz,
            lessonsCount: Number(ch.lessonsCount || 0),
            videosCount: Number(ch.videosCount || 0)
          });
        }
      }
    }
    return tasks;
  }, [courses, selectedCourseIds, localizeText, tr]);

  const scopedStudents = useMemo(
    () => studentRows.filter((r) => selectedCourseIds.has(String(r.courseId))),
    [studentRows, selectedCourseIds]
  );

  const scopedReviews = useMemo(
    () => recentReviews.filter((r) => selectedCourseIds.has(String(r.courseId))),
    [recentReviews, selectedCourseIds]
  );

  const scopedReviewStats = useMemo(() => {
    if (categoryFilter === 'All' && courseFilter === 'All') return reviewStats;
    if (scopedReviews.length === 0) return { avg: 0, total: 0 };
    const sum = scopedReviews.reduce((s, r) => s + Number(r.rating || 0), 0);
    return { avg: Number((sum / scopedReviews.length).toFixed(1)), total: scopedReviews.length };
  }, [categoryFilter, courseFilter, reviewStats, scopedReviews]);

  const progressMetrics = useMemo(() => {
    if (scopedStudents.length === 0) return { avg: 0, low: 0, active: 0, done: 0 };
    const avg = Math.round(scopedStudents.reduce((s, r) => s + r.percent, 0) / scopedStudents.length);
    const low = scopedStudents.filter((r) => r.percent < 30).length;
    const done = scopedStudents.filter((r) => r.percent >= 100).length;
    const active = scopedStudents.length - low - done;
    return { avg, low, active, done };
  }, [scopedStudents]);

  const visibleStudents = useMemo(() => {
    return scopedStudents.filter((r) => {
      if (progressFilter === 'low') return r.percent < 30;
      if (progressFilter === 'active') return r.percent >= 30 && r.percent < 100;
      if (progressFilter === 'done') return r.percent >= 100;
      return true;
    });
  }, [scopedStudents, progressFilter]);

  return (
    <InstructorShell>
      {/* Header */}
      <div style={{ marginBottom: '22px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 11px',
            borderRadius: '999px',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            fontSize: '12px',
            fontWeight: 700,
            marginBottom: '8px'
          }}
        >
          <LayoutDashboard size={13} /> {tr('BẢNG GIẢNG DẠY • CHẤT LƯỢNG & TIẾN ĐỘ HỌC VIÊN', 'TEACHING HUB • QUALITY & LEARNER PROGRESS')}
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
          {tr('Bảng giảng dạy', 'Teaching Insights')}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
          {tr(
            'Theo dõi tiến độ học tập của học viên, đánh giá gần đây và các học phần cần bổ sung nội dung (quản lý lớp đã có riêng tại mục Lớp của tôi).',
            'Track student learning progress, recent reviews, and course chapters needing video or quiz updates.'
          )}
        </p>
      </div>

      {/* Subject / Course Filter Bar — filters ALL insights on Teaching Hub */}
      {courses.length > 0 && (
        <div
          className="card"
          style={{
            padding: '14px 18px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div className="category-chip-bar" style={{ flex: 1 }}>
            <button
              type="button"
              className={`category-chip ${categoryFilter === 'All' && courseFilter === 'All' ? 'active' : ''}`}
              onClick={() => {
                setCategoryFilter('All');
                setCourseFilter('All');
              }}
            >
              {tr('Tất cả môn', 'All Subjects')} <span className="category-chip-count">{courses.length}</span>
            </button>
            {subjectCategories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`category-chip ${categoryFilter === cat.name ? 'active' : ''}`}
                onClick={() => {
                  setCategoryFilter(cat.name);
                  setCourseFilter('All');
                }}
              >
                {cat.name} <span className="category-chip-count">{cat.count}</span>
              </button>
            ))}
          </div>

          <select
            className="form-control"
            style={{ width: '250px' }}
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="All">{tr('Lọc theo từng môn học (Tất cả)', 'Filter by Course (All)')}</option>
            {coursesInCategory.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {localizeText(c.title)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 4 Quality & Learner Outcome KPIs (zero overlap with My Classes) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="card" style={{ padding: '18px 20px', borderTop: '3px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--primary)' }}>
              {tr('Tiến độ học trung bình', 'Avg. Student Progress')}
            </span>
            <TrendingUp size={17} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.15 }}>{progressMetrics.avg}%</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            {progressMetrics.done} {tr('hoàn thành 100%', 'completed')} • {progressMetrics.low} {tr('cần nhắc học', 'need nudge')}
          </div>
        </div>

        <div className="card" style={{ padding: '18px 20px', borderTop: '3px solid #16a34a' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--badge-green-text)' }}>
              {tr('Đánh giá từ học viên', 'Student Rating')}
            </span>
            <Star size={17} color="#f59e0b" fill="#f59e0b" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.15 }}>
            {scopedReviewStats.total > 0 ? `${scopedReviewStats.avg} / 5` : '—'}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            {scopedReviewStats.total} {tr('lượt nhận xét khóa học', 'course reviews')}
          </div>
        </div>

        <div className="card" style={{ padding: '18px 20px', borderTop: '3px solid #d97706' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--badge-amber-text)' }}>
              {tr('Chương cần hoàn thiện', 'Chapters to Polish')}
            </span>
            <AlertTriangle size={17} color="var(--badge-amber-text)" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.15 }}>{qualityTasks.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            {qualityTasks.length > 0
              ? tr('Chương còn thiếu video hoặc Quiz', 'Chapters missing video or quiz')
              : tr('Tất cả chương đã đầy đủ', 'All chapters complete')}
          </div>
        </div>

        <Link
          to="/flashcards"
          className="card"
          style={{ padding: '18px 20px', borderTop: '3px solid var(--class-accent)', color: 'var(--text-main)', display: 'block' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--class-accent)' }}>
              {tr('Học liệu Flashcard', 'Flashcard Decks')}
            </span>
            <Layers size={17} color="var(--class-accent)" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.15 }}>{decksInfo.decks}</div>
          <div style={{ fontSize: '12px', color: 'var(--class-accent)', marginTop: '6px', fontWeight: 600 }}>
            {decksInfo.cards} {tr('thẻ ôn tập • Quản lý →', 'cards • Manage →')}
          </div>
        </Link>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          {tr('Đang tổng hợp tiến độ học viên & đánh giá...', 'Loading learner progress & reviews...')}
        </div>
      ) : (
        <>
          {/* 1. Student Learning Progress Table */}
          <div className="card" style={{ overflow: 'hidden', marginBottom: '24px', borderLeft: '4px solid var(--primary)' }}>
            <div
              style={{
                background: 'var(--fc-answer-bg)',
                borderBottom: '1px solid var(--fc-answer-border)',
                padding: '15px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div>
                <h2 style={{ fontSize: '16.5px', fontWeight: 800, margin: '0 0 3px', color: 'var(--fc-answer-accent)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Users size={17} /> {tr('Theo dõi Tiến độ Học tập của Học viên', 'Student Learning Progress')} ({scopedStudents.length})
                </h2>
                <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: 0 }}>
                  {tr('Nắm bắt học viên nào đang tiến bộ tốt và học viên nào tiến độ chậm (< 30%) cần hỗ trợ.', 'Spot learners progressing well and those under 30% who may need guidance.')}
                </p>
              </div>
            </div>

            <div
              style={{
                padding: '10px 20px',
                borderBottom: '1px solid var(--border-color)',
                background: 'var(--bg-subtle)',
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap'
              }}
            >
              <button type="button" className={`btn btn-sm ${progressFilter === 'all' ? 'btn-primary' : 'btn-light'}`} onClick={() => setProgressFilter('all')}>
                {tr('Tất cả', 'All')} ({scopedStudents.length})
              </button>
              <button type="button" className={`btn btn-sm ${progressFilter === 'low' ? 'btn-primary' : 'btn-light'}`} onClick={() => setProgressFilter('low')}>
                ⚠ {tr('Tiến độ thấp (< 30%)', 'Low Progress (<30%)')} ({progressMetrics.low})
              </button>
              <button type="button" className={`btn btn-sm ${progressFilter === 'active' ? 'btn-primary' : 'btn-light'}`} onClick={() => setProgressFilter('active')}>
                {tr('Đang học (30–99%)', 'In Progress')} ({progressMetrics.active})
              </button>
              <button type="button" className={`btn btn-sm ${progressFilter === 'done' ? 'btn-primary' : 'btn-light'}`} onClick={() => setProgressFilter('done')}>
                ✓ {tr('Hoàn thành (100%)', 'Completed')} ({progressMetrics.done})
              </button>
            </div>

            <div style={{ overflowX: 'auto', maxHeight: '340px', overflowY: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>{tr('HỌC VIÊN', 'STUDENT')}</th>
                    <th style={{ textAlign: 'left' }}>{tr('KHÓA HỌC ĐANG THEO', 'COURSE')}</th>
                    <th>{tr('HÌNH THỨC', 'SOURCE')}</th>
                    <th>{tr('TIẾN ĐỘ HOÀN THÀNH', 'PROGRESS')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        {tr('Chưa có dữ liệu học viên phù hợp với bộ lọc.', 'No learner progress records match this filter.')}
                      </td>
                    </tr>
                  ) : (
                    visibleStudents.map((row) => (
                      <tr key={row.key}>
                        <td style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: 700, fontSize: '14px' }}>{row.fullName}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{row.email}</div>
                        </td>
                        <td style={{ textAlign: 'left', fontWeight: 600 }}>
                          <Link to={`/instructor/course/${row.courseId}`} style={{ color: 'var(--text-main)' }}>
                            {localizeText(row.courseTitle)}
                          </Link>
                        </td>
                        <td>
                          <span
                            className="badge-pill"
                            style={{
                              fontSize: '11px',
                              background: row.source === 'CLASS' ? 'var(--class-soft)' : 'var(--primary-light)',
                              color: row.source === 'CLASS' ? 'var(--class-accent)' : 'var(--primary)'
                            }}
                          >
                            {row.source === 'CLASS' ? tr('Qua lớp lộ trình', 'Via Class') : tr('Đăng ký khóa', 'Direct')}
                          </span>
                        </td>
                        <td style={{ minWidth: '175px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                            <span style={{ fontWeight: 700, color: row.percent >= 100 ? 'var(--badge-green-text)' : row.percent < 30 ? 'var(--badge-amber-text)' : 'var(--primary)' }}>
                              {row.percent}%
                            </span>
                            <span style={{ color: 'var(--text-muted)' }}>
                              {row.completedLessons}/{row.totalLessons} {tr('bài', 'lessons')}
                            </span>
                          </div>
                          <div style={{ height: '6px', borderRadius: '999px', background: 'var(--border-color)', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${row.percent}%`,
                                height: '100%',
                                background: row.percent >= 100 ? '#16a34a' : row.percent < 30 ? '#f59e0b' : 'var(--primary)'
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Bottom 2-Column Insights: Recent Student Reviews + Course Quality Checklist */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '22px' }}>
            {/* Recent Reviews */}
            <div className="card" style={{ overflow: 'hidden', borderLeft: '4px solid #16a34a' }}>
              <div
                style={{
                  background: 'var(--bg-subtle)',
                  borderBottom: '1px solid var(--border-color)',
                  padding: '14px 18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <h2 style={{ fontSize: '15.5px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={16} color="var(--badge-green-text)" /> {tr('Đánh giá gần đây từ học viên', 'Recent Student Reviews')}
                </h2>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {scopedReviewStats.total} {tr('lượt', 'total')}
                </span>
              </div>

              <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {scopedReviews.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', textAlign: 'center', padding: '20px 0', margin: 0 }}>
                    {tr('Chưa có nhận xét nào từ học viên cho môn học này.', 'No student reviews received for this subject yet.')}
                  </p>
                ) : (
                  scopedReviews.slice(0, 6).map((rev) => (
                    <div
                      key={`${rev.courseId}-${rev.id}`}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <strong style={{ fontSize: '13.5px' }}>{rev.user?.fullName || tr('Học viên', 'Student')}</strong>
                        <StarRating value={rev.rating} size={13} />
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600, marginBottom: '6px' }}>
                        {localizeText(rev.courseTitle)}
                        {rev.updatedAt && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> • {String(rev.updatedAt).slice(0, 10)}</span>}
                      </div>
                      {rev.comment && (
                        <p style={{ fontSize: '13px', color: 'var(--text-main)', margin: 0, lineHeight: 1.5 }}>
                          “{rev.comment}”
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Course Chapter Quality Checklist (Missing Video or Missing Quiz) */}
            <div className="card" style={{ overflow: 'hidden', borderLeft: '4px solid #d97706' }}>
              <div
                style={{
                  background: 'var(--bg-subtle)',
                  borderBottom: '1px solid var(--border-color)',
                  padding: '14px 18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <h2 style={{ fontSize: '15.5px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ClipboardList size={16} color="var(--badge-amber-text)" /> {tr('Học phần khóa học cần bổ sung', 'Course Chapters to Complete')}
                </h2>
                <Link to="/instructor/courses" style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--primary)' }}>
                  {tr('Tất cả khóa →', 'All courses →')}
                </Link>
              </div>

              <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '360px', overflowY: 'auto' }}>
                {qualityTasks.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--badge-green-text)', fontWeight: 700, fontSize: '14px' }}>
                    <CheckCircle2 size={28} style={{ marginBottom: '6px' }} />
                    <div>{tr('Tất cả các chương khóa học đều đã đủ Video và Quiz!', 'All course chapters have videos and quizzes!')}</div>
                  </div>
                ) : (
                  qualityTasks.slice(0, 8).map((t) => (
                    <div
                      key={t.key}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{t.courseTitle}</div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '5px' }}>{t.chapterTitle}</div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {t.missingVideo && (
                            <span className="badge-pill" style={{ background: 'var(--badge-red-bg)', color: 'var(--badge-red-text)', fontSize: '11px' }}>
                              ⚠ {t.lessonsCount === 0 ? tr('Chưa có bài & video', 'No lessons') : `${tr('Thiếu', 'Missing')} ${t.missingVideosCount} video`}
                            </span>
                          )}
                          {t.missingQuiz && (
                            <span className="badge-pill" style={{ background: 'var(--badge-amber-bg)', color: 'var(--badge-amber-text)', fontSize: '11px' }}>
                              📝 {tr('Chưa có bài Quiz', 'No Quiz')}
                            </span>
                          )}
                        </div>
                      </div>
                      <Link
                        to={t.missingVideo ? `/instructor/course/${t.courseId}` : `/instructor/chapter/${t.chapterId}`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        {tr('Bổ sung', 'Fix')} <ArrowRight size={13} />
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </InstructorShell>
  );
}
