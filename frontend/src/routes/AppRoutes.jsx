import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RequireRole from './RequireRole';

import {
  LoginPage,
  RegisterPage,
  VerifyEmailPage,
  ForgotPasswordPage
} from '../pages/auth';

import {
  HomePage,
  PublicCoursesPage,
  PublicCourseDetailsPage,
  PublicClassesPage,
  PublicClassDetailsPage,
  FlashcardsPage
} from '../pages/public';

import {
  BlogListPage,
  PosterDetailsPage,
  MyPostersPage
} from '../pages/blog';

import {
  CheckoutPage,
  VNPaySandboxPage,
  EnrollmentSuccessPage,
  LessonAndQuizPlayerPage,
  ProfileSettingsPage,
  StudentDashboardPage,
  MyCoursesPage,
  MyClassesPage,
  MyClassDetailsPage,
  MyEnrollmentsPage
} from '../pages/student';

import {
<<<<<<< HEAD
  InstructorDashboardPage,
  InstructorCourseListPage,
  InstructorCourseDetailsPage,
  InstructorChapterDetailsPage,
  InstructorClassListPage,
  InstructorClassDetailsPage,
=======
  InstructorCourseListPage,
  InstructorChapterDetailsPage,
  InstructorClassListPage,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  InstructorClassStudentsPage
} from '../pages/instructor';

import {
  AdminDashboardPage,
  AdminAccountListPage,
  AdminCourseListPage,
  AdminClassListPage,
  AdminSettingListPage,
  AdminPosterListPage,
  AdminSecurityAuditPage
} from '../pages/admin';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Public & Guest Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/public-courses" element={<PublicCoursesPage />} />
      <Route path="/public-course-details/:id" element={<PublicCourseDetailsPage />} />
      <Route path="/public-classes" element={<PublicClassesPage />} />
      <Route path="/public-class-details/:id" element={<PublicClassDetailsPage />} />
      <Route path="/flashcards" element={<FlashcardsPage />} />

      {/* Blog Routes */}
      <Route path="/blog" element={<BlogListPage />} />
      <Route path="/poster-details/:id" element={<PosterDetailsPage />} />
      <Route
        path="/my-posters"
        element={
          <RequireRole minRole="Student">
            <MyPostersPage defaultTab="published" />
          </RequireRole>
        }
      />
      <Route
        path="/my-drafts"
        element={
          <RequireRole minRole="Student">
            <MyPostersPage defaultTab="drafts" />
          </RequireRole>
        }
      />
      <Route
        path="/create-poster"
        element={
          <RequireRole minRole="Student">
            <MyPostersPage defaultTab="create" />
          </RequireRole>
        }
      />

      {/* Student LMS Routes */}
      <Route path="/enrollment" element={<RequireRole minRole="Student"><CheckoutPage /></RequireRole>} />
      <Route path="/vnpay-sandbox" element={<RequireRole minRole="Student"><VNPaySandboxPage /></RequireRole>} />
      <Route path="/enrollment-success" element={<RequireRole minRole="Student"><EnrollmentSuccessPage /></RequireRole>} />
      <Route path="/learn/:courseId" element={<LessonAndQuizPlayerPage />} />
      <Route
        path="/profile"
        element={
          <RequireRole minRole="Student">
            <ProfileSettingsPage />
          </RequireRole>
        }
      />
      <Route
        path="/student-dashboard"
        element={
          <RequireRole minRole="Student">
            <StudentDashboardPage />
          </RequireRole>
        }
      />
      <Route
        path="/my-courses"
        element={
          <RequireRole minRole="Student">
            <MyCoursesPage />
          </RequireRole>
        }
      />
      <Route
        path="/my-classes"
        element={
          <RequireRole minRole="Student">
            <MyClassesPage />
          </RequireRole>
        }
      />
      <Route
        path="/my-class-details/:id"
        element={
          <RequireRole minRole="Student">
            <MyClassDetailsPage />
          </RequireRole>
        }
      />
      <Route
        path="/my-enrollments"
        element={
          <RequireRole minRole="Student">
            <MyEnrollmentsPage />
          </RequireRole>
        }
      />

      {/* Instructor CMS Routes */}
      <Route
<<<<<<< HEAD
        path="/instructor/dashboard"
        element={
          <RequireRole minRole="Instructor">
            <InstructorDashboardPage />
          </RequireRole>
        }
      />
      <Route
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        path="/instructor/courses"
        element={
          <RequireRole minRole="Instructor">
            <InstructorCourseListPage />
          </RequireRole>
        }
      />
      <Route
<<<<<<< HEAD
        path="/instructor/course/:courseId"
        element={
          <RequireRole minRole="Instructor">
            <InstructorCourseDetailsPage />
          </RequireRole>
        }
      />
      <Route
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        path="/instructor/chapter/:chapterId"
        element={
          <RequireRole minRole="Instructor">
            <InstructorChapterDetailsPage />
          </RequireRole>
        }
      />
      <Route
        path="/instructor/classes"
        element={
          <RequireRole minRole="Instructor">
            <InstructorClassListPage />
          </RequireRole>
        }
      />
      <Route
<<<<<<< HEAD
        path="/instructor/class/:classId"
        element={
          <RequireRole minRole="Instructor">
            <InstructorClassDetailsPage />
          </RequireRole>
        }
      />
      <Route
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        path="/instructor/class/:classId/students"
        element={
          <RequireRole minRole="Instructor">
            <InstructorClassStudentsPage />
          </RequireRole>
        }
      />

      {/* Admin Console Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <RequireRole minRole="Admin">
            <AdminDashboardPage />
          </RequireRole>
        }
      />
      <Route
        path="/admin/accounts"
        element={
          <RequireRole minRole="Admin">
            <AdminAccountListPage />
          </RequireRole>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <RequireRole minRole="Admin">
            <AdminCourseListPage />
          </RequireRole>
        }
      />
      <Route
        path="/admin/classes"
        element={
          <RequireRole minRole="Admin">
            <AdminClassListPage />
          </RequireRole>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <RequireRole minRole="Admin">
            <AdminSettingListPage />
          </RequireRole>
        }
      />
      <Route
        path="/admin/posters"
        element={
          <RequireRole minRole="Admin">
            <AdminPosterListPage />
          </RequireRole>
        }
      />
      <Route
        path="/admin/security"
        element={
          <RequireRole minRole="Admin">
            <AdminSecurityAuditPage />
          </RequireRole>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
