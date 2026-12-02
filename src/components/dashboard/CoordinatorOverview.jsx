import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Database,
  Download,
  FileText,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../ui/EmptyState';
import { Badge } from '../ui/Badge';
import { formatDate } from '../../utils/formatters';

export function CoordinatorOverview({ isAdmin = false }) {
  const { currentUser } = useAuth();
  const {
    students,
    teachers,
    classes,
    materials,
    attendance,
    assignments,
    submissions,
    seedSampleData,
    recordAudit,
  } = useData();
  const toast = useToast();
  const navigate = useNavigate();

  const [analyticsTab, setAnalyticsTab] = useState('rate'); // 'rate' | 'distribution' | 'grade'

  const activeStudents = students.filter((s) => s.status === 'active');
  const pendingTeachers = teachers.filter((t) => t.status === 'pending');

  const presentOrLate = attendance.filter(
    (a) => a.status === 'present' || a.status === 'late'
  ).length;
  const avgAttendancePct =
    attendance.length > 0 ? Math.round((presentOrLate / attendance.length) * 100) : 0;

  // Attendance Rate by Date (last 30 recorded dates)
  const rateByDate = useMemo(() => {
    const map = {};
    attendance.forEach((a) => {
      if (!map[a.date]) map[a.date] = { date: a.date, total: 0, attended: 0 };
      map[a.date].total += 1;
      if (a.status === 'present' || a.status === 'late') {
        map[a.date].attended += 1;
      }
    });
    return Object.values(map)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)
      .map((d) => ({
        date: formatDate(d.date),
        rate: Math.round((d.attended / d.total) * 100),
      }));
  }, [attendance]);

  // Distribution (Present / Late / Absent)
  const distributionData = useMemo(() => {
    const p = attendance.filter((a) => a.status === 'present').length;
    const l = attendance.filter((a) => a.status === 'late').length;
    const ab = attendance.filter((a) => a.status === 'absent').length;
    return [
      { name: 'Present', value: p, color: '#10B981' },
      { name: 'Late', value: l, color: '#F59E0B' },
      { name: 'Absent', value: ab, color: '#EF4444' },
    ].filter((d) => d.value > 0);
  }, [attendance]);

  // By Grade / Class
  const byGradeData = useMemo(() => {
    return classes.map((cls) => {
      const clsAtt = attendance.filter((a) => a.classId === cls.id);
      const attended = clsAtt.filter((a) => a.status === 'present' || a.status === 'late').length;
      const rate = clsAtt.length > 0 ? Math.round((attended / clsAtt.length) * 100) : 0;
      return {
        name: cls.name,
        rate,
        students: students.filter((s) => s.classId === cls.id).length,
      };
    });
  }, [classes, attendance, students]);

  const handleExportCsv = () => {
    const classMap = {};
    classes.forEach((c) => {
      classMap[c.id] = c.name;
    });

    const headers = [
      'Student Name',
      'Roll Number',
      'Class / Grade',
      'Email',
      'Parent Contact',
      'Attendance Sessions',
      'Attendance Rate (%)',
      'Submissions Count',
      'Average Grade (%)',
    ];

    const rows = students.map((stu) => {
      const stuAtt = attendance.filter((a) => a.studentId === stu.id);
      const stuAttended = stuAtt.filter((a) => a.status === 'present' || a.status === 'late').length;
      const attPct = stuAtt.length > 0 ? Math.round((stuAttended / stuAtt.length) * 100) : 0;

      const stuSubs = submissions.filter((s) => s.studentId === stu.id);
      const graded = stuSubs.filter((s) => s.status === 'graded' && s.maxMarks > 0);
      const avgGrade =
        graded.length > 0
          ? Math.round(
              graded.reduce((acc, s) => acc + (s.marks / s.maxMarks) * 100, 0) / graded.length
            )
          : 'N/A';

      return [
        `"${(stu.name || '').replace(/"/g, '""')}"`,
        `"${stu.rollNumber || ''}"`,
        `"${classMap[stu.classId] || 'Unassigned'}"`,
        `"${stu.email || ''}"`,
        `"${stu.guardianPhone || stu.phone || ''}"`,
        stuAtt.length,
        attPct,
        stuSubs.length,
        avgGrade,
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `sparsh-setu-monthly-summary-${stamp}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    recordAudit({
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action: 'CSV_SUMMARY_EXPORTED',
      target: `Monthly Student Summary (${students.length} students)`,
      details: `Exported on ${stamp}`,
    });
    toast.success('Monthly Student Summary CSV downloaded!');
  };

  const isDatabaseEmpty = students.length === 0 && classes.length === 0 && materials.length === 0;

  return (
    <div className="space-y-6">
      {/* Pending Teacher Approvals Alert (Admin) */}
      {isAdmin && pendingTeachers.length > 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-bold text-amber-900">
                {pendingTeachers.length} Pending Teacher Onboarding Request
                {pendingTeachers.length > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-amber-800">
                Verify educator accounts in the Teachers tab to grant classroom access.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/teachers')}
            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
          >
            Review Approvals
          </button>
        </div>
      )}

      {/* Quick Empty-Database Sample Loader Banner */}
      {isDatabaseEmpty && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-slate-900">Your NGO Registry Is Currently Empty</p>
            <p className="text-xs text-slate-600">
              Start adding real classes, students, and materials, or load sample Sparsh Setu data (including Sahil Singh) to explore immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              seedSampleData();
              toast.success('Sample Sparsh Setu NGO records loaded!');
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Database className="h-4 w-4" />
            Load Sample NGO Data
          </button>
        </div>
      )}

      {/* 3 Colored-Left-Border KPI Stat Cards matching Reference Image 1 */}
      <div className="grid gap-5 md:grid-cols-3">
        <button
          type="button"
          onClick={() => navigate('/students')}
          className="flex items-center justify-between rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 bg-white p-6 text-left shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              TOTAL SUPPORTED STUDENTS
            </p>
            <p className="font-display mt-2 text-3xl font-extrabold text-slate-900">
              {activeStudents.length}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">Active registrations on NGO registry</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Users className="h-5 w-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/materials')}
          className="flex items-center justify-between rounded-2xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-6 text-left shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              STUDY MATERIALS (PDF)
            </p>
            <p className="font-display mt-2 text-3xl font-extrabold text-slate-900">
              {materials.length}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">Downloadable curriculum resources</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <BookOpen className="h-5 w-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/attendance')}
          className="flex items-center justify-between rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-6 text-left shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              AVERAGE ATTENDANCE
            </p>
            <p className="font-display mt-2 text-3xl font-extrabold text-slate-900">
              {attendance.length > 0 ? `${avgAttendancePct}%` : '—'}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">Daily class attendance tracking ratio</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <TrendingUp className="h-5 w-5" />
          </div>
        </button>
      </div>

      {/* REPORT CENTER Card matching Reference Image 1 */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
              REPORT CENTER
            </span>
            <h2 className="font-display mt-1.5 text-sm font-extrabold uppercase tracking-wide text-slate-900">
              MONTHLY STUDENT SUMMARY CSV REPORT
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
              Export an Excel-compatible CSV detailing active students, class attendance rates,
              evaluation counts, and latest academic progress grades for the current calendar month.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <Download className="h-4 w-4" />
          EXPORT CSV SUMMARY
        </button>
      </section>

      {/* Student Attendance Analytics Card matching Reference Image 1 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-base font-extrabold text-slate-900">
                  Student Attendance Analytics
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                  LIVE SYNCED
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Daily class participation ratios and distribution analytics over the last 30
                recorded session days.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {[
              { id: 'rate', label: 'ATTENDANCE RATE' },
              { id: 'distribution', label: 'DISTRIBUTION' },
              { id: 'grade', label: 'BY GRADE' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAnalyticsTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-[11px] font-bold tracking-wide transition-colors ${
                  analyticsTab === tab.id
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {attendance.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No Attendance Sessions Recorded Yet"
              description="Mark attendance in the Attendance tab to visualize daily participation rates, status distribution, and grade-wise trends."
              action={
                <button
                  type="button"
                  onClick={() => navigate('/attendance')}
                  className="btn-primary text-xs"
                >
                  Mark Attendance Now
                </button>
              }
            />
          ) : analyticsTab === 'rate' ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rateByDate} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Attendance Rate']} />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#2563EB"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#2563EB' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : analyticsTab === 'distribution' ? (
            <div className="flex flex-col items-center">
              <div className="h-64 w-full max-w-md">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {distributionData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap gap-5 text-xs font-semibold text-slate-700">
                {distributionData.map((d) => (
                  <span key={d.name} className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    {d.name}: {d.value}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byGradeData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Attendance Rate']} />
                  <Bar dataKey="rate" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Summary Row: Active Assignments & Submissions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              Homework Assignments ({assignments.length})
            </h3>
            <button
              type="button"
              onClick={() => navigate('/assignments')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Manage All
            </button>
          </div>
          {assignments.length > 0 ? (
            <div className="space-y-3">
              {assignments.slice(0, 4).map((asg) => (
                <div
                  key={asg.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{asg.title}</p>
                    <p className="text-xs text-slate-500">
                      {asg.className} • Due {formatDate(asg.dueDate)}
                    </p>
                  </div>
                  <Badge variant={asg.status === 'active' ? 'success' : 'neutral'}>
                    {asg.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No Homework Created Yet"
              description="Publish homework assignments to collect and grade student work."
            />
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              Recent Student Submissions ({submissions.length})
            </h3>
            <button
              type="button"
              onClick={() => navigate('/submissions')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Open Gradebook
            </button>
          </div>
          {submissions.length > 0 ? (
            <div className="space-y-3">
              {submissions.slice(0, 4).map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">{sub.studentName}</p>
                    <p className="text-xs text-slate-500">{sub.assignmentTitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/assignments/${sub.assignmentId}`)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    {sub.status === 'graded' ? `${sub.marks}/${sub.maxMarks}` : 'Review'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No Submissions Yet"
              description="Student submissions will show up here as soon as learners upload homework."
            />
          )}
        </div>
      </div>
    </div>
  );
}
