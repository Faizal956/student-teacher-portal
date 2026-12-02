import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PortalHeader } from '../components/layout/PortalHeader';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await resetPassword({ email, newPassword });
      setDone(true);
      toast.success('Password updated successfully!');
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <PortalHeader />
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          {done ? (
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="font-display text-xl font-bold text-slate-900">Password Updated</h1>
              <p className="mt-2 text-sm text-slate-600">
                Your password for <span className="font-semibold">{email}</span> has been reset.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-6 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="text-center">
                <h1 className="font-display text-2xl font-extrabold text-slate-900">
                  Reset Password
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                  Enter your registered email and choose a new password
                </p>
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="label-text">Registered Email</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@sparshsetu.org"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-text">New Password</label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-text">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="input-field"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                >
                  Reset Password
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
