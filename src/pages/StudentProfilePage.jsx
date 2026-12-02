import React, { useState } from 'react';
import { Award, CheckCircle2, Mail, Phone, Save, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/ui/Badge';
import { getInitials } from '../utils/formatters';

export function StudentProfilePage() {
  const { currentUser, updateOwnProfile } = useAuth();
  const { classes, attendance, submissions } = useData();
  const toast = useToast();

  const myClass = classes.find((c) => c.id === currentUser.classId);
  const myAttendance = attendance.filter((a) => a.studentId === currentUser.id);
  const presentCnt = myAttendance.filter(
    (a) => a.status === 'present' || a.status === 'late'
  ).length;
  const attRate =
    myAttendance.length > 0 ? Math.round((presentCnt / myAttendance.length) * 100) : null;

  const mySubmissions = submissions.filter((s) => s.studentId === currentUser.id);
  const graded = mySubmissions.filter((s) => s.status === 'graded' && s.maxMarks > 0);
  const avgMarks =
    graded.length > 0
      ? Math.round(
          graded.reduce((acc, s) => acc + (s.marks / s.maxMarks) * 100, 0) / graded.length
        )
      : null;

  const [form, setForm] = useState({
    name: currentUser.name || '',
    phone: currentUser.phone || '',
    address: currentUser.address || '',
    guardianName: currentUser.guardianName || '',
    guardianPhone: currentUser.guardianPhone || '',
    specialization: currentUser.specialization || '',
    qualification: currentUser.qualification || '',
    designation: currentUser.designation || '',
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateOwnProfile(form);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Unable to update profile.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy-900">
          {currentUser.role === 'student' ? 'Student Profile' : 'My Profile'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View your account summary and keep your contact information up to date
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Identity Card */}
        <div className="card-surface p-6 lg:col-span-4">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-navy-900 font-display text-2xl font-bold text-white shadow-sm">
              {getInitials(currentUser.name)}
            </div>
            <h2 className="font-display mt-4 text-xl font-bold text-navy-900">
              {currentUser.name}
            </h2>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge variant="teal" className="capitalize">
                {currentUser.role}
              </Badge>
              {currentUser.rollNumber && (
                <Badge variant="navy">{currentUser.rollNumber}</Badge>
              )}
            </div>

            <div className="mt-5 w-full space-y-2.5 border-t border-slate-100 pt-5 text-left text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-teal-600" />
                <span className="truncate">{currentUser.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-teal-600" />
                <span>{currentUser.phone || 'No phone saved'}</span>
              </p>
              {currentUser.role === 'student' && (
                <p className="flex items-center gap-2">
                  <UserCircle className="h-4 w-4 text-teal-600" />
                  <span>Batch: {myClass ? myClass.name : 'Unassigned'}</span>
                </p>
              )}
            </div>

            {currentUser.role === 'student' && (
              <div className="mt-5 grid w-full grid-cols-2 gap-3 border-t border-slate-100 pt-5">
                <div className="rounded-xl bg-slate-50 p-3 text-center">
                  <CheckCircle2 className="mx-auto h-4 w-4 text-teal-600" />
                  <p className="mt-1 text-lg font-bold text-navy-900">
                    {attRate !== null ? `${attRate}%` : '—'}
                  </p>
                  <p className="text-[11px] text-slate-500">Attendance</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-center">
                  <Award className="mx-auto h-4 w-4 text-teal-600" />
                  <p className="mt-1 text-lg font-bold text-navy-900">
                    {avgMarks !== null ? `${avgMarks}%` : '—'}
                  </p>
                  <p className="text-[11px] text-slate-500">Avg Grade</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Editable Details */}
        <div className="card-surface p-6 lg:col-span-8">
          <h3 className="font-display text-lg font-bold text-navy-900">Personal Information</h3>
          <p className="mt-1 text-xs text-slate-500">
            Role and batch assignments are managed by Sparsh Setu Administrators
          </p>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Phone Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            {currentUser.role === 'student' && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label-text">Guardian Name</label>
                    <input
                      type="text"
                      value={form.guardianName}
                      onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">Guardian Phone</label>
                    <input
                      type="tel"
                      value={form.guardianPhone}
                      onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
                <div>
                  <label className="label-text">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="input-field"
                  />
                </div>
              </>
            )}

            {currentUser.role === 'teacher' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Specialization</label>
                  <input
                    type="text"
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Qualification</label>
                  <input
                    type="text"
                    value={form.qualification}
                    onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
            )}

            {currentUser.role === 'admin' && (
              <div>
                <label className="label-text">Designation</label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="input-field"
                />
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary">
                <Save className="h-4 w-4" />
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
