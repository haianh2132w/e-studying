import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  Monitor,
  TrendingUp,
  UserPlus,
  Star,
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import AdminShell from '../../components/layout/AdminShell';
import CustomSelect from '../../components/common/CustomSelect';
import VideoCoverageMonitor from '../../components/common/VideoCoverageMonitor';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';


export function AdminDashboardPage() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const { isLive, notify } = useApp();
  const { tr } = useLanguage();
  const [liveDash, setLiveDash] = useState(null);
  const [monitorCourses, setMonitorCourses] = useState([]);
  const [monitorClasses, setMonitorClasses] = useState([]);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [revenueData, setRevenueData] = useState(null);
  const [revenueLoading, setRevenueLoading] = useState(false);
  const [chartTab, setChartTab] = useState('monthly'); // 'monthly' | 'monthDetail' | 'daily'
  const [hoverIdx, setHoverIdx] = useState(null);
  const [dayHover, setDayHover] = useState(null);
  const [monthDayHover, setMonthDayHover] = useState(null);

  useEffect(() => {
    if (!isLive) return;
    api.admin.dashboard().then(setLiveDash).catch((err) => notify(err.message, 'error'));
    Promise.all([
      api.instructor.myCourses({ page: 1, limit: 50 }).catch(() => ({ items: [] })),
      api.instructor.myClasses({ page: 1, limit: 50 }).catch(() => ({ items: [] }))
    ]).then(([cRes, clsRes]) => {
      setMonitorCourses(cRes.items || []);
      setMonitorClasses(clsRes.items || []);
    });
  }, [isLive, notify]);

  useEffect(() => {
    if (!isLive) return undefined;
    let active = true;
    setRevenueLoading(true);
    api.admin
      .revenue({ year: selectedYear, month: selectedMonth })
      .then((res) => {
        if (active) setRevenueData(res);
      })
      .catch((err) => {
        if (active) notify(err.message, 'error');
      })
      .finally(() => {
        if (active) setRevenueLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isLive, selectedYear, selectedMonth, notify]);

  const handleYearChange = (nextYear) => {
    const y = Number(nextYear);
    setSelectedYear(y);
    setHoverIdx(null);
    setMonthDayHover(null);
    if (y === currentYear && selectedMonth > currentMonth) {
      setSelectedMonth(currentMonth);
    } else if (y < currentYear && chartTab === 'monthDetail' && selectedMonth === 0) {
      setSelectedMonth(12);
    }
  };

  const handleStepMonth = (delta) => {
    let nextMonth = selectedMonth + delta;
    let nextYear = selectedYear;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    if (nextYear > currentYear || (nextYear === currentYear && nextMonth > currentMonth)) {
      return;
    }
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
    setMonthDayHover(null);
  };

  const handleOpenMonthDetail = (year, month) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setMonthDayHover(null);
    setChartTab('monthDetail');
  };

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
  const monthLabelVi = (m) => `Tháng ${m}`;
  const availableYears = revenueData?.availableYears?.length
    ? revenueData.availableYears
    : [currentYear, currentYear - 1];
  const minAvailableYear = Math.min(...availableYears);
  const isCurrentOrFutureMonth = selectedYear > currentYear || (selectedYear === currentYear && selectedMonth >= currentMonth);
  const isMinYearJan = selectedYear <= minAvailableYear && selectedMonth === 1;

  // Doanh thu 12 tháng: ưu tiên /admin/revenue theo năm đang chọn, fallback /admin/dashboard
  const monthlyRows = (() => {
    if (revenueData?.year === selectedYear && Array.isArray(revenueData.monthly)) {
      return revenueData.monthly;
    }
    const raw = selectedYear === currentYear
      ? (liveDash?.revenue?.monthly ?? liveDash?.monthlyRevenue ?? liveDash?.revenueByMonth)
      : null;
    return months.map((label, i) => {
      let rev = 0;
      if (Array.isArray(raw) && raw[i] !== undefined) {
        const item = raw[i];
        rev = item && typeof item === 'object'
          ? Number(item.revenue ?? item.total ?? item.amount ?? 0) || 0
          : Number(item) || 0;
      }
      return {
        year: selectedYear,
        month: i + 1,
        label,
        revenue: rev,
        orders: 0,
        prevRevenue: 0,
        growthPct: null
      };
    });
  })();
  const monthlyData = monthlyRows.map((r) => Number(r.revenue || 0));
  const yearTotal = revenueData?.year === selectedYear
    ? Number(revenueData.yearTotal || 0)
    : monthlyData.reduce((a, b) => a + b, 0);

  const visibleMonthlyTableRows = monthlyRows
    .filter((r) => selectedYear < currentYear || r.month <= currentMonth)
    .slice()
    .reverse();

  const selectedMonthData =
    revenueData?.selectedMonth?.year === selectedYear &&
    revenueData?.selectedMonth?.month === selectedMonth
      ? revenueData.selectedMonth
      : null;
  const selectedMonthDays = selectedMonthData?.daily || [];
  const selectedMonthMax = Math.max(...selectedMonthDays.map((d) => Number(d.revenue || 0)), 0);
  const selectedMonthNiceMax = (() => {
    if (selectedMonthMax <= 0) return 100000;
    const pow = Math.pow(10, Math.floor(Math.log10(selectedMonthMax)));
    return [1, 2, 5, 10].map((k) => k * pow).find((v) => v >= selectedMonthMax);
  })();

  const renderGrowthBadge = (pct) => {
    if (pct === null || pct === undefined) {
      return <span style={{ color: 'var(--text-muted)', fontSize: '12.5px' }}>—</span>;
    }
    const isUp = pct > 0;
    const isDown = pct < 0;
    return (
      <span
        className="badge-pill"
        style={{
          background: isUp ? 'var(--badge-green-bg)' : isDown ? 'var(--badge-red-bg)' : 'var(--bg-subtle)',
          color: isUp ? 'var(--badge-green-text)' : isDown ? 'var(--badge-red-text)' : 'var(--text-muted)',
          border: `1px solid ${isUp ? 'var(--badge-green-border)' : isDown ? 'var(--badge-red-border)' : 'var(--border-color)'}`
        }}
      >
        {isUp ? `+${pct}%` : `${pct}%`}
      </span>
    );
  };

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
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '3px' }}>
              {tr('Tổng cộng', 'All-time')}: {formatVND(liveDash?.revenue?.total ?? 0)}
            </div>
          </div>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--badge-blue-bg)', color: 'var(--badge-blue-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp size={20} />
          </div>
        </div>
      </div>

      {/* Unified Revenue Analytics Card (Monthly / Month Detail / Last 30 Days) */}
      <div className="card" style={{ overflow: 'hidden', marginBottom: '22px', borderLeft: '4px solid var(--primary)' }}>
        <div style={{ background: 'var(--fc-answer-bg)', borderBottom: '1px solid var(--fc-answer-border)', padding: '13px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--fc-answer-accent)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {chartTab === 'monthly' ? <TrendingUp size={16} /> : <CalendarDays size={16} />}
            {chartTab === 'monthly'
              ? tr(`Doanh thu theo tháng — Năm ${selectedYear} (${formatVND(yearTotal)})`, `Monthly Revenue — ${selectedYear} (${formatVND(yearTotal)})`)
              : chartTab === 'monthDetail'
                ? tr(`Doanh thu ${monthLabelVi(selectedMonth)}/${selectedYear}`, `Revenue — ${months[selectedMonth - 1]} ${selectedYear}`)
                : tr(`Doanh thu ${DAYS} ngày gần nhất (${formatVND(dayTotal)})`, `Daily Revenue — Last ${DAYS} Days (${formatVND(dayTotal)})`)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {(chartTab === 'monthly' || chartTab === 'monthDetail') && (
              <CustomSelect
                ariaLabel={tr('Chọn năm', 'Select year')}
                value={selectedYear}
                onChange={handleYearChange}
                minWidth={128}
                style={{ width: 'auto', minWidth: '122px', minHeight: '34px', padding: '5px 10px 5px 12px', fontSize: '13px', fontWeight: 600 }}
                options={availableYears.map((y) => ({
                  value: y,
                  label: tr(`Năm ${y}`, String(y))
                }))}
              />
            )}
            <button
              type="button"
              className={`btn btn-sm ${chartTab === 'monthly' ? 'btn-primary' : 'btn-light'}`}
              style={{ minHeight: '34px' }}
              onClick={() => setChartTab('monthly')}
            >
              {tr('Theo tháng', 'Monthly')}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${chartTab === 'monthDetail' ? 'btn-primary' : 'btn-light'}`}
              style={{ minHeight: '34px' }}
              onClick={() => setChartTab('monthDetail')}
            >
              {tr('Chi tiết tháng', 'Month Detail')}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${chartTab === 'daily' ? 'btn-primary' : 'btn-light'}`}
              style={{ minHeight: '34px' }}
              onClick={() => setChartTab('daily')}
            >
              {tr('30 ngày gần nhất', 'Last 30 Days')}
            </button>
          </div>
        </div>

        <div style={{ padding: '20px 24px' }}>
          {chartTab === 'monthly' ? (
          <>
          <svg
            viewBox="0 0 960 240"
            style={{ width: '100%', height: '210px', overflow: 'visible' }}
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
                  <line x1="68" y1={y} x2="940" y2={y} stroke="var(--border-color)" strokeWidth="1" />
                </g>
              );
            })}
            <polygon
              points={`68,${CH_BASE} ${points} ${chartX(11)},${CH_BASE}`}
              fill="rgba(0, 102, 255, 0.12)"
            />
            <polyline fill="none" stroke="#0066ff" strokeWidth="2.5" points={points} />

            {hv !== null && (
              <line
                x1={chartX(hv)} y1={CH_TOP} x2={chartX(hv)} y2={CH_BASE}
                stroke="#0066ff" strokeWidth="1" strokeDasharray="4 3" opacity="0.6"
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
                    fill={active ? '#0066ff' : 'var(--bg-card)'} stroke="#0066ff" strokeWidth="2"
                  />
                  <text x={x} y="224" textAnchor="middle" fontSize="10.5" fill={active ? '#0066ff' : '#64748b'} fontWeight={active ? 700 : 400}>{m}</text>
                </g>
              );
            })}

            {months.map((m, i) => (
              <rect
                key={`hit-${m}`}
                x={chartX(i) - 39.5} y={CH_TOP - 10} width="79" height={CH_BASE - CH_TOP + 35}
                fill="transparent"
                style={{ cursor: 'pointer', outline: 'none' }}
                tabIndex={0}
                role="button"
                aria-label={`${m} ${selectedYear}: ${formatVND(monthlyData[i])}`}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseMove={() => setHoverIdx(i)}
                onFocus={() => setHoverIdx(i)}
                onBlur={() => setHoverIdx(null)}
                onClick={() => handleOpenMonthDetail(selectedYear, i + 1)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenMonthDetail(selectedYear, i + 1);
                  }
                }}
              />
            ))}

            {hv !== null && (() => {
              const label = formatVND(monthlyData[hv]);
              const row = monthlyRows[hv];
              const sub = `${row?.orders || 0} ${tr('đơn', 'orders')}`;
              const w = Math.max(125, label.length * 8 + 28);
              const h = 58;
              const px = chartX(hv);
              const py = chartY(monthlyData[hv]);
              const tx = Math.min(Math.max(px - w / 2, 4), 956 - w);
              const ty = py - h - 14 < -10 ? py + 14 : py - h - 14;
              return (
                <g pointerEvents="none">
                  <rect x={tx} y={ty} width={w} height={h} rx="8" fill="#0f172a" opacity="0.95" />
                  <text x={tx + w / 2} y={ty + 17} textAnchor="middle" fontSize="11" fill="#94a3b8">{`${months[hv]} ${selectedYear}`}</text>
                  <text x={tx + w / 2} y={ty + 35} textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffffff">{label}</text>
                  <text x={tx + w / 2} y={ty + 50} textAnchor="middle" fontSize="10" fill="#cbd5e1">{sub}</text>
                </g>
              );
            })()}
          </svg>

          <div style={{ marginTop: '18px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                {tr(`Bảng doanh thu các tháng năm ${selectedYear}`, `Monthly Breakdown — ${selectedYear}`)}
                {revenueLoading && (
                  <span style={{ marginLeft: '8px', fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)' }}>
                    {tr('Đang tải...', 'Loading...')}
                  </span>
                )}
              </div>
              {selectedYear > minAvailableYear && (
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => handleYearChange(selectedYear - 1)}
                >
                  <ChevronLeft size={14} /> {tr(`Xem các tháng năm ${selectedYear - 1}`, `View ${selectedYear - 1} months`)}
                </button>
              )}
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>{tr('THÁNG', 'MONTH')}</th>
                    <th>{tr('SỐ ĐƠN', 'ORDERS')}</th>
                    <th style={{ textAlign: 'right' }}>{tr('DOANH THU', 'REVENUE')}</th>
                    <th>{tr('SO VỚI THÁNG TRƯỚC', 'MOM GROWTH')}</th>
                    <th>{tr('CHI TIẾT', 'DETAIL')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleMonthlyTableRows.map((row) => (
                    <tr key={`${row.year}-${row.month}`}>
                      <td style={{ textAlign: 'left', fontWeight: 600 }}>
                        {tr(`${monthLabelVi(row.month)}/${row.year}`, `${row.label} ${row.year}`)}
                      </td>
                      <td>{row.orders}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: row.revenue > 0 ? 'var(--primary)' : 'var(--text-muted)' }}>
                        {formatVND(row.revenue)}
                      </td>
                      <td>{renderGrowthBadge(row.growthPct)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-light btn-sm"
                          onClick={() => handleOpenMonthDetail(row.year, row.month)}
                        >
                          {tr('Xem chi tiết', 'View detail')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          </>
          ) : chartTab === 'monthDetail' ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-light btn-sm"
                  style={{ minHeight: '34px' }}
                  disabled={isMinYearJan}
                  onClick={() => handleStepMonth(-1)}
                >
                  <ChevronLeft size={14} /> {tr('Tháng trước', 'Prev Month')}
                </button>
                <CustomSelect
                  ariaLabel={tr('Chọn tháng', 'Select month')}
                  value={selectedMonth}
                  onChange={(val) => {
                    setSelectedMonth(Number(val));
                    setMonthDayHover(null);
                  }}
                  minWidth={150}
                  style={{ width: 'auto', minWidth: '136px', minHeight: '34px', padding: '5px 10px 5px 12px', fontSize: '13px', fontWeight: 600 }}
                  options={monthlyRows
                    .filter((row) => selectedYear < currentYear || row.month <= currentMonth)
                    .map((row) => ({
                      value: row.month,
                      label: tr(monthLabelVi(row.month), row.label),
                      ...(row.orders > 0 ? { badge: tr(`${row.orders} đơn`, String(row.orders)) } : {})
                    }))}
                />
                <button
                  type="button"
                  className="btn btn-light btn-sm"
                  style={{ minHeight: '34px' }}
                  disabled={isCurrentOrFutureMonth}
                  onClick={() => handleStepMonth(1)}
                >
                  {tr('Tháng sau', 'Next Month')} <ChevronRight size={14} />
                </button>
              </div>
              {revenueLoading && (
                <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                  {tr('Đang tải dữ liệu tháng...', 'Loading month data...')}
                </span>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '18px' }}>
              <div style={{ padding: '14px 16px', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  {tr(`Doanh thu ${monthLabelVi(selectedMonth)}/${selectedYear}`, `Revenue (${months[selectedMonth - 1]} ${selectedYear})`)}
                </div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--primary)' }}>
                  {formatVND(selectedMonthData?.revenue ?? 0)}
                </div>
              </div>
              <div style={{ padding: '14px 16px', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  {tr('Đơn thanh toán thành công', 'Paid Orders')}
                </div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-main)' }}>
                  {selectedMonthData?.orders ?? 0}
                </div>
              </div>
              <div style={{ padding: '14px 16px', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  {tr('So với tháng trước', 'Vs. Previous Month')}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>
                    {formatVND(selectedMonthData?.prevRevenue ?? 0)}
                  </span>
                  {renderGrowthBadge(selectedMonthData?.growthPct)}
                </div>
              </div>
            </div>

            {selectedMonthDays.length > 0 && (() => {
              const mDays = selectedMonthDays.length;
              const mBarW = 872 / mDays;
              const mDayX = (i) => 68 + i * mBarW;
              const mDayH = (v) => (v / selectedMonthNiceMax) * (CH_BASE - CH_TOP);
              const mm = String(selectedMonth).padStart(2, '0');
              return (
                <svg
                  viewBox="0 0 960 240"
                  style={{ width: '100%', height: '210px', overflow: 'visible' }}
                  role="img"
                  aria-label={`Daily revenue for ${selectedMonth}/${selectedYear}`}
                  onMouseLeave={() => setMonthDayHover(null)}
                >
                  {[5, 4, 3, 2, 1, 0].map((k, idx) => {
                    const val = (selectedMonthNiceMax / 5) * k;
                    const y = CH_TOP + idx * ((CH_BASE - CH_TOP) / 5);
                    return (
                      <g key={k}>
                        <text x="58" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                          {val === 0 ? '0 ₫' : `${val.toLocaleString('vi-VN')} ₫`}
                        </text>
                        <line x1="68" y1={y} x2="940" y2={y} stroke="var(--border-color)" strokeWidth="1" />
                      </g>
                    );
                  })}

                  {selectedMonthDays.map((d, i) => {
                    const h = mDayH(Number(d.revenue || 0));
                    const active = monthDayHover === i;
                    return (
                      <g key={d.date}>
                        <rect
                          x={mDayX(i) + 3}
                          y={CH_BASE - h}
                          width={Math.max(mBarW - 6, 4)}
                          height={Math.max(h, d.revenue > 0 ? 2 : 0)}
                          rx="3"
                          fill={active ? '#1d4ed8' : '#0066ff'}
                        />
                        {(i % 3 === 0 || i === mDays - 1) && (
                          <text x={mDayX(i) + mBarW / 2} y="224" textAnchor="middle" fontSize="10" fill={active ? '#0066ff' : '#64748b'}>
                            {`${String(d.day).padStart(2, '0')}/${mm}`}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {selectedMonthDays.map((d, i) => (
                    <rect
                      key={`mhit-${d.date}`}
                      x={mDayX(i)}
                      y={CH_TOP - 10}
                      width={mBarW}
                      height={CH_BASE - CH_TOP + 35}
                      fill="transparent"
                      style={{ cursor: 'pointer', outline: 'none' }}
                      tabIndex={0}
                      role="img"
                      aria-label={`${String(d.day).padStart(2, '0')}/${mm}/${selectedYear}: ${formatVND(d.revenue)}`}
                      onMouseEnter={() => setMonthDayHover(i)}
                      onMouseMove={() => setMonthDayHover(i)}
                      onFocus={() => setMonthDayHover(i)}
                      onBlur={() => setMonthDayHover(null)}
                    />
                  ))}

                  {monthDayHover !== null && selectedMonthDays[monthDayHover] && (() => {
                    const d = selectedMonthDays[monthDayHover];
                    const label = formatVND(d.revenue);
                    const w = Math.max(125, label.length * 8 + 28);
                    const h = 58;
                    const px = mDayX(monthDayHover) + mBarW / 2;
                    const topY = CH_BASE - mDayH(Number(d.revenue || 0));
                    const tx = Math.min(Math.max(px - w / 2, 4), 956 - w);
                    const ty = topY - h - 10 < -10 ? topY + 10 : topY - h - 10;
                    return (
                      <g pointerEvents="none">
                        <rect x={tx} y={ty} width={w} height={h} rx="8" fill="#0f172a" opacity="0.95" />
                        <text x={tx + w / 2} y={ty + 17} textAnchor="middle" fontSize="11" fill="#94a3b8">{`${String(d.day).padStart(2, '0')}/${mm}/${selectedYear}`}</text>
                        <text x={tx + w / 2} y={ty + 35} textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffffff">{label}</text>
                        <text x={tx + w / 2} y={ty + 50} textAnchor="middle" fontSize="10" fill="#cbd5e1">{`${d.orders} ${tr('đơn', 'orders')}`}</text>
                      </g>
                    );
                  })()}
                </svg>
              );
            })()}

            <div style={{ marginTop: '18px', borderTop: '1px solid var(--border-color)', paddingTop: '14px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)', marginBottom: '10px' }}>
                {tr(`Top khóa học / lớp học trong ${monthLabelVi(selectedMonth)}/${selectedYear}`, `Top Courses / Classes — ${months[selectedMonth - 1]} ${selectedYear}`)}
              </div>
              {(!selectedMonthData || selectedMonthData.topItems.length === 0) ? (
                <div style={{ fontSize: '13.5px', color: 'var(--text-muted)', padding: '12px 0' }}>
                  {tr('Không có giao dịch thanh toán thành công trong tháng này.', 'No paid transactions recorded in this month.')}
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left' }}>{tr('TÊN', 'NAME')}</th>
                        <th>{tr('LOẠI', 'TYPE')}</th>
                        <th>{tr('SỐ ĐƠN', 'ORDERS')}</th>
                        <th style={{ textAlign: 'right' }}>{tr('DOANH THU', 'REVENUE')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedMonthData.topItems.map((item) => (
                        <tr key={`${item.type}-${item.id}`}>
                          <td style={{ textAlign: 'left', fontWeight: 600 }}>{item.title}</td>
                          <td>
                            <span className="badge-pill" style={{ background: item.type === 'class' ? 'var(--class-soft)' : 'var(--primary-light)', color: item.type === 'class' ? 'var(--class-accent)' : 'var(--primary)' }}>
                              {item.type === 'class' ? tr('Lớp học', 'Class') : tr('Khóa học', 'Course')}
                            </span>
                          </td>
                          <td>{item.orders}</td>
                          <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--primary)' }}>{formatVND(item.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
          ) : (
          <>
          <svg
            viewBox="0 0 960 240"
            style={{ width: '100%', height: '210px', overflow: 'visible' }}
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
                    rx="3" fill={active ? '#1d4ed8' : '#0066ff'}
                  />
                  {(i % 3 === 0 || i === DAYS - 1) && (
                    <text x={dayX(i) + BAR_W / 2} y="224" textAnchor="middle" fontSize="10" fill={active ? '#0066ff' : '#64748b'}>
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
          </>
          )}
        </div>
      </div>

      {/* Rankings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '22px' }}>
        <div className="card" style={{ overflow: 'hidden', borderLeft: '4px solid var(--primary)' }}>
          <div style={{ background: 'var(--fc-answer-bg)', borderBottom: '1px solid var(--fc-answer-border)', color: 'var(--fc-answer-accent)', padding: '13px 18px', fontSize: '14.5px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={16} /> {tr('Giảng viên tiêu biểu', 'Top Performative Instructors')}
          </div>
          <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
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
                    <td><span className="badge-pill badge-active">{u.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>

        <div className="card" style={{ overflow: 'hidden', borderLeft: '4px solid var(--class-accent)' }}>
          <div style={{ background: 'var(--fc-answer-bg)', borderBottom: '1px solid var(--fc-answer-border)', color: 'var(--fc-answer-accent)', padding: '13px 18px', fontSize: '14.5px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Star size={16} /> {tr('Top 3 Khóa học bán chạy', 'Top 3 Selling Courses')}
          </div>
          <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th style={{ textAlign: 'left' }}>{tr('TÊN KHÓA HỌC', 'COURSE NAME')}</th><th>{tr('LƯỢT ĐĂNG KÝ', 'ENROLLED')}</th></tr>
            </thead>
            <tbody>
              {topCourses.length === 0 ? (
                <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{tr('Chưa có dữ liệu đăng ký khóa học', 'No course enrollment data yet')}</td></tr>
              ) : (
                topCourses.map((c) => (
                  <tr key={c.rank}>
                    <td>{c.rank}</td>
                    <td style={{ textAlign: 'left', fontWeight: 600 }}>{c.name}</td>
                    <td><span className="badge-pill badge-active">{c.students}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>

      {/* Platform-wide Module & Chapter Video Coverage Monitor */}
      <VideoCoverageMonitor courses={monitorCourses} classes={monitorClasses} showInstructor />
    </AdminShell>
  );
}

// 2. Admin Account List Management
