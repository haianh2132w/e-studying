import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  BookOpen,
  Layers,
  Tag,
  FileText,
  ShieldAlert,
  LifeBuoy,
  GraduationCap
} from 'lucide-react';
import PublicLayout from './PublicLayout';
import { useLanguage } from '../../context/LanguageContext';

export default function AdminShell({ children }) {
  const { tr } = useLanguage();

  const sections = [
    {
      label: tr('Tổng quan', 'Overview'),
      items: [
        { to: '/admin/dashboard', label: tr('Bảng điều khiển', 'Dashboard'), icon: <TrendingUp size={16} /> }
      ]
    },
    {
      label: tr('Đào tạo & Nội dung', 'Catalog & Content'),
      items: [
        { to: '/admin/courses', label: tr('Khóa học', 'Courses'), icon: <BookOpen size={16} /> },
        { to: '/admin/course-students', label: tr('Học viên khóa học', 'Course Students'), icon: <GraduationCap size={16} /> },
        { to: '/admin/classes', label: tr('Lớp học', 'Classes'), icon: <Layers size={16} /> },
        { to: '/admin/settings', label: tr('Danh mục', 'Categories'), icon: <Tag size={16} /> },
        { to: '/admin/posters', label: tr('Bài viết', 'Posts'), icon: <FileText size={16} /> }
      ]
    },
    {
      label: tr('Hệ thống', 'System'),
      items: [
        { to: '/admin/accounts', label: tr('Tài khoản', 'Accounts'), icon: <Users size={16} /> },
        { to: '/admin/support', label: tr('Hỗ trợ người dùng', 'Support Requests'), icon: <LifeBuoy size={16} /> },
        { to: '/admin/security', label: tr('Bảo mật & Nhật ký', 'Security & Audit'), icon: <ShieldAlert size={16} /> }
      ]
    }
  ];

  return (
    <PublicLayout>
      <div className="container-main">
        <div className="admin-workspace">
          {/* Grouped, calm navigation rail inside website container */}
          <aside className="card admin-rail" aria-label="Admin navigation">
            {sections.map((sec) => (
              <div key={sec.label} className="admin-rail-group">
                <div className="admin-rail-label">{sec.label}</div>
                {sec.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `admin-rail-link ${isActive ? 'active' : ''}`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </aside>

          {/* Main Admin Panel */}
          <div className="admin-content">{children}</div>
        </div>
      </div>
    </PublicLayout>
  );
}
