import React, { useState, useEffect } from 'react';
<<<<<<< HEAD
import { Link } from 'react-router-dom';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import {
  Users,
  BookOpen,
  Monitor,
  TrendingUp,
  UserPlus,
  Star,
  CalendarDays
} from 'lucide-react';
<<<<<<< HEAD
import AdminShell from '../../components/layout/AdminShell';
import VideoCoverageMonitor from '../../components/common/VideoCoverageMonitor';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
=======
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp, formatVND } from '../../context/AppContext';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';


export function AdminDashboardPage() {
  const { isLive, notify } = useApp();
<<<<<<< HEAD
  const { tr } = useLanguage();
  const [liveDash, setLiveDash] = useState(null);
  const [monitorCourses, setMonitorCourses] = useState([]);
  const [monitorClasses, setMonitorClasses] = useState([]);
  const [chartTab, setChartTab] = useState('monthly'); // 'monthly' | 'daily'
=======
  const [liveDash, setLiveDash] = useState(null);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [hoverIdx, setHoverIdx] = useState(null);
  const [dayHover, setDayHover] = useState(null);

  useEffect(() => {
    if (!isLive) return;
    api.admin.dashboard().then(setLiveDash).catch((err) => notify(err.message, 'error'));
<<<<<<< HEAD
    Promise.all([
      api.instructor.myCourses({ page: 1, limit: 50 }).catch(() => ({ items: [] })),
      api.instructor.myClasses({ page: 1, limit: 50 }).catch(() => ({ items: [] }))
    ]).then(([cRes, clsRes]) => {
      setMonitorCourses(cRes.items || []);
      setMonitorClasses(clsRes.items || []);
    });
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  }, [isLive, notify]);

  const totalUsers = liveDash?.users?.total ?? 0;
  const totalCourses = liveDash?.activeCourses ?? 0;
  const totalClasses = liveDash?.activeClasses ?? 0;
  const monthlyRevenue = formatVND(liveDash?.revenue?.last30Days ?? 0);

  const topCourses = (liveDash?.topCourses || []).map((c, i) => ({
    rank: i + 1,
    name: c.title,
    students: c.enrollments,
    extra: `${c.enrollments} enrolled`
  }));

  const topInstructors = (liveDash?.topInstructors || []).map((inst, i) => ({
    id: inst.id || i + 1,
    fullName: inst.fullName,
    role: 'Instructor',
    status: `${inst.enrollments} students`
  }));

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Doanh thu 12 tháng: lấy từ API nếu có, không thì dùng dữ liệu mẫu
  const monthlyData = (() => {
    const raw = liveDash?.revenue?.monthly ?? liveDash?.monthlyRevenue ?? liveDash?.revenueByMonth;
    const out = new Array(12).fill(0);
    if (Array.isArray(raw)) {
      raw.forEach((item, i) => {
        if (item && typeof item === 'object') {
          const m = Number(item.month);
          const idx = m >= 1 && m <= 12 ? m - 1 : i;
          out[idx] = Number(item.revenue ?? item.total ?? item.amount ?? 0) || 0;
        } else if (i < 12) {
          out[i] = Number(item) || 0;
        }
      });
      return out;
    }
    return out;
  })();

  const maxVal = Math.max(...monthlyData, 0);
  const niceMax = (() => {
    if (maxVal <= 0) return 100000;
    const pow = Math.pow(10, Math.floor(Math.log10(maxVal)));
    return [1, 2, 5, 10].map((k) => k * pow).find((v) => v >= maxVal);
  })();
  const CH_TOP = 15;
  const CH_BASE = 205;
  const chartX = (i) => 68 + i * 79;
  const chartY = (v) => CH_BASE - (v / niceMax) * (CH_BASE - CH_TOP);
  const points = monthlyData.map((v, i) => `${chartX(i)},${chartY(v)}`).join(' ');
  const hv = hoverIdx;

  // ---- Doanh thu từng ngày (30 ngày gần nhất) ----
  const DAYS = 30;
  const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayList = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (DAYS - 1 - i));
    return d;
  });
  const rawDaily = liveDash?.revenue?.daily ?? liveDash?.dailyRevenue ?? liveDash?.revenueByDay;
  const hasDailyApi = Array.isArray(rawDaily);
  const dailyData = (() => {
    if (hasDailyApi) {
      const byDate = {};
      const nums = [];
      rawDaily.forEach((item) => {
        if (item && typeof item === 'object') {
          const rawDate = String(item.date ?? item.day ?? '');
          // 'YYYY-MM-DD' từ backend dùng nguyên chuỗi, tránh lệch ngày do múi giờ
          const key = /^\d{4}-\d{2}-\d{2}/.test(rawDate)
            ? rawDate.slice(0, 10)
            : (() => { const dt = new Date(rawDate); return Number.isNaN(dt.getTime()) ? null : dayKey(dt); })();
          if (key) {
            byDate[key] = (byDate[key] || 0) + (Number(item.revenue ?? item.total ?? item.amount ?? 0) || 0);
          }
        } else {
          nums.push(Number(item) || 0);
        }
      });
      if (nums.length) {
        const tail = nums.slice(-DAYS);
        return [...new Array(DAYS - tail.length).fill(0), ...tail];
      }
      return dayList.map((d) => byDate[dayKey(d)] || 0);
    }
    // Dữ liệu mẫu khi chưa có API
    if (!liveDash) {
      const sample = [0, 0, 150000, 0, 98000, 0, 0, 275000, 0, 0, 500000, 0, 0, 0, 120000, 0, 0, 98000, 0, 0, 0, 300000, 0, 0, 0, 0, 0, 98000, 0, 0];
      return sample.slice(0, DAYS);
    }
    return new Array(DAYS).fill(0);
  })();
  const dayTotal = dailyData.reduce((a, b) => a + b, 0);
  const dayMax = Math.max(...dailyData, 0);
  const dayNiceMax = (() => {
    if (dayMax <= 0) return 100000;
    const pow = Math.pow(10, Math.floor(Math.log10(dayMax)));
    return [1, 2, 5, 10].map((k) => k * pow).find((v) => v >= dayMax);
  })();
  const fmtDay = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  const BAR_W = 872 / DAYS;
  const dayX = (i) => 68 + i * BAR_W;
  const dayH = (v) => (v / dayNiceMax) * (CH_BASE - CH_TOP);

  return (
<<<<<<< HEAD
    <AdminShell>
      <div style={{ marginBottom: '22px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 11px', borderRadius: '999px', background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>
          <TrendingUp size={13} /> {tr('QUẢN TRỊ HỆ THỐNG • TỔNG QUAN', 'ADMIN CONSOLE • OVERVIEW')}
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
          {tr('Tổng quan Quản trị', 'Admin Dashboard')}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
          {tr('Theo dõi doanh thu, số lượng người dùng, khóa học và lớp học đang hoạt động trên toàn hệ thống.', 'Monitor platform revenue, users, active courses, and classes across the system.')}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))', gap: '16px', marginBottom: '22px' }}>
        <Link to="/admin/accounts" className="card" style={{ padding: '18px 20px', borderTop: '3px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-main)' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)', marginBottom: '5px' }}>{tr('Tổng người dùng', 'Total Users')}</div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-main)' }}>{totalUsers}</div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={20} />
          </div>
        </Link>

        <Link to="/admin/courses" className="card" style={{ padding: '18px 20px', borderTop: '3px solid #16a34a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-main)' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--badge-green-text)', marginBottom: '5px' }}>{tr('Khóa học đang mở', 'Active Courses')}</div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-main)' }}>{totalCourses}</div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--badge-green-bg)', color: 'var(--badge-green-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={20} />
          </div>
        </Link>

        <Link to="/admin/classes" className="card" style={{ padding: '18px 20px', borderTop: '3px solid var(--class-accent)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-main)' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--class-accent)', marginBottom: '5px' }}>{tr('Lớp học đang mở', 'Active Classes')}</div>
            <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-main)' }}>{totalClasses}</div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--class-soft)', color: 'var(--class-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Monitor size={20} />
          </div>
        </Link>

        <div className="card" style={{ padding: '18px 20px', borderTop: '3px solid #0284c7', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--badge-blue-text)', marginBottom: '5px' }}>{tr('Doanh thu 30 ngày', 'Last 30d Revenue')}</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)' }}>{monthlyRevenue}</div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--badge-blue-bg)', color: 'var(--badge-blue-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp size={20} />
=======
    <DashboardLayout mode="admin">
      <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#0066ff', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
        📊 Admin Dashboard
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '20px', marginBottom: '26px' }}>
        <div className="card" style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0dcaf0', marginBottom: '6px' }}>Total Users</div>
            <div style={{ fontSize: '30px', fontWeight: 800 }}>{totalUsers}</div>
          </div>
          <Users size={44} color="#bfe5ee" />
        </div>

        <div className="card" style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#198754', marginBottom: '6px' }}>Active Courses</div>
            <div style={{ fontSize: '30px', fontWeight: 800 }}>{totalCourses}</div>
          </div>
          <BookOpen size={44} color="#c3e6cb" />
        </div>

        <div className="card" style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0d6efd', marginBottom: '6px' }}>Active Classes</div>
            <div style={{ fontSize: '30px', fontWeight: 800 }}>{totalClasses}</div>
          </div>
          <Monitor size={44} color="#b6d4fe" />
        </div>

        <div className="card" style={{ padding: '22px 24px', borderLeft: '4px solid #ffc107', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#ffc107', marginBottom: '6px' }}>Last 30d Revenue</div>
            <div style={{ fontSize: '24px', fontWeight: 800 }}>{monthlyRevenue}</div>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
        </div>
      </div>

<<<<<<< HEAD
      {/* Unified Revenue Analytics Card (Monthly / Daily Tab Toggle) */}
      <div className="card" style={{ overflow: 'hidden', marginBottom: '22px', borderLeft: '4px solid var(--primary)' }}>
        <div style={{ background: 'var(--fc-answer-bg)', borderBottom: '1px solid var(--fc-answer-border)', padding: '13px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--fc-answer-accent)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {chartTab === 'monthly' ? <TrendingUp size={16} /> : <CalendarDays size={16} />}
            {chartTab === 'monthly'
              ? tr('Biểu đồ Doanh thu theo tháng', 'Monthly Revenue Trend')
              : tr(`Doanh thu ${DAYS} ngày gần nhất (${formatVND(dayTotal)})`, `Daily Revenue — Last ${DAYS} Days (${formatVND(dayTotal)})`)}
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className={`btn btn-sm ${chartTab === 'monthly' ? 'btn-primary' : 'btn-light'}`}
              onClick={() => setChartTab('monthly')}
            >
              {tr('Theo tháng', 'Monthly')}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${chartTab === 'daily' ? 'btn-primary' : 'btn-light'}`}
              onClick={() => setChartTab('daily')}
            >
              {tr('30 ngày gần nhất', 'Last 30 Days')}
            </button>
          </div>
        </div>

        <div style={{ padding: '20px 24px' }}>
          {chartTab === 'monthly' ? (
          <svg
            viewBox="0 0 960 240"
            style={{ width: '100%', height: '210px', overflow: 'visible' }}
=======
      <div className="card" style={{ overflow: 'hidden', marginBottom: '26px' }}>
        <div style={{ background: '#0d6efd', color: '#ffffff', padding: '12px 20px', fontSize: '14.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={16} /> Monthly Revenue Trend
        </div>

        <div style={{ padding: '24px 28px' }}>
          <svg
            viewBox="0 0 960 240"
            style={{ width: '100%', height: '220px', overflow: 'visible' }}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            role="img"
            aria-label="Monthly revenue trend"
            onMouseLeave={() => setHoverIdx(null)}
          >
            {[5, 4, 3, 2, 1, 0].map((k, idx) => {
              const val = (niceMax / 5) * k;
              const y = CH_TOP + idx * ((CH_BASE - CH_TOP) / 5);
              return (
                <g key={k}>
                  <text x="58" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                    {val === 0 ? '0 ₫' : `${val.toLocaleString('vi-VN')} ₫`}
                  </text>
                  <line x1="68" y1={y} x2="940" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                </g>
              );
            })}
            <polygon
              points={`68,${CH_BASE} ${points} ${chartX(11)},${CH_BASE}`}
<<<<<<< HEAD
              fill="rgba(0, 102, 255, 0.12)"
            />
            <polyline fill="none" stroke="#0066ff" strokeWidth="2.5" points={points} />
=======
              fill="rgba(13, 110, 253, 0.14)"
            />
            <polyline fill="none" stroke="#0d6efd" strokeWidth="2.5" points={points} />
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

            {hv !== null && (
              <line
                x1={chartX(hv)} y1={CH_TOP} x2={chartX(hv)} y2={CH_BASE}
<<<<<<< HEAD
                stroke="#0066ff" strokeWidth="1" strokeDasharray="4 3" opacity="0.6"
=======
                stroke="#0d6efd" strokeWidth="1" strokeDasharray="4 3" opacity="0.6"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              />
            )}

            {months.map((m, i) => {
              const x = chartX(i);
              const y = chartY(monthlyData[i]);
              const active = hv === i;
              return (
                <g key={m}>
                  <circle
                    cx={x} cy={y} r={active ? 6 : 3.5}
<<<<<<< HEAD
                    fill={active ? '#0066ff' : '#ffffff'} stroke="#0066ff" strokeWidth="2"
                  />
                  <text x={x} y="224" textAnchor="middle" fontSize="10.5" fill={active ? '#0066ff' : '#64748b'} fontWeight={active ? 700 : 400}>{m}</text>
=======
                    fill={active ? '#0d6efd' : '#ffffff'} stroke="#0d6efd" strokeWidth="2"
                  />
                  <text x={x} y="224" textAnchor="middle" fontSize="10.5" fill={active ? '#0d6efd' : '#64748b'} fontWeight={active ? 700 : 400}>{m}</text>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </g>
              );
            })}

<<<<<<< HEAD
=======
            {/* Vùng hover/focus cho từng tháng */}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            {months.map((m, i) => (
              <rect
                key={`hit-${m}`}
                x={chartX(i) - 39.5} y={CH_TOP - 10} width="79" height={CH_BASE - CH_TOP + 35}
                fill="transparent"
                style={{ cursor: 'pointer', outline: 'none' }}
                tabIndex={0}
                role="img"
                aria-label={`${m}: ${formatVND(monthlyData[i])}`}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseMove={() => setHoverIdx(i)}
                onFocus={() => setHoverIdx(i)}
                onBlur={() => setHoverIdx(null)}
              />
            ))}

            {hv !== null && (() => {
              const label = formatVND(monthlyData[hv]);
              const w = Math.max(110, label.length * 8 + 28);
              const h = 44;
              const px = chartX(hv);
              const py = chartY(monthlyData[hv]);
              const tx = Math.min(Math.max(px - w / 2, 4), 956 - w);
              const ty = py - h - 14 < -10 ? py + 14 : py - h - 14;
              return (
                <g pointerEvents="none">
                  <rect x={tx} y={ty} width={w} height={h} rx="8" fill="#0f172a" opacity="0.95" />
                  <text x={tx + w / 2} y={ty + 17} textAnchor="middle" fontSize="11" fill="#94a3b8">{months[hv]}</text>
                  <text x={tx + w / 2} y={ty + 35} textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffffff">{label}</text>
                </g>
              );
            })()}
          </svg>
<<<<<<< HEAD
          ) : (
          <>
          <svg
            viewBox="0 0 960 240"
            style={{ width: '100%', height: '210px', overflow: 'visible' }}
=======
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden', marginBottom: '26px' }}>
        <div style={{ background: '#198754', color: '#ffffff', padding: '12px 20px', fontSize: '14.5px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <CalendarDays size={16} /> Daily Revenue (last {DAYS} days)
          </span>
          <span style={{ fontSize: '13px', fontWeight: 600 }}>Total: {formatVND(dayTotal)}</span>
        </div>

        <div style={{ padding: '24px 28px' }}>
          <svg
            viewBox="0 0 960 240"
            style={{ width: '100%', height: '220px', overflow: 'visible' }}
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            role="img"
            aria-label="Daily revenue for the last 30 days"
            onMouseLeave={() => setDayHover(null)}
          >
            {[5, 4, 3, 2, 1, 0].map((k, idx) => {
              const val = (dayNiceMax / 5) * k;
              const y = CH_TOP + idx * ((CH_BASE - CH_TOP) / 5);
              return (
                <g key={k}>
                  <text x="58" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                    {val === 0 ? '0 ₫' : `${val.toLocaleString('vi-VN')} ₫`}
                  </text>
                  <line x1="68" y1={y} x2="940" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                </g>
              );
            })}

            {dayList.map((d, i) => {
              const h = dayH(dailyData[i]);
              const active = dayHover === i;
              return (
                <g key={dayKey(d)}>
                  <rect
                    x={dayX(i) + 3} y={CH_BASE - h} width={BAR_W - 6} height={Math.max(h, dailyData[i] > 0 ? 2 : 0)}
<<<<<<< HEAD
                    rx="3" fill={active ? '#1d4ed8' : '#0066ff'}
                  />
                  {(i % 3 === 0 || i === DAYS - 1) && (
                    <text x={dayX(i) + BAR_W / 2} y="224" textAnchor="middle" fontSize="10" fill={active ? '#0066ff' : '#64748b'}>
=======
                    rx="3" fill={active ? '#146c43' : '#198754'}
                  />
                  {(i % 3 === 0 || i === DAYS - 1) && (
                    <text x={dayX(i) + BAR_W / 2} y="224" textAnchor="middle" fontSize="10" fill={active ? '#198754' : '#64748b'}>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                      {`${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`}
                    </text>
                  )}
                </g>
              );
            })}

            {dayList.map((d, i) => (
              <rect
                key={`dhit-${dayKey(d)}`}
                x={dayX(i)} y={CH_TOP - 10} width={BAR_W} height={CH_BASE - CH_TOP + 35}
                fill="transparent"
                style={{ cursor: 'pointer', outline: 'none' }}
                tabIndex={0}
                role="img"
                aria-label={`${fmtDay(d)}: ${formatVND(dailyData[i])}`}
                onMouseEnter={() => setDayHover(i)}
                onMouseMove={() => setDayHover(i)}
                onFocus={() => setDayHover(i)}
                onBlur={() => setDayHover(null)}
              />
            ))}

            {dayHover !== null && (() => {
              const label = formatVND(dailyData[dayHover]);
              const w = Math.max(120, label.length * 8 + 28);
              const h = 44;
              const px = dayX(dayHover) + BAR_W / 2;
              const topY = CH_BASE - dayH(dailyData[dayHover]);
              const tx = Math.min(Math.max(px - w / 2, 4), 956 - w);
              const ty = topY - h - 10 < -10 ? topY + 10 : topY - h - 10;
              return (
                <g pointerEvents="none">
                  <rect x={tx} y={ty} width={w} height={h} rx="8" fill="#0f172a" opacity="0.95" />
                  <text x={tx + w / 2} y={ty + 17} textAnchor="middle" fontSize="11" fill="#94a3b8">{fmtDay(dayList[dayHover])}</text>
                  <text x={tx + w / 2} y={ty + 35} textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffffff">{label}</text>
                </g>
              );
            })()}
          </svg>
          {liveDash && !hasDailyApi && (
            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '8px' }}>
              API chưa trả dữ liệu doanh thu theo ngày nên đang hiển thị 0 ₫.
            </div>
          )}
<<<<<<< HEAD
          </>
          )}
        </div>
      </div>

      {/* Rankings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '22px' }}>
        <div className="card" style={{ overflow: 'hidden', borderLeft: '4px solid var(--primary)' }}>
          <div style={{ background: 'var(--fc-answer-bg)', borderBottom: '1px solid var(--fc-answer-border)', color: 'var(--fc-answer-accent)', padding: '13px 18px', fontSize: '14.5px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={16} /> {tr('Giảng viên tiêu biểu', 'Top Performative Instructors')}
=======
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ background: '#6c757d', color: '#ffffff', padding: '12px 18px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={16} /> Top Performative Instructors
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
          <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
<<<<<<< HEAD
              <tr><th>#</th><th style={{ textAlign: 'left' }}>{tr('HỌ VÀ TÊN', 'FULL NAME')}</th><th>{tr('HỌC VIÊN', 'STUDENTS')}</th></tr>
            </thead>
            <tbody>
              {topInstructors.length === 0 ? (
                <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{tr('Chưa có dữ liệu giảng viên', 'No instructor enrollment data yet')}</td></tr>
              ) : (
                topInstructors.map((u, idx) => (
                  <tr key={u.id}>
                    <td>{idx + 1}</td>
                    <td style={{ textAlign: 'left', fontWeight: 600 }}>{u.fullName}</td>
=======
              <tr><th>#</th><th>FULL NAME</th><th>ROLE</th><th>STATUS</th></tr>
            </thead>
            <tbody>
              {topInstructors.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No instructor enrollment data yet</td></tr>
              ) : (
                topInstructors.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td style={{ fontWeight: 500 }}>{u.fullName}</td>
                    <td>{u.role}</td>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                    <td><span className="badge-pill badge-active">{u.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>

<<<<<<< HEAD
        <div className="card" style={{ overflow: 'hidden', borderLeft: '4px solid var(--class-accent)' }}>
          <div style={{ background: 'var(--fc-answer-bg)', borderBottom: '1px solid var(--fc-answer-border)', color: 'var(--fc-answer-accent)', padding: '13px 18px', fontSize: '14.5px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Star size={16} /> {tr('Top 3 Khóa học bán chạy', 'Top 3 Selling Courses')}
=======
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ background: '#212529', color: '#ffffff', padding: '12px 18px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Star size={16} fill="#ffffff" /> Top 3 Selling Courses
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          </div>
          <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
<<<<<<< HEAD
              <tr><th>#</th><th style={{ textAlign: 'left' }}>{tr('TÊN KHÓA HỌC', 'COURSE NAME')}</th><th>{tr('LƯỢT ĐĂNG KÝ', 'ENROLLED')}</th></tr>
            </thead>
            <tbody>
              {topCourses.length === 0 ? (
                <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{tr('Chưa có dữ liệu đăng ký khóa học', 'No course enrollment data yet')}</td></tr>
=======
              <tr><th>#</th><th>COURSE NAME</th><th>STUDENTS</th><th>METRIC</th></tr>
            </thead>
            <tbody>
              {topCourses.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No course enrollment data yet</td></tr>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              ) : (
                topCourses.map((c) => (
                  <tr key={c.rank}>
                    <td>{c.rank}</td>
<<<<<<< HEAD
                    <td style={{ textAlign: 'left', fontWeight: 600 }}>{c.name}</td>
                    <td><span className="badge-pill badge-active">{c.students}</span></td>
=======
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td>{c.students}</td>
                    <td>{c.extra}</td>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
<<<<<<< HEAD

      {/* Platform-wide Module & Chapter Video Coverage Monitor */}
      <VideoCoverageMonitor courses={monitorCourses} classes={monitorClasses} showInstructor />
    </AdminShell>
=======
    </DashboardLayout>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  );
}

// 2. Admin Account List Management
