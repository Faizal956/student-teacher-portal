import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, LogOut } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/formatters';

export function PortalHeader() {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isTeacherArea =
    location.pathname.startsWith('/teacher') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/register') ||
    location.pathname.startsWith('/students') ||
    location.pathname.startsWith('/teachers') ||
    location.pathname.startsWith('/classes') ||
    location.pathname.startsWith('/attendance') ||
    location.pathname.startsWith('/assignments') ||
    location.pathname.startsWith('/submissions') ||
    location.pathname.startsWith('/materials') ||
    location.pathname.startsWith('/announcements') ||
    location.pathname.startsWith('/timetable') ||
    location.pathname.startsWith('/settings');

  // When a student is logged in, highlight Student Portal unless they're viewing Teacher Panel explicitly
  const activeTab =
    currentUser?.role === 'student' && !location.pathname.startsWith('/login')
      ? 'student'
      : currentUser && (currentUser.role === 'teacher' || currentUser.role === 'admin')
        ? location.pathname === '/' || location.pathname.startsWith('/student')
          ? 'student'
          : 'teacher'
        : isTeacherArea
          ? 'teacher'
          : 'student';

  const handleSwitchPortal = (target) => {
    if (target === 'student') {
      if (currentUser?.role === 'student') {
        navigate('/student/dashboard');
      } else {
        navigate('/');
      }
    } else {
      if (currentUser?.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (currentUser?.role === 'teacher') {
        navigate('/teacher/dashboard');
      } else {
        navigate('/login');
      }
    }
  };

  const handleLogout = () => {
    const wasStudent = currentUser?.role === 'student';
    logout();
    navigate(wasStudent ? '/' : '/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to={currentUser ? (currentUser.role === 'student' ? '/student/dashboard' : currentUser.role === 'admin' ? '/admin/dashboard' : '/teacher/dashboard') : '/'}>
          <BrandLogo />
        </Link>

        <div className="flex items-center gap-3">
          {/* Segmented Portal Switcher matching all 4 screenshots */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            <button
              type="button"
              onClick={() => handleSwitchPortal('student')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:px-4 ${
                activeTab === 'student'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student Portal
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPortal('teacher')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:px-4 ${
                activeTab === 'teacher'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Teacher Panel
            </button>
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 text-left"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
                  {getInitials(currentUser.name)}
                </span>
                <span className="hidden sm:block">
                  <span className="block text-xs font-bold leading-tight text-slate-900">
                    {currentUser.name}
                  </span>
                  <span className="block text-[11px] capitalize leading-tight text-slate-500">
                    {currentUser.role}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="ml-1 rounded-lg border border-slate-200 p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 sm:px-4"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Teacher Login</span>
              <span className="sm:hidden">Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
