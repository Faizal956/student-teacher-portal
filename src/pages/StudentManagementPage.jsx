import React, { useMemo, useState } from 'react';
import { Award, Edit2, Plus, Search, Trash2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { ACHIEVEMENT_BADGES } from '../services/storageDb';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  classId: '',
  rollNumber: '',
  age: '',
  school: '',
  guardianName: '',
  guardianPhone: '',
  address: '',
  awardedBadges: [],
  status: 'active',
};

export function StudentManagementPage() {
  const { currentUser } = useAuth();
  const { students, classes, attendance, createUserAccount, updateUserAccount, deleteUserAccount } =
    useData();
  const toast = useToast();
  const confirm = useConfirm();

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const classMap = useMemo(() => {
    const map = {};
    classes.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [classes]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesClass = classFilter === 'all' || s.classId === classFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.rollNumber || '').toLowerCase().includes(q) ||
        (s.school || '').toLowerCase().includes(q);
      return matchesClass && matchesSearch;
    });
  }, [students, classFilter, search]);

  const getAttendanceRate = (studentId) => {
    const records = attendance.filter((a) => a.studentId === studentId);
    if (records.length === 0) return '—';
    const present = records.filter((a) => a.status === 'present' || a.status === 'late').length;
    return `${Math.round((present / records.length) * 100)}%`;
  };

  const openAdd = () => {
    setEditingStudent(null);
    setForm({
      ...EMPTY_FORM,
      rollNumber: `SS-${Math.floor(100 + Math.random() * 900)}`,
    });
    setModalOpen(true);
  };

  const openEdit = (stu) => {
    setEditingStudent(stu);
    setForm({
      name: stu.name || '',
      email: stu.email || '',
      password: '',
      phone: stu.phone || '',
      classId: stu.classId || '',
      rollNumber: stu.rollNumber || '',
      age: stu.age ? String(stu.age) : '',
      school: stu.school || '',
      guardianName: stu.guardianName || '',
      guardianPhone: stu.guardianPhone || '',
      address: stu.address || '',
      awardedBadges: stu.awardedBadges || [],
      status: stu.status || 'active',
    });
    setModalOpen(true);
  };

  const toggleBadge = (badgeId) => {
    setForm((prev) => {
      const has = prev.awardedBadges.includes(badgeId);
      return {
        ...prev,
        awardedBadges: has
          ? prev.awardedBadges.filter((id) => id !== badgeId)
          : [...prev.awardedBadges, badgeId],
      };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        const updates = {
          name: form.name.trim(),
          phone: form.phone.trim(),
          classId: form.classId,
          rollNumber: form.rollNumber.trim(),
          age: form.age ? Number(form.age) : '',
          school: form.school.trim(),
          guardianName: form.guardianName.trim(),
          guardianPhone: form.guardianPhone.trim(),
          address: form.address.trim(),
          awardedBadges: form.awardedBadges,
          status: form.status,
        };
        if (form.password.trim()) {
          updates.password = form.password.trim();
        }
        updateUserAccount(editingStudent.id, updates, currentUser);
        toast.success(`Updated student record for ${form.name}.`);
      } else {
        if (!form.password || form.password.length < 6) {
          toast.error('Initial password must be at least 6 characters.');
          return;
        }
        createUserAccount(
          {
            ...form,
            age: form.age ? Number(form.age) : '',
            role: 'student',
          },
          currentUser
        );
        toast.success(`Student ${form.name} enrolled successfully.`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Unable to save student.');
    }
  };

  const handleDelete = async (stu) => {
    const ok = await confirm({
      title: 'Delete Student Account',
      message: `Are you sure you want to remove ${stu.name}? Their attendance and submission history will also be removed.`,
      confirmLabel: 'Delete Student',
    });
    if (!ok) return;
    deleteUserAccount(stu.id, currentUser);
    toast.success(`${stu.name} has been removed.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Student Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Enroll learners, manage school details, and award Student Castle achievement badges
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          Add Student
        </button>
      </div>

      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, school, or roll number..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="input-field sm:w-56"
        >
          <option value="all">All Classes ({students.length})</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        {filteredStudents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Grade / Batch</th>
                  <th className="px-5 py-3.5">School &amp; Age</th>
                  <th className="px-5 py-3.5">Parent Contact</th>
                  <th className="px-5 py-3.5">Attendance</th>
                  <th className="px-5 py-3.5">Badges</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((stu) => (
                  <tr key={stu.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{stu.name}</p>
                      <p className="text-xs text-slate-500">
                        {stu.rollNumber || '—'} • {stu.email}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={stu.classId ? 'navy' : 'neutral'}>
                        {classMap[stu.classId] || 'Unassigned'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{stu.school || '—'}</p>
                      <p>{stu.age ? `${stu.age} yrs` : ''}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{stu.guardianName || '—'}</p>
                      <p>{stu.guardianPhone || stu.phone || 'No phone'}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-emerald-700">
                      {getAttendanceRate(stu.id)}
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-amber-600">
                      <span className="inline-flex items-center gap-1">
                        <Award className="h-3.5 w-3.5" />
                        {(stu.awardedBadges || []).length}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(stu)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          title="Edit student & badges"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {currentUser.role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleDelete(stu)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete student"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title={students.length === 0 ? 'No Students Enrolled Yet' : 'No Matching Students'}
              description={
                students.length === 0
                  ? 'Add your first student account to start tracking attendance and assignments.'
                  : 'Try adjusting your search query or class filter.'
              }
              action={
                students.length === 0 && (
                  <button type="button" onClick={openAdd} className="btn-primary">
                    <Plus className="h-4 w-4" />
                    Enroll First Student
                  </button>
                )
              }
            />
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStudent ? 'Edit Student & Badges' : 'Enroll New Student'}
        subtitle="Manage student details, parent contact (used for Student Castle login), and achievement badges"
      >
        <form onSubmit={handleSave} className="space-y-4">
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
              <label className="label-text">Email Address *</label>
              <input
                type="email"
                required
                disabled={Boolean(editingStudent)}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">
                {editingStudent ? 'New Password (opt.)' : 'Password *'}
              </label>
              <input
                type="password"
                required={!editingStudent}
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Roll Number</label>
              <input
                type="text"
                value={form.rollNumber}
                onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Age</label>
              <input
                type="number"
                min={4}
                max={30}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Assigned Class / Grade</label>
              <select
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="input-field"
              >
                <option value="">Unassigned</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">School Name</label>
              <input
                type="text"
                value={form.school}
                onChange={(e) => setForm({ ...form, school: e.target.value })}
                placeholder="e.g. govt high school"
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
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Parent Contact *</label>
              <input
                type="tel"
                required
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Award Student Castle Achievement Badges</label>
            <div className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              {ACHIEVEMENT_BADGES.map((b) => (
                <label
                  key={b.id}
                  className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={form.awardedBadges.includes(b.id)}
                    onChange={() => toggleBadge(b.id)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  {b.title}
                </label>
              ))}
            </div>
          </div>

          {editingStudent && (
            <div>
              <label className="label-text">Account Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary bg-blue-600 hover:bg-blue-700">
              {editingStudent ? 'Save Changes' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
