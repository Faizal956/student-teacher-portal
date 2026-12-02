import React, { useMemo, useState } from 'react';
import { Check, Edit2, Plus, Search, Trash2, UserCheck, X } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  specialization: '',
  qualification: '',
  assignedClassIds: [],
  status: 'active',
};

export function TeacherManagementPage() {
  const { teachers, classes, createUserAccount, updateUserAccount, deleteUserAccount } =
    useData();
  const toast = useToast();
  const confirm = useConfirm();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filteredTeachers = useMemo(() => {
    return teachers.filter((t) => {
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        (t.specialization || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [teachers, statusFilter, search]);

  const classMap = useMemo(() => {
    const map = {};
    classes.forEach((c) => {
      map[c.id] = c.name;
    });
    return map;
  }, [classes]);

  const pendingCount = teachers.filter((t) => t.status === 'pending').length;

  const openAdd = () => {
    setEditingTeacher(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (teacher) => {
    setEditingTeacher(teacher);
    setForm({
      name: teacher.name || '',
      email: teacher.email || '',
      password: '',
      phone: teacher.phone || '',
      specialization: teacher.specialization || '',
      qualification: teacher.qualification || '',
      assignedClassIds: teacher.assignedClassIds || [],
      status: teacher.status || 'active',
    });
    setModalOpen(true);
  };

  const toggleClassAssignment = (classId) => {
    setForm((prev) => {
      const exists = prev.assignedClassIds.includes(classId);
      return {
        ...prev,
        assignedClassIds: exists
          ? prev.assignedClassIds.filter((id) => id !== classId)
          : [...prev.assignedClassIds, classId],
      };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      if (editingTeacher) {
        const updates = {
          name: form.name.trim(),
          phone: form.phone.trim(),
          specialization: form.specialization.trim(),
          qualification: form.qualification.trim(),
          assignedClassIds: form.assignedClassIds,
          status: form.status,
        };
        if (form.password.trim()) {
          updates.password = form.password.trim();
        }
        updateUserAccount(editingTeacher.id, updates);
        toast.success(`Updated teacher profile for ${form.name}.`);
      } else {
        if (!form.password || form.password.length < 6) {
          toast.error('Password must be at least 6 characters.');
          return;
        }
        createUserAccount({
          ...form,
          role: 'teacher',
        });
        toast.success(`Educator ${form.name} added successfully.`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to save teacher.');
    }
  };

  const handleApprove = (teacher) => {
    updateUserAccount(teacher.id, { status: 'active' });
    toast.success(`${teacher.name} has been approved and can now sign in.`);
  };

  const handleRejectOrSuspend = async (teacher) => {
    const isPending = teacher.status === 'pending';
    const ok = await confirm({
      title: isPending ? 'Reject Teacher Application' : 'Suspend Teacher Account',
      message: isPending
        ? `Reject and remove ${teacher.name}'s teacher registration?`
        : `Suspend ${teacher.name}'s portal access?`,
      confirmLabel: isPending ? 'Reject & Remove' : 'Suspend',
    });
    if (!ok) return;
    if (isPending) {
      deleteUserAccount(teacher.id);
      toast.info(`Removed registration for ${teacher.name}.`);
    } else {
      updateUserAccount(teacher.id, { status: 'suspended' });
      toast.warning(`${teacher.name} has been suspended.`);
    }
  };

  const handleDelete = async (teacher) => {
    const ok = await confirm({
      title: 'Delete Teacher',
      message: `Remove ${teacher.name} permanently from Sparsh Setu?`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    deleteUserAccount(teacher.id);
    toast.success(`Removed ${teacher.name}.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Teacher Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Approve educator registrations, assign batches, and manage teaching staff
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Teacher
        </button>
      </div>

      {/* Filters */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by teacher name, email, or specialization..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-56"
        >
          <option value="all">All Teachers ({teachers.length})</option>
          <option value="pending">Pending Approval ({pendingCount})</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Table */}
      <div className="card-surface overflow-hidden">
        {filteredTeachers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Educator</th>
                  <th className="px-5 py-3.5">Specialization</th>
                  <th className="px-5 py-3.5">Assigned Classes</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTeachers.map((t) => (
                  <tr key={t.id} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy-900">{t.name}</p>
                      <p className="text-xs text-slate-500">
                        {t.email} {t.phone ? `• ${t.phone}` : ''}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{t.specialization || 'General'}</p>
                      <p>{t.qualification || '—'}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(t.assignedClassIds || []).length > 0 ? (
                          t.assignedClassIds.map((cid) => (
                            <Badge key={cid} variant="navy">
                              {classMap[cid] || 'Class'}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">None assigned</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          t.status === 'active'
                            ? 'success'
                            : t.status === 'pending'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {t.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {t.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleApprove(t)}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                            title="Approve Teacher"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </button>
                        )}
                        {t.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleRejectOrSuspend(t)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Reject Application"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                          title="Edit Teacher"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(t)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete Teacher"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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
              icon={UserCheck}
              title="No Teachers Found"
              description="Add a teacher account directly or approve incoming teacher registrations."
              action={
                <button type="button" onClick={openAdd} className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Teacher
                </button>
              }
            />
          </div>
        )}
      </div>

      {/* Add / Edit Teacher Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTeacher ? 'Edit Teacher Profile' : 'Add New Teacher'}
        subtitle="Manage educator credentials, specialization, and assigned classes"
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
                disabled={Boolean(editingTeacher)}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">
                {editingTeacher ? 'New Password (optional)' : 'Initial Password *'}
              </label>
              <input
                type="password"
                required={!editingTeacher}
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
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

          <div>
            <label className="label-text">Assigned Classes</label>
            {classes.length > 0 ? (
              <div className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
                {classes.map((cls) => (
                  <label key={cls.id} className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.assignedClassIds.includes(cls.id)}
                      onChange={() => toggleClassAssignment(cls.id)}
                      className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    {cls.name}
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Create classes first to assign them here.</p>
            )}
          </div>

          {editingTeacher && (
            <div>
              <label className="label-text">Account Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                <option value="active">Active</option>
                <option value="pending">Pending Approval</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingTeacher ? 'Save Changes' : 'Create Teacher'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
