import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ConfirmProvider } from './context/ConfirmContext';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { StudentManagementPage } from './pages/StudentManagementPage';
import { TeacherManagementPage } from './pages/TeacherManagementPage';
import { ClassesSubjectsPage } from './pages/ClassesSubjectsPage';
import { AttendanceManagementPage } from './pages/AttendanceManagementPage';
import { AssignmentManagementPage } from './pages/AssignmentManagementPage';
import { AssignmentSubmissionPage } from './pages/AssignmentSubmissionPage';
import { StudyMaterialsPage } from './pages/StudyMaterialsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { TimetablePage } from './pages/TimetablePage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { AuditTrailPage } from './pages/AuditTrailPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ConfirmProvider>
          <AuthProvider>
            <DataProvider>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                {/* Student Routes */}
                <Route element={<ProtectedRoute allowedRoles={['student']} />}>
                  <Route element={<AppLayout />}>
                    <Route path="/student/dashboard" element={<StudentDashboard />} />
                  </Route>
                </Route>

                {/* Teacher Routes */}
                <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
                  <Route element={<AppLayout />}>
                    <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
                  </Route>
                </Route>

                {/* Admin Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                  <Route element={<AppLayout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/teachers" element={<TeacherManagementPage />} />
                  </Route>
                </Route>

                {/* Admin & Teacher Shared Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin', 'teacher']} />}>
                  <Route element={<AppLayout />}>
                    <Route path="/students" element={<StudentManagementPage />} />
                    <Route path="/classes" element={<ClassesSubjectsPage />} />
                    <Route path="/audit-trail" element={<AuditTrailPage />} />
                  </Route>
                </Route>

                {/* All Authenticated Active Roles */}
                <Route element={<ProtectedRoute allowedRoles={['admin', 'teacher', 'student']} />}>
                  <Route element={<AppLayout />}>
                    <Route path="/attendance" element={<AttendanceManagementPage />} />
                    <Route path="/assignments" element={<AssignmentManagementPage />} />
                    <Route path="/assignments/:assignmentId" element={<AssignmentSubmissionPage />} />
                    <Route path="/submissions" element={<AssignmentSubmissionPage />} />
                    <Route path="/materials" element={<StudyMaterialsPage />} />
                    <Route path="/announcements" element={<AnnouncementsPage />} />
                    <Route path="/timetable" element={<TimetablePage />} />
                    <Route path="/profile" element={<StudentProfilePage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                  </Route>
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </DataProvider>
          </AuthProvider>
        </ConfirmProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
