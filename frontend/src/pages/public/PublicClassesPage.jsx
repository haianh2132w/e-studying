import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  User,
  Folder,
  Video,
  Lock,
  Clock,
  CheckCircle2,
  ShoppingCart,
  PlayCircle,
  Info,
  HelpCircle,
  RotateCw,
  FileText,
  ExternalLink
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { adaptCourse, adaptClass } from '../../services/adapters';

export function PublicClassesPage() {
  const { classes, settings, currentUser, isEnrolled } = useApp();
  const { tr } = useLanguage();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = settings.filter((s) => s.type_name === 'Course Category' && s.status === 1);
  const filtered = classes.filter((cls) => {
    if (cls.status !== 1) return false;
    const matchSearch =
      (cls.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (cls.description || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'All' || cls.category_name === categoryFilter;
    return matchSearch && matchCat;
  });

  return (
    <PublicLayout>
      <div className="container-main">
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800 }}>{tr('Lớp học trực tiếp theo lộ trình', 'Live & Scheduled Classes')}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14.5px' }}>
            {tr(
              'Tham gia lớp học cùng giảng viên theo lịch cố định hàng tuần, giải đáp trực tiếp và làm đồ án thực tế.',
              'Join structured instructor-led cohorts with weekly timetables, live Q&A, and graded assessments.'
            )}
          </p>
        </div>

        <div className="card" style={{ padding: '16px 20px', marginBottom: '28px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-control"
            style={{ flex: 2, minWidth: '240px' }}
            placeholder={tr('Tìm lớp học theo tên hoặc từ khóa...', 'Search classes by code or title...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-control"
            style={{ flex: 1, minWidth: '180px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">{tr('Tất cả danh mục', 'All Categories')}</option>
            {categories.map((c) => (
              <option key={c.setting_id} value={c.setting_name}>
                {c.setting_name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
          {filtered.map((cls) => {
            const ownedClass = currentUser?.role === 'Student' && isEnrolled('class', cls.id);
            return (
              <div key={cls.id} className="course-card">
                <img src={cls.thumbnail_url} alt={cls.title} className="course-card-thumb" />
                <div className="course-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff' }}>
                      {cls.category_name}
                    </span>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {cls.total_hours} {tr('giờ', 'hrs')}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '19px', fontWeight: 700, marginBottom: '6px' }}>
                    {cls.title}
                  </h3>
                  <div style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <User size={14} color="#0066ff" /> {tr('Giảng viên', 'Instructor')}: <strong>{cls.instructor_name}</strong>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    📅 {cls.start_date} → {cls.end_date}
                    <br />
                    🕒 {cls.schedule || `${cls.syllabus?.days_of_week?.join(', ')} (${cls.syllabus?.start_time} - ${cls.syllabus?.end_time})`}
                  </div>
                  <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', marginBottom: '16px', flex: 1 }}>
                    {cls.description}
                  </p>
                  {ownedClass ? (
                    <div style={{ marginBottom: '14px' }}>
                      <span className="badge-pill badge-active" style={{ fontSize: '13.5px', padding: '6px 14px' }}>
                        {tr('✓ Đã sở hữu', '✓ Owned')}
                      </span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '14px' }}>
                      {cls.listed_price > cls.sale_price && (
                        <span style={{ textDecoration: 'line-through', color: '#94a3b8' }}>
                          {formatVND(cls.listed_price)}
                        </span>
                      )}
                      <span style={{ color: '#16a34a', fontSize: '21px', fontWeight: 800 }}>
                        {cls.sale_price === 0 ? tr('MIỄN PHÍ', 'FREE') : formatVND(cls.sale_price)}
                      </span>
                    </div>
                  )}
                  <Link
                    to={ownedClass ? `/my-class-details/${cls.id}` : `/public-class-details/${cls.id}`}
                    className={`btn ${ownedClass ? 'btn-success' : 'btn-primary'} btn-block`}
                  >
                    {ownedClass ? tr('VÀO HỌC', 'LEARN') : tr('XEM GIÁO TRÌNH & CHI TIẾT LỚP', 'VIEW CLASS SYLLABUS & DETAILS')}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PublicLayout>
  );
}
