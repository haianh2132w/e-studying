import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const CACHE_TTL_MS = 2 * 60 * 1000; // dashboard chấp nhận số liệu cũ tối đa 2 phút

@Injectable()
export class AdminDashboardService {
  private cache: { at: number; data: Record<string, unknown> } | null = null;

  constructor(private readonly prisma: PrismaService) { }

  async getDashboard() {
    if (this.cache && Date.now() - this.cache.at < CACHE_TTL_MS) {
      return { ...this.cache.data, cached: true };
    }
    const data = await this.compute();
    this.cache = { at: Date.now(), data };
    return { ...data, cached: false };
  }

  private async compute(): Promise<Record<string, unknown>> {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const startOf30Days = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const paymentsSince = startOf30Days < startOfYear ? startOf30Days : startOfYear;

    const [
      totalUsers,
      students,
      instructors,
      admins,
      activeCourses,
      activeClasses,
      revenueAll,
      revenue30,
      monthlyPayments,
      perCourse,
      topClassRows,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: { name: 'STUDENT' } } }),
      this.prisma.user.count({ where: { role: { name: 'INSTRUCTOR' } } }),
      this.prisma.user.count({ where: { role: { name: 'ADMIN' } } }),
      this.prisma.course.count({ where: { isActive: true } }),
      this.prisma.class.count({ where: { isActive: true } }),
      this.prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: 'SUCCESS' },
      }),
      this.prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: 'SUCCESS', paidAt: { gte: since } },
      }),
      this.prisma.payment.findMany({
        where: {
          status: 'SUCCESS',
          paidAt: { gte: paymentsSince },
        },
        select: { amount: true, paidAt: true },
      }),
      // Số đăng ký ACTIVE của từng khóa (số dòng = số khóa, nhỏ)
      this.prisma.enrollment.groupBy({
        by: ['courseId'],
        where: { courseId: { not: null }, status: 'ACTIVE' },
        _count: { _all: true },
      }),
      // Top 3 lớp: để database sắp xếp và cắt
      this.prisma.enrollment.groupBy({
        by: ['classId'],
        where: { classId: { not: null }, status: 'ACTIVE' },
        _count: { _all: true },
        orderBy: { _count: { classId: 'desc' } },
        take: 3,
      }),
    ]);

    // Lấy thông tin khóa một lần, dùng cho cả "top khóa" lẫn "top giảng viên"
    const courseIds = perCourse.map((p) => p.courseId as number);
    const courses = courseIds.length
      ? await this.prisma.course.findMany({
        where: { id: { in: courseIds } },
        select: {
          id: true,
          title: true,
          instructor: { select: { id: true, fullName: true } },
        },
      })
      : [];
    const courseMap = new Map(courses.map((c) => [c.id, c]));

    const topCourses = [...perCourse]
      .sort((a, b) => b._count._all - a._count._all)
      .slice(0, 3)
      .map((p) => ({
        id: p.courseId,
        title: courseMap.get(p.courseId as number)?.title ?? '',
        enrollments: p._count._all,
      }));

    // Top giảng viên: cộng số đăng ký của các khóa họ phụ trách
    const byInstructor = new Map<
      number,
      { id: number; fullName: string; enrollments: number }
    >();
    for (const p of perCourse) {
      const course = courseMap.get(p.courseId as number);
      if (!course) continue;
      const cur = byInstructor.get(course.instructor.id) ?? {
        id: course.instructor.id,
        fullName: course.instructor.fullName,
        enrollments: 0,
      };
      cur.enrollments += p._count._all;
      byInstructor.set(course.instructor.id, cur);
    }
    const topInstructors = [...byInstructor.values()]
      .sort((a, b) => b.enrollments - a.enrollments)
      .slice(0, 3);

    const classIds = topClassRows.map((p) => p.classId as number);
    const classes = classIds.length
      ? await this.prisma.class.findMany({
        where: { id: { in: classIds } },
        select: { id: true, title: true },
      })
      : [];
    const classMap = new Map(classes.map((c) => [c.id, c.title]));
    const topClasses = topClassRows.map((p) => ({
      id: p.classId,
      title: classMap.get(p.classId as number) ?? '',
      enrollments: p._count._all,
    }));

    const dayKey = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthTotals = new Array<number>(12).fill(0);
    const dailyTotals = new Map<string, number>();
    for (const p of monthlyPayments) {
      if (!p.paidAt) continue;
      const amt = Number(p.amount);
      if (p.paidAt >= startOfYear) {
        monthTotals[p.paidAt.getMonth()] += amt;
      }
      if (p.paidAt >= startOf30Days) {
        const key = dayKey(p.paidAt);
        dailyTotals.set(key, (dailyTotals.get(key) ?? 0) + amt);
      }
    }
    const dailyRevenue = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(startOf30Days);
      d.setDate(d.getDate() + i);
      const date = dayKey(d);
      return { date, amount: dailyTotals.get(date) ?? 0 };
    });

    return {
      users: { total: totalUsers, students, instructors, admins },
      activeCourses,
      activeClasses,
      // Decimal chuyển thành chuỗi để không mất độ chính xác
      revenue: {
        total: revenueAll._sum.amount?.toString() ?? '0',
        last30Days: revenue30._sum.amount?.toString() ?? '0',
      },
      monthlyRevenue: monthNames.map((month, idx) => ({ month, amount: monthTotals[idx] })),
      dailyRevenue,
      topCourses,
      topClasses,
      topInstructors,
      generatedAt: new Date().toISOString(),
    };
  }

  async getRevenue(yearParam?: number, monthParam?: number) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const year = yearParam ?? currentYear;
    const month = monthParam ?? (year === currentYear ? currentMonth : 12);

    const [range, payments] = await Promise.all([
      this.prisma.payment.aggregate({
        where: { status: 'SUCCESS', paidAt: { not: null } },
        _min: { paidAt: true },
        _max: { paidAt: true },
      }),
      this.prisma.payment.findMany({
        where: {
          status: 'SUCCESS',
          paidAt: {
            gte: new Date(year - 1, 11, 1),
            lt: new Date(year + 1, 0, 1),
          },
        },
        select: {
          amount: true,
          paidAt: true,
          method: true,
          enrollment: {
            select: {
              courseId: true,
              classId: true,
              course: { select: { title: true } },
              class: { select: { title: true } },
            },
          },
        },
      }),
    ]);

    const minYear = Math.min(range._min.paidAt?.getFullYear() ?? currentYear, currentYear - 1);
    const maxYear = Math.max(range._max.paidAt?.getFullYear() ?? currentYear, currentYear);
    const availableYears: number[] = [];
    for (let y = maxYear; y >= minYear; y -= 1) {
      availableYears.push(y);
    }

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const daysInMonth = new Date(year, month, 0).getDate();
    const monthTotals = Array.from<number>({ length: 12 }).fill(0);
    const monthOrders = Array.from<number>({ length: 12 }).fill(0);
    const dailyTotals = Array.from<number>({ length: daysInMonth }).fill(0);
    const dailyOrders = Array.from<number>({ length: daysInMonth }).fill(0);
    const byMethod: Record<string, number> = { QR: 0, PAYPAL: 0, VNPAY: 0, FREE: 0 };
    const itemMap = new Map<
      string,
      { type: 'course' | 'class'; id: number; title: string; revenue: number; orders: number }
    >();
    let prevDecRevenue = 0;

    for (const p of payments) {
      if (!p.paidAt) continue;
      const amt = Number(p.amount);
      const pYear = p.paidAt.getFullYear();
      const pMonthIdx = p.paidAt.getMonth();

      if (pYear === year - 1 && pMonthIdx === 11) {
        prevDecRevenue += amt;
        continue;
      }
      if (pYear !== year) continue;

      monthTotals[pMonthIdx] += amt;
      monthOrders[pMonthIdx] += 1;

      if (pMonthIdx + 1 === month) {
        const dayIdx = p.paidAt.getDate() - 1;
        if (dayIdx >= 0 && dayIdx < daysInMonth) {
          dailyTotals[dayIdx] += amt;
          dailyOrders[dayIdx] += 1;
        }
        byMethod[p.method] = (byMethod[p.method] ?? 0) + amt;

        const enr = p.enrollment;
        if (enr.courseId !== null) {
          const key = `course:${enr.courseId}`;
          const cur = itemMap.get(key) ?? {
            type: 'course',
            id: enr.courseId,
            title: enr.course?.title ?? '',
            revenue: 0,
            orders: 0,
          };
          cur.revenue += amt;
          cur.orders += 1;
          itemMap.set(key, cur);
        } else if (enr.classId !== null) {
          const key = `class:${enr.classId}`;
          const cur = itemMap.get(key) ?? {
            type: 'class',
            id: enr.classId,
            title: enr.class?.title ?? '',
            revenue: 0,
            orders: 0,
          };
          cur.revenue += amt;
          cur.orders += 1;
          itemMap.set(key, cur);
        }
      }
    }

    const calcGrowthPct = (cur: number, prev: number): number | null => {
      if (prev <= 0) return null;
      return Math.round(((cur - prev) / prev) * 1000) / 10;
    };

    const yearTotal = monthTotals.reduce((a, b) => a + b, 0);
    const yearOrders = monthOrders.reduce((a, b) => a + b, 0);
    const selectedRev = monthTotals[month - 1] ?? 0;
    const selectedOrders = monthOrders[month - 1] ?? 0;
    const selectedPrevRev = month === 1 ? prevDecRevenue : (monthTotals[month - 2] ?? 0);
    const topItems = [...itemMap.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      year,
      month,
      availableYears,
      yearTotal,
      yearOrders,
      monthly: Array.from({ length: 12 }, (_, idx) => {
        const rev = monthTotals[idx];
        const prevRev = idx === 0 ? prevDecRevenue : monthTotals[idx - 1];
        return {
          year,
          month: idx + 1,
          label: monthNames[idx],
          revenue: rev,
          orders: monthOrders[idx],
          prevRevenue: prevRev,
          growthPct: calcGrowthPct(rev, prevRev),
        };
      }),
      selectedMonth: {
        year,
        month,
        revenue: selectedRev,
        orders: selectedOrders,
        prevRevenue: selectedPrevRev,
        growthPct: calcGrowthPct(selectedRev, selectedPrevRev),
        daily: Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          return { date, day, revenue: dailyTotals[i], orders: dailyOrders[i] };
        }),
        byMethod,
        topItems,
      },
    };
  }
}
