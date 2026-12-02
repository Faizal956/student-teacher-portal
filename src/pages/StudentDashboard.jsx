import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  Calculator,
  Calendar,
  CalendarCheck,
  ClipboardCheck,
  Lock,
  LogOut,
  Phone,
  School,
  Sparkles,
  Trophy,
  Unlock,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { ACHIEVEMENT_BADGES, COMPANION_GUIDES } from '../services/storageDb';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate, formatTime12, getTodayDayName, isOverdue } from '../utils/formatters';

const BADGE_ICONS = {
  BookOpen,
  Calculator,
  CalendarCheck,
  ClipboardCheck,
  Award,
};

export function StudentDashboard() {
  const { currentUser, updateOwnProfile, logout } = useAuth();
  const { classes, subjects, attendance, assignments, submissions, announcements, timetable } =
    useData();
  const navigate = useNavigate();
  const [quoteIndex, setQuoteIndex] = useState(0);

  const myClass = classes.find((c) => c.id === currentUser.classId);
  const mySubjects = currentUser.classId
    ? subjects.filter((s) => s.classId === currentUser.classId)
    : [];

  const myAttendance = attendance.filter((a) => a.studentId === currentUser.id);
  const presentCount = myAttendance.filter(
    (a) => a.status === 'present' || a.status === 'late'
  ).length;
  const attendancePct =
    myAttendance.length > 0 ? Math.round((presentCount / myAttendance.length) * 100) : 0;

  const myAssignments = currentUser.classId
    ? assignments.filter((a) => a.classId === currentUser.classId)
    : [];
  const mySubmissions = submissions.filter((s) => s.studentId === currentUser.id);
  const submittedIds = new Set(mySubmissions.map((s) => s.assignmentId));

  const pendingAssignments = myAssignments.filter(
    (a) => a.status !== 'closed' && !submittedIds.has(a.id)
  );
  const gradedSubmissions = mySubmissions.filter((s) => s.status === 'graded' && s.maxMarks > 0);
  const avgScore =
    gradedSubmissions.length > 0
      ? Math.round(
          gradedSubmissions.reduce((acc, s) => acc + (s.marks / s.maxMarks) * 100, 0) /
            gradedSubmissions.length
        )
      : null;

  // Compute real earned achievement badges
  const awardedSet = new Set(currentUser.awardedBadges || []);
  const badgeStatus = {
    reading_master: awardedSet.has('reading_master') || mySubmissions.length >= 1,
    math_whiz:
      awardedSet.has('math_whiz') ||
      gradedSubmissions.some((s) => (s.marks / s.maxMarks) * 100 >= 80),
    attendance_star:
      awardedSet.has('attendance_star') || (myAttendance.length > 0 && attendancePct >= 85),
    homework_hero: awardedSet.has('homework_hero') || mySubmissions.length >= 2,
    super_helper: awardedSet.has('super_helper') || (avgScore !== null && avgScore >= 90),
  };
  const earnedCount = Object.values(badgeStatus).filter(Boolean).length;
  const level = Math.max(1, 1 + earnedCount);

  const letterGrade =
    avgScore === null
      ? '—'
      : avgScore >= 90
        ? 'A+'
        : avgScore >= 80
          ? 'A'
          : avgScore >= 70
            ? 'B+'
            : avgScore >= 60
              ? 'B'
              : 'C';

  const activeGuide =
    COMPANION_GUIDES.find((g) => g.id === (currentUser.companionId || 'panda')) ||
    COMPANION_GUIDES[0];

  const handleSelectCompanion = async (guideId) => {
    setQuoteIndex(0);
    await updateOwnProfile({ companionId: guideId });
  };

  const chartData = gradedSubmissions.slice(0, 6).map((s) => ({
    name: s.subjectName || s.assignmentTitle.slice(0, 12),
    score: Math.round((s.marks / s.maxMarks) * 100),
  }));

  const relevantAnnouncements = announcements
    .filter(
      (ann) =>
        ann.audience === 'all' ||
        ann.audience === 'students' ||
        (ann.audience === 'class' && ann.classId === currentUser.classId)
    )
    .slice(0, 3);

  const todayName = getTodayDayName();
  const myTimetable = currentUser.classId
    ? timetable.filter((t) => t.classId === currentUser.classId)
    : [];
  const todaysClasses = myTimetable
    .filter((t) => t.dayOfWeek === todayName)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const upcomingClasses = todaysClasses.length > 0 ? todaysClasses : myTimetable.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Hero Student Banner matching Reference Image 2 */}
      <section className="rounded-3xl border-2 border-slate-900 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 p-5 text-white shadow-[0_6px_0_#0f172a] sm:p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          {/* Left Identity */}
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="relative shrink-0 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-white bg-white text-4xl shadow-md">
                <span className="inline-block animate-bounce-gentle">{activeGuide.emoji}</span>
              </div>
              <span className=" -mt-2 inline-block rounded-full border-2 border-slate-900 bg-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-900">
                LEVEL {level} 👑
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-xl border-2 border-slate-900 bg-white px-4 py-1 font-display text-xl font-extrabold text-slate-900 shadow-sm sm:text-2xl">
                  {currentUser.name}
                </span>
                <span className="rounded-full border-2 border-slate-900 bg-pink-500 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                  ★ SUPER HERO STUDENT
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-800">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/80 bg-white px-3 py-1">
                  🎓 Grade: {myClass ? myClass.name : 'Unassigned'}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/80 bg-white px-3 py-1">
                  <School className="h-3.5 w-3.5 text-pink-600" />
                  School: {currentUser.school || 'Sparsh Setu Center'}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/80 bg-white px-3 py-1">
                  <Phone className="h-3.5 w-3.5 text-emerald-600" />
                  Parent Contact: {currentUser.guardianPhone || currentUser.phone || 'Not set'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Companion Picker & Quick Stats */}
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <div className="rounded-2xl border-2 border-slate-900 bg-white px-3.5 py-2 text-center shadow-sm">
              <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-pink-600">
                😊 CHANGE COMPANION GUIDE! 👇
              </p>
              <div className="flex items-center justify-center gap-2">
                {COMPANION_GUIDES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSelectCompanion(g.id)}
                    title={g.name}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xl transition-transform hover:scale-110 ${
                      g.bgClass
                    } ${
                      activeGuide.id === g.id
                        ? 'ring-2 ring-amber-400 ring-offset-1'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {g.emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="rounded-xl border-2 border-slate-900 bg-white px-3.5 py-1.5 text-center text-slate-900">
                <p className="text-sm font-extrabold">
                  {currentUser.age ? `${currentUser.age} 🎂` : mySubjects.length}
                </p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  {currentUser.age ? 'YEARS OLD' : 'SUBJECTS'}
                </p>
              </div>
              <div className="rounded-xl border-2 border-slate-900 bg-white px-3.5 py-1.5 text-center text-slate-900">
                <p className="text-sm font-extrabold">
                  {myAttendance.length > 0 ? `${attendancePct}%` : '—'} ⭐
                </p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  ATTENDANCE
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-900 bg-pink-500 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm transition-colors hover:bg-pink-600"
              >
                EXIT <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Companion Speech Bar matching Reference Image 2 */}
      <section className="flex flex-col items-center gap-4 rounded-2xl border-2 border-slate-900 bg-emerald-50/90 p-4 shadow-[0_4px_0_#0f172a] sm:flex-row">
        <button
          type="button"
          onClick={() => setQuoteIndex((prev) => (prev + 1) % activeGuide.quotes.length)}
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-slate-900 bg-white text-3xl shadow-sm transition-transform hover:scale-105 active:scale-95"
        >
          <span className="inline-block animate-bounce-gentle">{activeGuide.emoji}</span>
        </button>
        <div className="w-full flex-1 rounded-xl border-2 border-slate-900 bg-white px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
              {activeGuide.name} {activeGuide.emoji}
            </p>
            <button
              type="button"
              onClick={() => setQuoteIndex((prev) => (prev + 1) % activeGuide.quotes.length)}
              className="text-[10px] font-extrabold uppercase tracking-wider text-pink-600 hover:underline"
            >
              CLICK FACE TO TALK! 💬
            </button>
          </div>
          <p className="mt-1 text-xs font-semibold italic text-slate-700 sm:text-sm">
            &ldquo;{activeGuide.quotes[quoteIndex]}&rdquo;
          </p>
        </div>
      </section>

      {/* My Magical Achievement Badge Book! matching Reference Image 2 */}
      <section className="rounded-3xl border-2 border-slate-900 bg-white p-6 shadow-[0_5px_0_#0f172a]">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-slate-900 bg-amber-100 text-amber-600">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-slate-900 sm:text-xl">
                🏅 My Magical Achievement Badge Book!
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Celebrate your academic milestones and awesome skills!
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start rounded-full border-2 border-slate-900 bg-amber-300 px-3.5 py-1.5 text-xs font-extrabold text-slate-900 sm:self-auto">
            <Sparkles className="h-3.5 w-3.5" />
            EARNED: {earnedCount} / {ACHIEVEMENT_BADGES.length} BADGES
          </span>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          {/* Badges Grid */}
          <div className="lg:col-span-8">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-600">
              ⭐ MY CLASS ACHIEVEMENTS &amp; GOALS
            </p>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {ACHIEVEMENT_BADGES.map((badge) => {
                const unlocked = badgeStatus[badge.id];
                const Icon = BADGE_ICONS[badge.icon] || Award;
                return (
                  <div
                    key={badge.id}
                    className={`rounded-2xl border-2 p-4 transition-all ${
                      unlocked
                        ? 'border-slate-900 bg-amber-50/70 shadow-[0_3px_0_#0f172a]'
                        : 'border-slate-300 bg-slate-50/70 opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          unlocked
                            ? 'bg-amber-300 text-slate-900'
                            : 'bg-white text-slate-500 ring-1 ring-slate-200'
                        }`}
                      >
                        {badge.level}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase ${
                          unlocked ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Unlock className="h-3 w-3" /> UNLOCKED
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> LOCKED
                          </>
                        )}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2.5">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                          unlocked
                            ? 'border-slate-900 bg-white text-amber-600'
                            : 'border-slate-200 bg-white text-slate-400'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{badge.title}</p>
                        <p className="text-[11px] text-slate-500">{badge.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Star Trophy Spotlight */}
          <div className="lg:col-span-4">
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border-2 border-slate-900 bg-gradient-to-b from-navy-900 to-indigo-950 p-6 text-center text-white shadow-[0_4px_0_#0f172a]">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                🏅 STAR TROPHY SPOTLIGHT
              </p>
              <div className="my-5 flex h-24 w-24 items-center justify-center rounded-full border-4 border-amber-300 bg-indigo-900 font-display text-3xl font-extrabold text-amber-300 shadow-lg">
                {letterGrade}
              </div>
              <p className="text-sm font-bold">
                {avgScore !== null
                  ? `Overall Academic Score: ${avgScore}%`
                  : 'Complete & Submit Homework to Earn Your Grade!'}
              </p>
              <p className="mt-1.5 text-xs text-indigo-200">
                {mySubmissions.length} submitted • {pendingAssignments.length} pending
              </p>
              <button
                type="button"
                onClick={() => navigate('/assignments')}
                className="mt-5 w-full rounded-xl bg-amber-300 px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-slate-900 transition-colors hover:bg-amber-400"
              >
                Open Homework Worksheets
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Real Live Academic Sections */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pending Homework */}
        <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 shadow-[0_4px_0_#0f172a] lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              📚 Pending Homework Worksheets ({pendingAssignments.length})
            </h3>
            <button
              type="button"
              onClick={() => navigate('/assignments')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              View All
            </button>
          </div>
          {pendingAssignments.length > 0 ? (
            <div className="space-y-3">
              {pendingAssignments.slice(0, 4).map((asg) => (
                <div
                  key={asg.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{asg.title}</p>
                      {isOverdue(asg.dueDate) && <Badge variant="danger">Overdue</Badge>}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {asg.subjectName} • Due {formatDate(asg.dueDate)} • {asg.maxMarks} marks
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/assignments/${asg.id}`)}
                    className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Submit Work
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ClipboardCheck}
              title="All Homework Completed!"
              description="You have no pending homework worksheets right now."
            />
          )}
        </div>

        {/* Upcoming Classes */}
        <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 shadow-[0_4px_0_#0f172a] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              🗓️ {todaysClasses.length > 0 ? `Today's Classes (${todayName})` : 'Class Timetable'}
            </h3>
            <button
              type="button"
              onClick={() => navigate('/timetable')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Full Schedule
            </button>
          </div>
          {upcomingClasses.length > 0 ? (
            <div className="space-y-3">
              {upcomingClasses.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{slot.subjectName}</p>
                    <p className="text-xs text-slate-500">
                      {slot.teacherName} • {slot.room || 'Room'}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="navy">{slot.dayOfWeek}</Badge>
                    <p className="mt-1 text-xs font-semibold text-slate-600">
                      {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Calendar}
              title="No Scheduled Classes"
              description="Your class timetable will appear here once published."
            />
          )}
        </div>
      </div>

      {/* Progress Chart & Announcements */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 shadow-[0_4px_0_#0f172a]">
          <h3 className="font-display mb-4 text-base font-extrabold text-slate-900">
            📈 Subject Progress Chart
          </h3>
          {chartData.length > 0 ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Score']} />
                  <Bar dataKey="score" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={Award}
              title="No Graded Work Yet"
              description="Your subject score bars will appear once your teacher grades a submission."
            />
          )}
        </div>

        <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 shadow-[0_4px_0_#0f172a]">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              📢 Teacher Announcements
            </h3>
            <button
              type="button"
              onClick={() => navigate('/announcements')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              All Notices
            </button>
          </div>
          {relevantAnnouncements.length > 0 ? (
            <div className="space-y-3">
              {relevantAnnouncements.map((ann) => (
                <div key={ann.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">{ann.title}</p>
                    <Badge variant={ann.priority === 'urgent' ? 'danger' : 'teal'}>
                      {ann.priority || 'normal'}
                    </Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{ann.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Bell}
              title="No Announcements Yet"
              description="Important messages from your teachers will show up here."
            />
          )}
        </div>
      </div>
    </div>
  );
}
