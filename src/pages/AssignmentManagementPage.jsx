import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  ClipboardCheck,
  Download,
  Edit2,
  Eye,
  FileUp,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { readFileAsDataUrl } from '../services/storageDb';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate, isOverdue } from '../utils/formatters';

export function AssignmentManagementPage() {
  const { currentUser } = useAuth();
  const {
    classes,
    subjects,
    assignments,
    submissions,
    createAssignment,
    editAssignment,
    deleteAssignment,
  } = useData();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();

  const isStudent = currentUser.role === 'student';
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsg, setEditingAsg] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    classId: '',
    subjectId: '',
    dueDate: new Date().toISOString().split('T')[0],
    maxMarks: 25,
    status: 'active',
    attachmentUrl: '',
    attachmentName: '',
  });

  const mySubmissionMap = useMemo(() => {
    const map = {};
    submissions
      .filter((s) => s.studentId === currentUser.id)
      .forEach((s) => {
        map[s.assignmentId] = s;
      });
    return map;
  }, [submissions, currentUser.id]);

  const visibleAssignments = useMemo(() => {
    return assignments.filter((a) => {
      if (isStudent && currentUser.classId && a.classId !== currentUser.classId) {
        return false;
      }
      if (!isStudent && classFilter !== 'all' && a.classId !== classFilter) {
        return false;
      }
      if (statusFilter !== 'all') {
        if (isStudent) {
          const sub = mySubmissionMap[a.id];
          if (statusFilter === 'pending' && sub) return false;
          if (statusFilter === 'submitted' && !sub) return false;
          if (statusFilter === 'graded' && sub?.status !== 'graded') return false;
        } else if (a.status !== statusFilter) {
          return false;
        }
      }
      const q = search.trim().toLowerCase();
      return (
        !q ||
        a.title.toLowerCase().includes(q) ||
        (a.subjectName || '').toLowerCase().includes(q) ||
        (a.className || '').toLowerCase().includes(q)
      );
    });
  }, [assignments, isStudent, currentUser.classId, classFilter, statusFilter, search, mySubmissionMap]);

  const filteredSubjectsForForm = useMemo(() => {
    if (!form.classId) return subjects;
    return subjects.filter((s) => s.classId === form.classId);
  }, [subjects, form.classId]);

  const openCreate = () => {
    const defaultClassId = classes[0]?.id || '';
    const defaultSubId = subjects.find((s) => s.classId === defaultClassId)?.id || '';
    setEditingAsg(null);
    setForm({
      title: '',
      description: '',
      classId: defaultClassId,
      subjectId: defaultSubId,
      dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
      maxMarks: 25,
      status: 'active',
      attachmentUrl: '',
      attachmentName: '',
    });
    setModalOpen(true);
  };

  const openEdit = (asg) => {
    setEditingAsg(asg);
    setForm({
      title: asg.title || '',
      description: asg.description || '',
      classId: asg.classId || '',
      subjectId: asg.subjectId || '',
      dueDate: asg.dueDate || '',
      maxMarks: asg.maxMarks || 25,
      status: asg.status || 'active',
      attachmentUrl: asg.attachmentUrl || '',
      attachmentName: asg.attachmentName || '',
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await readFileAsDataUrl(file);
      setForm((prev) => ({
        ...prev,
        attachmentUrl: parsed.dataUrl,
        attachmentName: parsed.fileName,
      }));
      toast.info(`Attached "${parsed.fileName}".`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    try {
      if (!form.classId) {
        toast.error('Please select a class.');
        return;
      }
      if (editingAsg) {
        editAssignment(editingAsg.id, {
          ...form,
          maxMarks: Number(form.maxMarks) || 25,
        });
        toast.success(`Updated assignment "${form.title}".`);
      } else {
        createAssignment({
          ...form,
          maxMarks: Number(form.maxMarks) || 25,
          teacherId: currentUser.id,
          teacherName: currentUser.name,
        });
        toast.success(`Published assignment "${form.title}".`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Could not save assignment.');
    }
  };

  const handleDelete = async (asg) => {
    const ok = await confirm({
      title: 'Delete Assignment',
      message: `Delete "${asg.title}" and all associated student submissions?`,
      confirmLabel: 'Delete Assignment',
    });
    if (!ok) return;
    deleteAssignment(asg.id);
    toast.success(`Deleted "${asg.title}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">
            {isStudent ? 'My Assignments' : 'Assignment Management'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isStudent
              ? 'View deadlines, download briefs, and submit your completed work'
              : 'Create coursework, track deadlines, and evaluate student submissions'}
          </p>
        </div>
        {!isStudent && (
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Assignment
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by assignment title, subject, or class..."
            className="input-field pl-10"
          />
        </div>
        {!isStudent && (
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="input-field sm:w-48"
          >
            <option value="all">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-44"
        >
          <option value="all">All Statuses</option>
          {isStudent ? (
            <>
              <option value="pending">Pending</option>
              <option value="submitted">Submitted</option>
              <option value="graded">Graded</option>
            </>
          ) : (
            <>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </>
          )}
        </select>
      </div>

      {/* Assignments List */}
      {visibleAssignments.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleAssignments.map((asg) => {
            const subCount = submissions.filter((s) => s.assignmentId === asg.id).length;
            const mySub = mySubmissionMap[asg.id];
            const overdue = isOverdue(asg.dueDate) && !mySub;

            return (
              <div key={asg.id} className="card-surface flex flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="navy">{asg.className || 'Class'}</Badge>
                      <Badge variant="teal">{asg.subjectName || 'General'}</Badge>
                    </div>
                    {isStudent ? (
                      mySub ? (
                        <Badge variant={mySub.status === 'graded' ? 'success' : 'teal'}>
                          {mySub.status === 'graded'
                            ? `Graded: ${mySub.marks}/${asg.maxMarks}`
                            : 'Submitted'}
                        </Badge>
                      ) : (
                        <Badge variant={overdue ? 'danger' : 'warning'}>
                          {overdue ? 'Overdue' : 'Pending'}
                        </Badge>
                      )
                    ) : (
                      <Badge variant={asg.status === 'active' ? 'success' : 'neutral'}>
                        {asg.status}
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-display mt-3 text-lg font-bold text-navy-900">
                    {asg.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {asg.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5 font-medium text-slate-700">
                      <Calendar className="h-3.5 w-3.5 text-teal-600" />
                      Due: {formatDate(asg.dueDate)}
                    </span>
                    <span>Max Marks: {asg.maxMarks}</span>
                    {!isStudent && <span>{subCount} submission(s)</span>}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    {asg.attachmentUrl && (
                      <a
                        href={asg.attachmentUrl}
                        download={asg.attachmentName || 'assignment-file'}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Attachment
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/assignments/${asg.id}`)}
                      className="btn-primary px-3.5 py-1.5 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {isStudent
                        ? mySub
                          ? 'View Submission'
                          : 'Submit Assignment'
                        : 'Review Submissions'}
                    </button>

                    {!isStudent && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(asg)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                          title="Edit assignment"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(asg)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete assignment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={ClipboardCheck}
          title={
            assignments.length === 0 ? 'No Assignments Created Yet' : 'No Matching Assignments'
          }
          description={
            isStudent
              ? 'Assignments posted for your class will appear here.'
              : 'Create your first assignment to share coursework and collect student submissions.'
          }
          action={
            !isStudent &&
            assignments.length === 0 && (
              <button type="button" onClick={openCreate} className="btn-primary">
                <Plus className="h-4 w-4" />
                Create Assignment
              </button>
            )
          }
        />
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAsg ? 'Edit Assignment' : 'Create New Assignment'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Assignment Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Linear Equations Practice Set"
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Target Class *</label>
              <select
                required
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value, subjectId: '' })}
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
              <label className="label-text">Subject</label>
              <select
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                className="input-field"
              >
                <option value="">General / Unspecified</option>
                {filteredSubjectsForForm.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Due Date *</label>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Max Marks *</label>
              <input
                type="number"
                required
                min={1}
                max={1000}
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-field"
              >
                <option value="active">Active</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Instructions *</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Write clear task guidelines for students..."
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Optional Reference File (Max 1.5 MB)</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600 hover:border-teal-500 hover:bg-teal-50/30">
              <FileUp className="h-4 w-4 text-teal-600" />
              <span>{form.attachmentName || 'Choose PDF, image, or worksheet'}</span>
              <input type="file" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingAsg ? 'Save Assignment' : 'Publish Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
