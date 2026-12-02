import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, Info, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PortalHeader } from '../components/layout/PortalHeader';
import { getDashboardPath } from '../components/layout/ProtectedRoute';

export function LoginPage() {
  const { currentUser, login, registerTeacher } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'onboarding'
  const [role, setRole] = useState('teacher'); // 'teacher' | 'admin' | 'student'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [qualification, setQualification] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (currentUser) {
    return <Navigate to={getDashboardPath(currentUser.role)} replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password, expectedRole: role });
      toast.success(`Welcome back, ${user.name}!`);
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOnboarding = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await registerTeacher({
        name: fullName,
        email,
        password,
        specialization,
        qualification,
      });
      toast.info('NGO Teacher Onboarding submitted! Awaiting Administrator approval.');
      navigate('/teacher/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Onboarding failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillAdmin = () => {
    setMode('login');
    setRole('admin');
    setEmail('admin@sparshsetu.org');
    setPassword('Admin@123');
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <PortalHeader />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
              {mode === 'onboarding' ? 'NGO Teacher Onboarding' : 'Coordinator & Teacher Login'}
            </h1>
            <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
              {mode === 'onboarding'
                ? 'Complete your registration to access the coordination database.'
                : 'Sign in with your Sparsh Setu credentials to open the Coordinator Panel.'}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-all ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('onboarding');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-all ${
                mode === 'onboarding' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              Teacher Onboarding
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="label-text">ASSIGNED PORTAL ROLE</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="input-field font-medium"
                >
                  <option value="teacher">NGO Educator / Teacher</option>
                  <option value="admin">NGO Administrator / Coordinator</option>
                  <option value="student">Student</option>
                </select>
              </div>

              <div>
                <label className="label-text">ACCOUNT EMAIL</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teacher@sparshsetu.org"
                  className="input-field"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="label-text">PASSWORD</label>
                  <Link
                    to="/forgot-password"
                    className="mb-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <p>
                  Your account email is validated against the local NGO registry and acts as your
                  permanent ID for evaluations and attendance logs.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? 'VERIFYING...' : 'SIGN IN & ACCESS PORTAL'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOnboarding} className="mt-5 space-y-4">
              <div>
                <label className="label-text">YOUR FULL NAME *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Lead Educator"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text">ASSIGNED PORTAL ROLE</label>
                <select disabled value="teacher" className="input-field font-medium">
                  <option value="teacher">NGO Educator / Teacher (Admin Approval Required)</option>
                </select>
              </div>

              <div>
                <label className="label-text">EMAIL ADDRESS *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="educator@sparshsetu.org"
                  className="input-field"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label-text">SPECIALIZATION</label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Math & Science"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">QUALIFICATION</label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g. B.Ed."
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-text">CREATE PASSWORD *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="input-field"
                />
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <p>
                  Your account email{' '}
                  <span className="font-semibold text-slate-800">
                    {email || 'educator@sparshsetu.org'}
                  </span>{' '}
                  will be registered for Admin verification before accessing attendance &amp; grades.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? 'SUBMITTING...' : 'COMPLETE REGISTRY & ACCESS PORTAL'}
              </button>
            </form>
          )}

          {/* Initial Admin Credentials Box */}
          <div className="mt-5 rounded-xl border border-blue-200/70 bg-blue-50/50 p-3.5 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <p className="font-bold text-slate-900">Initial Admin Access</p>
                <p className="mt-0.5">
                  Email: <code>admin@sparshsetu.org</code> • Password: <code>Admin@123</code>
                </p>
                <button
                  type="button"
                  onClick={fillAdmin}
                  className="mt-1 font-bold text-blue-600 hover:underline"
                >
                  Autofill Admin Credentials
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>Made with ❤️ by Sparsh Setu NGO.</p>
          <p className="font-mono text-[11px]">
            LocalStorage Engine: Active • Secured by Role-Based Rules
          </p>
        </div>
      </footer>
    </div>
  );
}
