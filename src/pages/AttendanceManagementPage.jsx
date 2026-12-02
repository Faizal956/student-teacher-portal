import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, CheckSquare, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { Badge } from '../components/ui/Badge';
import { StatCard } from '../components/ui/StatCard';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate } from '../utils/formatters';

export function AttendanceManagementPage() {
  const { currentUser } = useAuth();
  const { classes, students, attendance, saveAttendanceBatch, deleteAttendanceRecord } = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const isStudent = currentUser.role === 'student';

  // Student View
  const myRecords = useMemo(
    () =>
      attendance
        .filter((a) => a.studentId === currentUser.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [attendance, currentUser.id]
  );

  const [statusFilter, setStatusFilter] = useState('all');

  // Teacher / Admin marking state
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [draftMap, setDraftMap] = useState({});
  const [historyFilterClass, setHistoryFilterClass] = useState('all');

  useEffect(() => {
    if (!selectedClassId && classes.length > 0) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  const classStudents = useMemo(
    () => students.filter((s) => s.classId === selectedClassId && s.status === 'active'),
    [students, selectedClassId]
  );

  // Sync draft statuses when class or date changes
  useEffect(() => {
    const next = {};
    classStudents.forEach((stu) => {
      const existing = attendance.find(
        (a) => a.classId === selectedClassId && a.date === selectedDate && a.studentId === stu.id
      );
      next[stu.id] = {
        status: existing?.status || 'present',
        remarks: existing?.remarks || '',
      };
    });
    setDraftMap(next);
  }, [classStudents, attendance, selectedClassId, selectedDate]);

  const markAllStatus = (status) => {
    const next = {};
    classStudents.forEach((stu) => {
      next[stu.id] = { status, remarks: draftMap[stu.id]?.remarks || '' };
    });
    setDraftMap(next);
  };

  const handleSaveAttendance = () => {
    if (!selectedClassId) {
      toast.error('Please select a class first.');
      return;
    }
    if (classStudents.length === 0) {
      toast.error('No active students in this class.');
      return;
    }
    const cls = classes.find((c) => c.id === selectedClassId);
    const records = classStudents.map((stu) => ({
      studentId: stu.id,
      studentName: stu.name,
      classId: selectedClassId,
      className: cls ? cls.name : '',
      date: selectedDate,
      status: draftMap[stu.id]?.status || 'present',
      remarks: draftMap[stu.id]?.remarks || '',
      markedBy: currentUser.id,
      markedByName: currentUser.name,
    }));
    saveAttendanceBatch(records);
    toast.success(`Saved attendance for ${records.length} student(s) on ${formatDate(selectedDate)}.`);
  };

  const handleDeleteRecord = async (rec) => {
    const ok = await confirm({
      title: 'Delete Attendance Record',
      message: `Remove attendance record for ${rec.studentName} on ${formatDate(rec.date)}?`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    deleteAttendanceRecord(rec.id);
    toast.success('Attendance record deleted.');
  };

  if (isStudent) {
    const presentCnt = myRecords.filter((r) => r.status === 'present').length;
    const lateCnt = myRecords.filter((r) => r.status === 'late').length;
    const absentCnt = myRecords.filter((r) => r.status === 'absent').length;
    const rate =
      myRecords.length > 0 ? Math.round(((presentCnt + lateCnt) / myRecords.length) * 100) : null;

    const visibleRecords =
      statusFilter === 'all' ? myRecords : myRecords.filter((r) => r.status === statusFilter);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">My Attendance Records</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your daily presence across Sparsh Setu sessions
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Attendance Rate"
            value={rate !== null ? `${rate}%` : '—'}
            subtitle={`${myRecords.length} total sessions`}
            icon={CheckCircle2}
            accent="teal"
          />
          <StatCard title="Present" value={presentCnt} subtitle="On-time attendance" accent="emerald" />
          <StatCard title="Late" value={lateCnt} subtitle="Counted as attended" accent="amber" />
          <StatCard title="Absent" value={absentCnt} subtitle="Missed sessions" accent="rose" />
        </div>

        <div className="card-surface overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
            <h2 className="font-display text-base font-bold text-navy-900">Session History</h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-44"
            >
              <option value="all">All Statuses</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
            </select>
          </div>

          {visibleRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Class</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Marked By</th>
                    <th className="px-5 py-3">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleRecords.map((rec) => (
                    <tr key={rec.id}>
                      <td className="px-5 py-3.5 font-medium text-navy-900">
                        {formatDate(rec.date)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{rec.className || '—'}</td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant={
                            rec.status === 'present'
                              ? 'success'
                              : rec.status === 'late'
                                ? 'warning'
                                : 'danger'
                          }
                        >
                          {rec.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {rec.markedByName || 'Educator'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">{rec.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6">
              <EmptyState
                icon={CheckSquare}
                title="No Attendance Records Found"
                description="Your daily attendance entries will appear here once marked by a teacher."
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Teacher / Admin View
  const filteredHistory = attendance
    .filter((a) => historyFilterClass === 'all' || a.classId === historyFilterClass)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy-900">Attendance Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Select a class and date to record or update student attendance
        </p>
      </div>

      {/* Mark Attendance Card */}
      <div className="card-surface p-6">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-end md:justify-between">
          <div className="grid gap-4 sm:grid-cols-2 md:w-2/3">
            <div>
              <label className="label-text">Select Class / Batch</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="input-field"
              >
                <option value="">Choose a class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Session Date</label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>
          </div>

          {classStudents.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => markAllStatus('present')}
                className="btn-secondary px-3 py-2 text-xs"
              >
                Mark All Present
              </button>
              <button type="button" onClick={handleSaveAttendance} className="btn-primary text-xs">
                <Save className="h-4 w-4" />
                Save Attendance
              </button>
            </div>
          )}
        </div>

        <div className="mt-5">
          {classStudents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Roll No</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classStudents.map((stu) => {
                    const current = draftMap[stu.id] || { status: 'present', remarks: '' };
                    return (
                      <tr key={stu.id}>
                        <td className="px-4 py-3.5 font-semibold text-navy-900">{stu.name}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                          {stu.rollNumber || '—'}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                            {['present', 'late', 'absent'].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  setDraftMap((prev) => ({
                                    ...prev,
                                    [stu.id]: { ...current, status: st },
                                  }))
                                }
                                className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                                  current.status === st
                                    ? st === 'present'
                                      ? 'bg-teal-600 text-white'
                                      : st === 'late'
                                        ? 'bg-amber-500 text-white'
                                        : 'bg-rose-600 text-white'
                                    : 'text-slate-600 hover:text-navy-900'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <input
                            type="text"
                            value={current.remarks}
                            onChange={(e) =>
                              setDraftMap((prev) => ({
                                ...prev,
                                [stu.id]: { ...current, remarks: e.target.value },
                              }))
                            }
                            placeholder="Optional note..."
                            className="input-field py-1.5 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={CheckSquare}
              title={classes.length === 0 ? 'No Classes Available' : 'No Students in Selected Class'}
              description={
                classes.length === 0
                  ? 'Create a class and enroll students before marking attendance.'
                  : 'Assign active students to this class in Student Management.'
              }
            />
          )}
        </div>
      </div>

      {/* Recent Attendance History */}
      <div className="card-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <h2 className="font-display text-base font-bold text-navy-900">
            Recent Attendance Log
          </h2>
          <select
            value={historyFilterClass}
            onChange={(e) => setHistoryFilterClass(e.target.value)}
            className="input-field w-48"
          >
            <option value="all">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {filteredHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Class</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Marked By</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3 text-xs font-medium text-slate-700">
                      {formatDate(rec.date)}
                    </td>
                    <td className="px-5 py-3 font-semibold text-navy-900">{rec.studentName}</td>
                    <td className="px-5 py-3 text-xs text-slate-600">{rec.className}</td>
                    <td className="px-5 py-3">
                      <Badge
                        variant={
                          rec.status === 'present'
                            ? 'success'
                            : rec.status === 'late'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {rec.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">{rec.markedByName}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(rec)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={Calendar}
              title="No Attendance Records Recorded"
              description="Once you save attendance above, records will appear here."
            />
          </div>
        )}
      </div>
    </div>
  );
}
