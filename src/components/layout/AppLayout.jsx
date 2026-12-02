import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  FileCheck2,
  FolderOpen,
  GraduationCap,
  Home,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  UserCircle,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PortalHeader } from './PortalHeader';

export function AppLayout() {
  const { currentUser } = useAuth();
  const { teachers } = useData();

  if (!currentUser) return null;

  const isStudent = currentUser.role === 'student';
  const isAdmin = currentUser.role === 'admin';
  const pendingTeachersCount = teachers.filter((t) => t.status === 'pending').length;

  const coordinatorTabs = [
    {
      to: isAdmin ? '/admin/dashboard' : '/teacher/dashboard',
      label: 'OVERVIEW',
      icon: TrendingUp,
    },
    { to: '/students', label: 'STUDENTS', icon: Users },
    ...(isAdmin
      ? [
          {
            to: '/teachers',
            label: 'TEACHERS',
            icon: UserCheck,
            badge: pendingTeachersCount > 0 ? pendingTeachersCount : null,
          },
        ]
      : []),
    { to: '/classes', label: 'CLASSES', icon: GraduationCap },
    { to: '/attendance', label: 'ATTENDANCE', icon: Calendar },
    { to: '/materials', label: 'STUDY MATERIALS', icon: BookOpen },
    { to: '/submissions', label: 'PROGRESS REPORTS', icon: Award },
    { to: '/assignments', label: 'HOMEWORK ASSIGNMENTS', icon: ClipboardCheck },
    { to: '/timetable', label: 'TIMETABLE', icon: CheckSquare },
    { to: '/announcements', label: 'ANNOUNCEMENTS', icon: Bell },
    { to: '/audit-trail', label: 'AUDIT TRAIL', icon: ShieldCheck },
    { to: '/settings', label: 'SETTINGS', icon: Settings },
  ];

  const studentTabs = [
    { to: '/student/dashboard', label: 'Castle Home', icon: Home },
    { to: '/assignments', label: 'Homework', icon: ClipboardCheck },
    { to: '/submissions', label: 'Grades & Badges', icon: FileCheck2 },
    { to: '/materials', label: 'Study Materials', icon: FolderOpen },
    { to: '/attendance', label: 'Attendance', icon: CheckSquare },
    { to: '/timetable', label: 'Timetable', icon: Calendar },
    { to: '/announcements', label: 'Announcements', icon: Bell },
    { to: '/profile', label: 'My Profile', icon: UserCircle },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <PortalHeader />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {isStudent ? (
          <nav
            aria-label="Student Navigation"
            className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-slate-900 bg-white p-2 shadow-[0_3px_0_#0f172a]"
          >
            {studentTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </NavLink>
              );
            })}
          </nav>
        ) : (
          /* Coordinator Panel Top Card matching Reference Image 1 */
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="shrink-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    COORDINATOR PANEL
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    ACTIVE DATABASE ACCESS
                  </span>
                </div>
                <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Welcome, {currentUser.name}
                </h1>
                <p className="mt-1.5 text-xs text-slate-500">
                  Role:{' '}
                  <span className="font-semibold capitalize text-slate-800">
                    {currentUser.role}
                  </span>{' '}
                  | Connected as{' '}
                  <span className="font-semibold text-slate-800">{currentUser.email}</span>
                </p>
              </div>

              <nav
                aria-label="Coordinator Panel Navigation"
                className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-2 lg:max-w-3xl"
              >
                {coordinatorTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <NavLink
                      key={tab.to}
                      to={tab.to}
                      className={({ isActive }) =>
                        `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold tracking-wide transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-white hover:text-slate-900'
                        }`
                      }
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tab.label}</span>
                      {tab.badge ? (
                        <span className="ml-0.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                          {tab.badge}
                        </span>
                      ) : null}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </section>
        )}

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
