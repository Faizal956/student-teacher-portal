import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Phone, Sparkles, User, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { COMPANION_GUIDES } from '../services/storageDb';
import { PortalHeader } from '../components/layout/PortalHeader';
import { getDashboardPath } from '../components/layout/ProtectedRoute';

export function LandingPage() {
  const { currentUser, loginStudentCastle, login } = useAuth();
  const { students } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [selectedGuideId, setSelectedGuideId] = useState('panda');
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [entryMode, setEntryMode] = useState('castle'); // 'castle' | 'email'
  const [fullName, setFullName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (currentUser && currentUser.status === 'active') {
    return <Navigate to={getDashboardPath(currentUser.role)} replace />;
  }

  const activeGuide =
    COMPANION_GUIDES.find((g) => g.id === selectedGuideId) || COMPANION_GUIDES[0];

  const handleCompanionClick = () => {
    setQuoteIdx((prev) => (prev + 1) % activeGuide.quotes.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (entryMode === 'castle') {
        const user = await loginStudentCastle({
          fullName,
          parentPhone,
          companionId: selectedGuideId,
        });
        toast.success(`Welcome to your Castle, ${user.name}!`);
        navigate('/student/dashboard', { replace: true });
      } else {
        const user = await login({ email, password, expectedRole: 'student' });
        toast.success(`Welcome back, ${user.name}!`);
        navigate('/student/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Unable to enter Student Castle.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F8FAFC] text-slate-900">
      <PortalHeader />

      {/* Soft animated playground backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute left-[7%] top-28 h-28 w-28 rounded-full bg-sky-100/70 blur-sm animate-soft-orbit" />
        <div className="absolute right-[8%] top-36 h-36 w-36 rounded-full bg-amber-100/70 blur-sm animate-soft-orbit" style={{ animationDelay: '1.2s' }} />
        <div className="absolute bottom-24 left-[12%] h-44 w-44 rounded-full bg-rose-100/60 blur-md animate-soft-orbit" style={{ animationDelay: '2.1s' }} />

        <div className="absolute left-[-4rem] top-40 h-12 w-32 animate-cloud-drift opacity-60">
          <span className="absolute bottom-0 h-8 w-20 rounded-full bg-white shadow-[15px_-12px_0_7px_white]" />
        </div>
        <div className="absolute right-[-3rem] top-52 h-12 w-32 animate-cloud-drift-reverse opacity-60" style={{ animationDelay: '2s' }}>
          <span className="absolute bottom-0 h-8 w-20 rounded-full bg-white shadow-[15px_-12px_0_7px_white]" />
        </div>

        <span className="absolute left-[20%] top-24 text-lg text-amber-300 animate-twinkle">✦</span>
        <span className="absolute left-[27%] top-52 text-sm text-sky-400 animate-twinkle" style={{ animationDelay: '0.7s' }}>●</span>
        <span className="absolute right-[24%] top-28 text-xl text-rose-300 animate-twinkle" style={{ animationDelay: '1.4s' }}>✦</span>
        <span className="absolute right-[18%] top-64 text-sm text-violet-300 animate-twinkle" style={{ animationDelay: '0.3s' }}>●</span>

        <div className="absolute left-[5%] bottom-16 hidden items-end sm:flex">
          <div className="h-14 w-14 rounded-t-full border-[10px] border-b-0 border-sky-300/70" />
          <div className="h-14 w-14 -ml-7 rounded-t-full border-[10px] border-b-0 border-amber-300/70" />
          <div className="h-14 w-14 -ml-7 rounded-t-full border-[10px] border-b-0 border-rose-300/70" />
        </div>
      </div>

      {/* Decorative Animated Floating Stickers matching Reference Image 4 */}
      <div className="pointer-events-none fixed inset-x-0 top-24 z-0 hidden justify-between px-8 lg:flex xl:px-16">
        <div className="flex flex-col gap-16 text-4xl opacity-90">
          <span className="inline-block translate-x-4 animate-float-slow">🦕</span>
          <span
            className="inline-block translate-x-28 -translate-y-8 text-2xl animate-float-drift"
            style={{ animationDelay: '0.4s' }}
          >
            🐝
          </span>
          <span
            className="inline-block translate-x-6 animate-wiggle-gentle"
            style={{ animationDelay: '0.8s' }}
          >
            🍎
          </span>
          <span
            className="inline-block translate-x-2 animate-bounce-gentle"
            style={{ animationDelay: '1.1s' }}
          >
            🐸
          </span>
          <span
            className="inline-block translate-x-8 rotate-12 text-3xl animate-float-drift"
            style={{ animationDelay: '0.6s' }}
          >
            ✏️
          </span>
          <span
            className="inline-block translate-x-4 animate-float-slow"
            style={{ animationDelay: '1.4s' }}
          >
            🧸
          </span>
        </div>
        <div className="flex flex-col items-end gap-16 text-4xl opacity-90">
          <span
            className="inline-block -translate-x-6 animate-float-drift"
            style={{ animationDelay: '0.3s' }}
          >
            🦄
          </span>
          <span
            className="inline-block -translate-x-2 animate-bounce-gentle"
            style={{ animationDelay: '0.7s' }}
          >
            🚀
          </span>
          <span
            className="inline-block -translate-x-10 text-3xl animate-float-slow"
            style={{ animationDelay: '1.2s' }}
          >
            🫧
          </span>
          <span
            className="inline-block -translate-x-6 text-3xl animate-wiggle-gentle"
            style={{ animationDelay: '0.5s' }}
          >
            🪄
          </span>
          <span
            className="inline-block -translate-x-12 text-3xl animate-bounce-gentle"
            style={{ animationDelay: '1.5s' }}
          >
            👾
          </span>
          <span
            className="inline-block -translate-x-6 animate-float-slow"
            style={{ animationDelay: '0.9s' }}
          >
            🐳
          </span>
        </div>
      </div>

      <main className="relative z-10 mx-auto max-w-3xl px-4 pb-16 pt-10 text-center sm:px-6">
        <h1 className="animate-title-in font-display bg-gradient-to-r from-pink-500 via-fuchsia-500 to-rose-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
          My Student Castle! <span className="inline-block text-rose-400 animate-twinkle">✨</span>
        </h1>
        <p className="animate-copy-in mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
          Hi kids! Welcome to your digital learning playground. Search below to find your magic
          homework worksheets 📚, golden star badges 🏆, and shiny attendance stamps!
        </p>

        {/* Choose Your Guide Pill */}
        <div className="animate-guide-in mt-7 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-sky-200 bg-sky-50/90 px-5 py-2.5 shadow-sm backdrop-blur-sm">
          <span className="text-xs font-extrabold uppercase tracking-wider text-sky-900">
            CHOOSE YOUR GUIDE! 🐾
          </span>
          <div className="flex items-center gap-2">
            {COMPANION_GUIDES.map((guide) => {
              const selected = guide.id === selectedGuideId;
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => {
                    setSelectedGuideId(guide.id);
                    setQuoteIdx(0);
                  }}
                  title={guide.name}
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-2xl transition-transform hover:scale-110 ${
                    guide.bgClass
                  } ${
                    selected
                      ? 'ring-2 ring-amber-400 ring-offset-2 scale-105'
                      : 'border border-slate-200 opacity-85 hover:opacity-100'
                  }`}
                >
                  <span className={selected ? 'inline-block animate-bounce-gentle' : ''}>
                    {guide.emoji}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Neo-Brutalist Student Castle Card */}
        <div className="animate-card-in mx-auto mt-7 max-w-md overflow-hidden rounded-3xl border-[2.5px] border-slate-900 bg-white text-left shadow-[0_7px_0_#0f172a]">
          {/* Sky Blue Interactive Companion Top */}
          <div className="relative bg-gradient-to-b from-sky-400 to-sky-500 px-6 pb-6 pt-6 text-center">
            <span className="absolute left-5 top-4 text-xl animate-twinkle">✨</span>
            <span
              className="absolute right-5 top-4 text-xl animate-twinkle"
              style={{ animationDelay: '0.8s' }}
            >
              ⭐
            </span>

            <div className="relative mx-auto inline-block">
              <button
                type="button"
                onClick={handleCompanionClick}
                className="flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-white bg-white text-5xl shadow-md transition-transform hover:scale-105 active:scale-95"
              >
                <span className="inline-block animate-bounce-gentle">{activeGuide.emoji}</span>
              </button>
              <button
                type="button"
                onClick={handleCompanionClick}
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-slate-900 bg-amber-300 px-3 py-0.5 text-[11px] font-extrabold text-slate-900 shadow-sm transition-transform hover:scale-105"
              >
                🐾 Click me!
              </button>
            </div>

            {/* Speech Bubble */}
            <div className="relative mt-6 rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-center shadow-sm">
              <p className="text-xs font-semibold leading-relaxed text-slate-800 sm:text-sm">
                {quoteIdx === 0
                  ? `"Hello, buddy! I am `
                  : '"'}
                {quoteIdx === 0 && (
                  <span className="font-bold text-pink-600">{activeGuide.name}</span>
                )}
                {quoteIdx === 0
                  ? `, your school guide! Enter your full name & parent's number to jump into school! 🚀"`
                  : `${activeGuide.quotes[quoteIdx]}`}
              </p>
            </div>
          </div>

          {/* Form Section */}
          <div className="p-6">
            {/* Entry Mode Switcher */}
            <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setEntryMode('castle');
                  setError('');
                }}
                className={`rounded-lg py-1.5 text-xs font-bold transition-colors ${
                  entryMode === 'castle'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Name &amp; Phone Entry
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntryMode('email');
                  setError('');
                }}
                className={`rounded-lg py-1.5 text-xs font-bold transition-colors ${
                  entryMode === 'email'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Email &amp; Password
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border-2 border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {entryMode === 'castle' ? (
                <>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                      <span>👤</span> WRITE YOUR FULL NAME:
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-sky-500" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Sahil Singh"
                        className="w-full rounded-xl border-2 border-slate-900 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                      <span>📞</span> PARENT&apos;S PHONE NUMBER:
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-emerald-600" />
                      <input
                        type="tel"
                        required
                        value={parentPhone}
                        onChange={(e) => setParentPhone(e.target.value)}
                        placeholder="e.g. 9145473333"
                        className="w-full rounded-xl border-2 border-slate-900 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-800">
                      STUDENT EMAIL
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@sparshsetu.org"
                      className="w-full rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-800">
                      PASSWORD
                    </label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full rounded-xl border-2 border-slate-900 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-blue-600 py-3 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_3px_0_#0f172a] transition-all hover:bg-blue-700 active:translate-y-0.5 active:shadow-none disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {submitting ? 'Opening Castle...' : 'Jump Into My Castle'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {students.length === 0 && (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-center text-xs font-medium text-amber-800">
                No students enrolled yet! Register below or sign in to{' '}
                <Link to="/login" className="font-bold underline">
                  Teacher Panel
                </Link>{' '}
                to enroll students or load sample NGO data.
              </p>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 font-bold text-blue-600 hover:text-blue-700"
              >
                <UserPlus className="h-3.5 w-3.5" />
                New Student? Register Here
              </Link>
              <Link to="/forgot-password" className="font-semibold text-slate-500 hover:text-slate-800">
                Reset Password
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
