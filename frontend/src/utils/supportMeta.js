import { Clock, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

export const SUPPORT_CATEGORIES = [
  { value: 'TECHNICAL', vi: 'Lỗi kỹ thuật', en: 'Technical Issue' },
  { value: 'PAYMENT', vi: 'Thanh toán & Đăng ký', en: 'Payment & Enrollment' },
  { value: 'COURSE', vi: 'Nội dung khóa học / lớp học', en: 'Course / Class Content' },
  { value: 'ACCOUNT', vi: 'Tài khoản & Đăng nhập', en: 'Account & Login' },
  { value: 'OTHER', vi: 'Khác', en: 'Other' },
];

export const SUPPORT_STATUS_META = {
  OPEN: {
    vi: 'Chờ xử lý',
    en: 'Open',
    bg: '#eff6ff',
    color: '#1d4ed8',
    border: '#bfdbfe',
    dot: '#2563eb',
    icon: Clock,
  },
  IN_PROGRESS: {
    vi: 'Đang xử lý',
    en: 'In Progress',
    bg: '#fffbeb',
    color: '#b45309',
    border: '#fde68a',
    dot: '#d97706',
    icon: AlertCircle,
  },
  RESOLVED: {
    vi: 'Đã giải quyết',
    en: 'Resolved',
    bg: '#f0fdf4',
    color: '#15803d',
    border: '#bbf7d0',
    dot: '#16a34a',
    icon: CheckCircle2,
  },
  REJECTED: {
    vi: 'Từ chối',
    en: 'Rejected',
    bg: '#fef2f2',
    color: '#b91c1c',
    border: '#fecaca',
    dot: '#dc2626',
    icon: XCircle,
  },
};
