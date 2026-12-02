import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Clock, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { BrandLogo } from '../ui/BrandLogo';

export function getDashboardPath(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'teacher') return '/teacher/dashboard';
  return '/student/dashboard';
}

export function ProtectedRoute({ allowedRoles }) {
  const { currentUser, loading, logout } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading Sparsh Setu Portal..." />;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.status === 'pending') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <div className="mb-6 flex justify-center">
            <BrandLogo />
          </div>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Clock className="h-7 w-7" />
          </div>
          <h1 className="font-display text-xl font-bold text-navy-900">
            Teacher Account Pending Approval
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Thank you for registering with Sparsh Setu, <span className="font-semibold">{currentUser.name}</span>.
            Your educator account is currently awaiting verification and approval by an Administrator.
          </p>
          <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-left text-xs text-slate-600">
            <p>
              <span className="font-semibold text-navy-900">Email:</span> {currentUser.email}
            </p>
            <p className="mt-1">
              <span className="font-semibold text-navy-900">Status:</span> Pending Review
            </p>
          </div>
          <button type="button" onClick={logout} className="btn-secondary mt-6 w-full">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (currentUser.status === 'suspended') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="font-display text-xl font-bold text-navy-900">Account Suspended</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Your account access has been paused. Please contact the Sparsh Setu Administrator for assistance.
          </p>
          <button type="button" onClick={logout} className="btn-secondary mt-6 w-full">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getDashboardPath(currentUser.role)} replace />;
  }

  return <Outlet />;
}
