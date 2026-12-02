import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Eye, EyeOff, GraduationCap, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { COMPANION_GUIDES } from '../services/storageDb';
import { PortalHeader } from '../components/layout/PortalHeader';
import { getDashboardPath } from '../components/layout/ProtectedRoute';

export function RegisterPage() {
  const { currentUser, registerStudent, registerTeacher } = useAuth();
  const { classes, settings } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    classId: '',
    age: '',
    school: '',
    guardianName: '',
    guardianPhone: '',
    address: '',
    companionId: 'panda',
    specialization: '',
    qualification: '',
  });

  if (currentUser) {
    return <Navigate to={getDashboardPath(currentUser.role)} replace />;
  }

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      if (role === 'student') {
        if (settings.allowStudentRegistration === false) {
          throw new Error('Student self-registration is currently disabled by the Administrator.');
        }
        const user = await registerStudent({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          classId: form.classId,
          age: form.age,
          school: form.school,
          guardianName: form.guardianName,
          guardianPhone: form.guardianPhone,
          address: form.address,
          companionId: form.companionId,
        });
        toast.success('Welcome to Student Castle! Account created.');
        navigate(getDashboardPath(user.role), { replace: true });
      } else {
        if (settings.allowTeacherRegistration === false) {
          throw new Error('Teacher registration is currently disabled by the Administrator.');
        }
        await registerTeacher({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          specialization: form.specialization,
          qualification: form.qualification,
        });
        toast.info('Teacher registration submitted! Awaiting Admin approval.');
        navigate('/teacher/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <PortalHeader />

      <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          <div className="text-center">
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              Create Your Account
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Join the Sparsh Setu learning community as a Student or Educator
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setRole('student');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-all ${
                role === 'student'
                  ? 'border-blue-600 bg-blue-50 text-slate-900 ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <GraduationCap className="h-4 w-4 text-blue-600" />
              Student Registration
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('teacher');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-all ${
                role === 'teacher'
                  ? 'border-blue-600 bg-blue-50 text-slate-900 ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="h-4 w-4 text-blue-600" />
              Teacher Registration
            </button>
          </div>

          {role === 'teacher' && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Teacher accounts require <strong>Administrator approval</strong> before accessing
                the Coordinator Panel.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. Sahil Singh"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@example.com"
                  className="input-field"
                />
              </div>
            </div>

            {role === 'student' ? (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="label-text">Grade / Batch</label>
                    <select
                      value={form.classId}
                      onChange={(e) => updateField('classId', e.target.value)}
                      className="input-field"
                    >
                      <option value="">Assign later</option>
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Age</label>
                    <input
                      type="number"
                      min={4}
                      max={30}
                      value={form.age}
                      onChange={(e) => updateField('age', e.target.value)}
                      placeholder="e.g. 15"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">School Name</label>
                    <input
                      type="text"
                      value={form.school}
                      onChange={(e) => updateField('school', e.target.value)}
                      placeholder="e.g. Govt High School"
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-text">Guardian Name</label>
                    <input
                      type="text"
                      value={form.guardianName}
                      onChange={(e) => updateField('guardianName', e.target.value)}
                      placeholder="Parent / Guardian name"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">Parent Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={form.guardianPhone}
                      onChange={(e) => updateField('guardianPhone', e.target.value)}
                      placeholder="Used for Student Castle entry"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="label-text">Choose Your Companion Guide</label>
                  <div className="flex flex-wrap gap-2">
                    {COMPANION_GUIDES.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => updateField('companionId', g.id)}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                          form.companionId === g.id
                            ? 'border-blue-600 bg-blue-50 text-slate-900'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        <span className="text-lg">{g.emoji}</span>
                        {g.shortName}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-text">Phone Number</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">Subject Specialization *</label>
                    <input
                      type="text"
                      required
                      value={form.specialization}
                      onChange={(e) => updateField('specialization', e.target.value)}
                      placeholder="e.g. Mathematics & Science"
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-text">Qualification / Background *</label>
                  <input
                    type="text"
                    required
                    value={form.qualification}
                    onChange={(e) => updateField('qualification', e.target.value)}
                    placeholder="e.g. B.Ed., M.Sc. or Volunteer Educator"
                    className="input-field"
                  />
                </div>
              </>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label-text">Confirm Password *</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  placeholder="Re-enter password"
                  className="input-field"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting
                ? 'Creating Account...'
                : role === 'student'
                  ? 'Enter My Student Castle'
                  : 'Submit Teacher Application'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
