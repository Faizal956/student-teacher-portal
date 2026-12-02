import React, { useState } from 'react';
import { BookOpen, Edit2, GraduationCap, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export function ClassesSubjectsPage() {
  const { currentUser } = useAuth();
  const {
    classes,
    subjects,
    teachers,
    students,
    createClass,
    editClass,
    deleteClass,
    createSubject,
    editSubject,
    deleteSubject,
  } = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const isAdmin = currentUser.role === 'admin';
  const activeTeachers = teachers.filter((t) => t.status === 'active');

  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [classForm, setClassForm] = useState({
    name: '',
    section: '',
    academicYear: '2026–2027',
    teacherId: '',
    description: '',
  });

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [subjectForm, setSubjectForm] = useState({
    name: '',
    code: '',
    classId: '',
    teacherId: '',
    description: '',
  });

  const openAddClass = () => {
    setEditingClass(null);
    setClassForm({
      name: '',
      section: '',
      academicYear: '2026–2027',
      teacherId: '',
      description: '',
    });
    setClassModalOpen(true);
  };

  const openEditClass = (cls) => {
    setEditingClass(cls);
    setClassForm({
      name: cls.name || '',
      section: cls.section || '',
      academicYear: cls.academicYear || '2026–2027',
      teacherId: cls.teacherId || '',
      description: cls.description || '',
    });
    setClassModalOpen(true);
  };

  const handleSaveClass = (e) => {
    e.preventDefault();
    if (editingClass) {
      editClass(editingClass.id, classForm);
      toast.success(`Updated class "${classForm.name}".`);
    } else {
      createClass(classForm);
      toast.success(`Created class "${classForm.name}".`);
    }
    setClassModalOpen(false);
  };

  const handleDeleteClass = async (cls) => {
    const ok = await confirm({
      title: 'Delete Class',
      message: `Delete "${cls.name}"? Students currently assigned to this class will become unassigned.`,
      confirmLabel: 'Delete Class',
    });
    if (!ok) return;
    deleteClass(cls.id);
    toast.success(`Deleted "${cls.name}".`);
  };

  const openAddSubject = () => {
    setEditingSubject(null);
    setSubjectForm({
      name: '',
      code: '',
      classId: classes[0]?.id || '',
      teacherId: '',
      description: '',
    });
    setSubjectModalOpen(true);
  };

  const openEditSubject = (sub) => {
    setEditingSubject(sub);
    setSubjectForm({
      name: sub.name || '',
      code: sub.code || '',
      classId: sub.classId || '',
      teacherId: sub.teacherId || '',
      description: sub.description || '',
    });
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (e) => {
    e.preventDefault();
    if (editingSubject) {
      editSubject(editingSubject.id, subjectForm);
      toast.success(`Updated subject "${subjectForm.name}".`);
    } else {
      createSubject(subjectForm);
      toast.success(`Added subject "${subjectForm.name}".`);
    }
    setSubjectModalOpen(false);
  };

  const handleDeleteSubject = async (sub) => {
    const ok = await confirm({
      title: 'Delete Subject',
      message: `Remove subject "${sub.name}"?`,
      confirmLabel: 'Delete Subject',
    });
    if (!ok) return;
    deleteSubject(sub.id);
    toast.success(`Removed "${sub.name}".`);
  };

  return (
    <div className="space-y-8">
      {/* Classes Section */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              {isAdmin ? 'Classes & Subjects Management' : 'Assigned Classes & Subjects'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Organize cohorts, lead educators, and academic subjects
            </p>
          </div>
          {isAdmin && (
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={openAddClass} className="btn-primary">
                <Plus className="h-4 w-4" />
                Create Class
              </button>
              <button type="button" onClick={openAddSubject} className="btn-teal">
                <Plus className="h-4 w-4" />
                Add Subject
              </button>
            </div>
          )}
        </div>

        {classes.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((cls) => {
              const studentCount = students.filter((s) => s.classId === cls.id).length;
              const subjectCount = subjects.filter((s) => s.classId === cls.id).length;
              return (
                <div key={cls.id} className="card-surface flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-navy-900">
                          {cls.name}
                        </h3>
                        <p className="text-xs font-medium text-teal-700">
                          {cls.section || 'General Batch'} • {cls.academicYear || '2026–2027'}
                        </p>
                      </div>
                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditClass(cls)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteClass(cls)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                      {cls.description || 'No description added.'}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3.5 text-xs">
                    <p className="text-slate-500">
                      Lead Teacher:{' '}
                      <span className="font-semibold text-navy-900">
                        {cls.teacherName || 'Unassigned'}
                      </span>
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant="navy">{studentCount} Students</Badge>
                      <Badge variant="teal">{subjectCount} Subjects</Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={GraduationCap}
            title="No Classes Created Yet"
            description="Create a class or cohort to organize students, subjects, and schedules."
            action={
              isAdmin && (
                <button type="button" onClick={openAddClass} className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Create First Class
                </button>
              )
            }
          />
        )}
      </section>

      {/* Subjects Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-navy-900">Subjects Directory</h2>
          {isAdmin && classes.length > 0 && (
            <button type="button" onClick={openAddSubject} className="btn-secondary text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Subject
            </button>
          )}
        </div>

        <div className="card-surface overflow-hidden">
          {subjects.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Subject</th>
                    <th className="px-5 py-3.5">Code</th>
                    <th className="px-5 py-3.5">Class</th>
                    <th className="px-5 py-3.5">Teacher</th>
                    {isAdmin && <th className="px-5 py-3.5 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subjects.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-navy-900">{sub.name}</p>
                        {sub.description && (
                          <p className="text-xs text-slate-500">{sub.description}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                        {sub.code || '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="navy">{sub.className || 'All'}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                        {sub.teacherName || 'Unassigned'}
                      </td>
                      {isAdmin && (
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditSubject(sub)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSubject(sub)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6">
              <EmptyState
                icon={BookOpen}
                title="No Subjects Configured"
                description="Add subjects under your classes to assign educators and link assignments."
              />
            </div>
          )}
        </div>
      </section>

      {/* Class Modal */}
      <Modal
        isOpen={classModalOpen}
        onClose={() => setClassModalOpen(false)}
        title={editingClass ? 'Edit Class' : 'Create New Class'}
      >
        <form onSubmit={handleSaveClass} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Class Name *</label>
              <input
                type="text"
                required
                value={classForm.name}
                onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                placeholder="e.g. Grade 8 - Lotus"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Section / Shift</label>
              <input
                type="text"
                value={classForm.section}
                onChange={(e) => setClassForm({ ...classForm, section: e.target.value })}
                placeholder="e.g. Morning Batch"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Academic Year</label>
              <input
                type="text"
                value={classForm.academicYear}
                onChange={(e) => setClassForm({ ...classForm, academicYear: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Assign Lead Teacher</label>
              <select
                value={classForm.teacherId}
                onChange={(e) => setClassForm({ ...classForm, teacherId: e.target.value })}
                className="input-field"
              >
                <option value="">Select Teacher</option>
                {activeTeachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={3}
              value={classForm.description}
              onChange={(e) => setClassForm({ ...classForm, description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setClassModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingClass ? 'Save Class' : 'Create Class'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Subject Modal */}
      <Modal
        isOpen={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        title={editingSubject ? 'Edit Subject' : 'Add Subject'}
      >
        <form onSubmit={handleSaveSubject} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Subject Name *</label>
              <input
                type="text"
                required
                value={subjectForm.name}
                onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                placeholder="e.g. Mathematics"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Subject Code</label>
              <input
                type="text"
                value={subjectForm.code}
                onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                placeholder="e.g. MATH-08"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Class *</label>
              <select
                required
                value={subjectForm.classId}
                onChange={(e) => setSubjectForm({ ...subjectForm, classId: e.target.value })}
                className="input-field"
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Assigned Teacher</label>
              <select
                value={subjectForm.teacherId}
                onChange={(e) => setSubjectForm({ ...subjectForm, teacherId: e.target.value })}
                className="input-field"
              >
                <option value="">Select Teacher</option>
                {activeTeachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={2}
              value={subjectForm.description}
              onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSubjectModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingSubject ? 'Save Subject' : 'Add Subject'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
