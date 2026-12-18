import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Video, CheckCircle2, AlertTriangle, FolderOpen, Layers, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function VideoCoverageMonitor({ courses = [], classes = [], showInstructor = false }) {
  const { tr, localizeText } = useLanguage();
  const [filter, setFilter] = useState('missing'); // 'all' | 'missing' | 'added'
  const [scope, setScope] = useState('all'); // 'all' | 'chapters' | 'classes'
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Flatten course chapters ("học phần") + class roadmap lessons into monitorable rows
  const items = useMemo(() => {
    const rows = [];

    for (const c of courses) {
      const chList = c.chapters || [];
      if (chList.length === 0) {
        rows.push({
          key: `course-empty-${c.id}`,
          kind: 'chapter',
          categoryName: c.category?.name || 'General',
          parentTitle: localizeText(c.title),
          unitTitle: tr('Chưa tạo học phần (chương)', 'No chapters created yet'),
          instructorName: c.instructor?.fullName || '',
          totalCount: 0,
          videoCount: 0,
          missingCount: 1,
          hasVideo: false,
          isComplete: false,
          to: `/instructor/course/${c.id}`
        });
      } else {
        for (const ch of chList) {
          const total = Number(ch.lessonsCount || 0);
          const videos = Number(ch.videosCount || 0);
          const missing = Math.max(0, total - videos);
          rows.push({
            key: `ch-${ch.id}`,
            kind: 'chapter',
            categoryName: c.category?.name || 'General',
            parentTitle: localizeText(c.title),
            unitTitle: `${tr('Chương', 'Ch.')} ${ch.position}: ${localizeText(ch.title)}`,
            instructorName: c.instructor?.fullName || '',
            totalCount: total,
            videoCount: videos,
            missingCount: total === 0 ? 1 : missing,
            hasVideo: videos > 0,
            isComplete: total > 0 && missing === 0,
            to: `/instructor/course/${c.id}`
          });
        }
      }
    }

    for (const cls of classes) {
      const sessList = cls.syllabus || [];
      const total = Number(cls.sessionsCount ?? sessList.length);
      const videos = Number(cls.recordedSessionsCount ?? sessList.filter((s) => Boolean(s.recordUrl)).length);
      const missing = Math.max(0, total - videos);
      rows.push({
        key: `cls-${cls.id}`,
        kind: 'class',
        categoryName: cls.category?.name || 'General',
        parentTitle: localizeText(cls.title),
        unitTitle: tr('Lộ trình bài học lớp', 'Class Lesson Roadmap'),
        instructorName: cls.instructor?.fullName || '',
        totalCount: total,
        videoCount: videos,
        missingCount: total === 0 ? 1 : missing,
        hasVideo: videos > 0,
        isComplete: total > 0 && missing === 0,
        to: `/instructor/class/${cls.id}`
      });
    }

    return rows;
  }, [courses, classes, localizeText, tr]);

  const categoryNames = useMemo(
    () => Array.from(new Set(items.map((r) => r.categoryName).filter(Boolean))),
    [items]
  );

  const stats = useMemo(() => {
    const scoped = items.filter(
      (r) =>
        (scope === 'all' || (scope === 'chapters' ? r.kind === 'chapter' : r.kind === 'class')) &&
        (categoryFilter === 'All' || r.categoryName === categoryFilter)
    );
    const added = scoped.filter((r) => r.isComplete).length;
    const partial = scoped.filter((r) => r.hasVideo && !r.isComplete).length;
    const none = scoped.filter((r) => !r.hasVideo).length;
    return { total: scoped.length, added, partial, none, needsVideo: partial + none };
  }, [items, scope, categoryFilter]);

  const visibleRows = useMemo(() => {
    return items.filter((r) => {
      if (scope === 'chapters' && r.kind !== 'chapter') return false;
      if (scope === 'classes' && r.kind !== 'class') return false;
      if (categoryFilter !== 'All' && r.categoryName !== categoryFilter) return false;
      if (filter === 'added') return r.isComplete;
      if (filter === 'missing') return !r.isComplete;
      return true;
    });
  }, [items, scope, categoryFilter, filter]);

  return (
    <div className="card" style={{ overflow: 'hidden', marginBottom: '26px', borderLeft: '4px solid var(--primary)' }}>
      {/* Header */}
      <div
        style={{
          background: 'var(--fc-answer-bg)',
          borderBottom: '1px solid var(--fc-answer-border)',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div>
          <h2 style={{ fontSize: '16.5px', fontWeight: 800, margin: '0 0 4px', color: 'var(--fc-answer-accent)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Video size={17} /> {tr('Giám sát Học phần đã thêm & chưa thêm Video', 'Module & Chapter Video Coverage Monitor')}
          </h2>
          <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: 0 }}>
            {tr('Theo dõi nhanh chương/học phần và lớp học nào đã đủ video, học phần nào còn thiếu để bổ sung kịp thời.', 'Track which course chapters and class roadmaps already have videos and which ones still need videos.')}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge-pill" style={{ background: 'var(--badge-green-bg)', color: 'var(--badge-green-text)', fontSize: '12px', fontWeight: 700 }}>
            <CheckCircle2 size={12} /> {tr('Đủ video:', 'Complete:')} {stats.added}/{stats.total}
          </span>
          <span className="badge-pill" style={{ background: 'var(--badge-amber-bg)', color: 'var(--badge-amber-text)', fontSize: '12px', fontWeight: 700 }}>
            <AlertTriangle size={12} /> {tr('Thiếu video:', 'Needs video:')} {stats.needsVideo}
          </span>
        </div>
      </div>

      {/* Filter Controls */}
      <div
        style={{
          padding: '12px 20px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          background: 'var(--bg-subtle)'
        }}
      >
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'missing' ? 'btn-primary' : 'btn-light'}`}
            onClick={() => setFilter('missing')}
          >
            ⚠ {tr('Chưa thêm / Thiếu video', 'Missing Video')} ({stats.needsVideo})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'added' ? 'btn-primary' : 'btn-light'}`}
            onClick={() => setFilter('added')}
          >
            ✓ {tr('Đã thêm đủ video', 'Video Complete')} ({stats.added})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-light'}`}
            onClick={() => setFilter('all')}
          >
            {tr('Tất cả', 'All')} ({stats.total})
          </button>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            className="form-control"
            style={{ width: '165px', padding: '5px 10px', fontSize: '12.5px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">{tr('Tất cả môn / lĩnh vực', 'All Subjects')}</option>
            {categoryNames.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button
            type="button"
            className={`btn btn-sm ${scope === 'all' ? 'btn-outline-primary' : 'btn-light'}`}
            onClick={() => setScope('all')}
          >
            {tr('Khóa & Lớp', 'All')}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${scope === 'chapters' ? 'btn-outline-primary' : 'btn-light'}`}
            onClick={() => setScope('chapters')}
          >
            <FolderOpen size={13} /> {tr('Chương khóa học', 'Course Chapters')}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${scope === 'classes' ? 'btn-outline-primary' : 'btn-light'}`}
            onClick={() => setScope('classes')}
          >
            <Layers size={13} /> {tr('Lớp học', 'Classes')}
          </button>
        </div>
      </div>

      {/* Monitoring Table */}
      <div style={{ overflowX: 'auto', maxHeight: '380px', overflowY: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>{tr('KHÓA HỌC / LỚP HỌC', 'COURSE / CLASS')}</th>
              <th style={{ textAlign: 'left' }}>{tr('HỌC PHẦN (CHƯƠNG)', 'MODULE / CHAPTER')}</th>
              {showInstructor && <th style={{ textAlign: 'left' }}>{tr('GIẢNG VIÊN', 'INSTRUCTOR')}</th>}
              <th>{tr('TIẾN ĐỘ VIDEO', 'VIDEO COVERAGE')}</th>
              <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
              <th>{tr('XỬ LÝ', 'ACTION')}</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={showInstructor ? 6 : 5} style={{ padding: '28px', color: 'var(--text-muted)', textAlign: 'center' }}>
                  {filter === 'missing'
                    ? tr('Tuyệt vời! Tất cả học phần đều đã được gắn đủ video.', 'Great! All modules have videos attached.')
                    : tr('Không có học phần nào trong mục này.', 'No modules found for this filter.')}
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => {
                const pct = row.totalCount > 0 ? Math.round((row.videoCount / row.totalCount) * 100) : 0;
                return (
                  <tr key={row.key}>
                    <td style={{ textAlign: 'left', fontWeight: 700 }}>
                      <span
                        className="badge-pill"
                        style={{
                          fontSize: '10.5px',
                          marginRight: '7px',
                          background: row.kind === 'class' ? 'var(--class-soft)' : 'var(--primary-light)',
                          color: row.kind === 'class' ? 'var(--class-accent)' : 'var(--primary)'
                        }}
                      >
                        {row.kind === 'class' ? tr('Lớp', 'Class') : tr('Khóa', 'Course')}
                      </span>
                      {row.parentTitle}
                    </td>
                    <td style={{ textAlign: 'left', fontWeight: 600, color: 'var(--text-main)' }}>{row.unitTitle}</td>
                    {showInstructor && (
                      <td style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '13px' }}>
                        {row.instructorName || '—'}
                      </td>
                    )}
                    <td style={{ minWidth: '140px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700 }}>{row.videoCount}/{row.totalCount} {tr('bài', 'lessons')}</span>
                        <span style={{ color: 'var(--text-muted)' }}>{pct}%</span>
                      </div>
                      <div style={{ height: '5px', borderRadius: '999px', background: 'var(--border-color)', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            background: row.isComplete ? '#16a34a' : row.hasVideo ? 'var(--primary)' : '#dc2626'
                          }}
                        />
                      </div>
                    </td>
                    <td>
                      <span
                        className="badge-pill"
                        style={{
                          fontSize: '11px',
                          background: row.isComplete
                            ? 'var(--badge-green-bg)'
                            : row.hasVideo
                              ? 'var(--badge-amber-bg)'
                              : 'var(--badge-red-bg)',
                          color: row.isComplete
                            ? 'var(--badge-green-text)'
                            : row.hasVideo
                              ? 'var(--badge-amber-text)'
                              : 'var(--badge-red-text)'
                        }}
                      >
                        {row.isComplete
                          ? tr('✓ Đã đủ video', '✓ Complete')
                          : row.totalCount === 0
                            ? tr('Chưa có bài', 'No lessons')
                            : row.videoCount === 0
                              ? tr('Chưa thêm video', 'No video')
                              : `${tr('Thiếu', 'Missing')} ${row.missingCount}`}
                      </span>
                    </td>
                    <td>
                      <Link to={row.to} className="btn btn-outline-primary btn-sm" style={{ padding: '4px 10px', fontSize: '12px' }}>
                        {row.isComplete ? tr('Xem', 'View') : tr('Thêm video', 'Add Video')} <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
