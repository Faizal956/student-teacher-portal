import React, { useMemo, useState } from 'react';
import { Bell, Edit2, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDateTime } from '../utils/formatters';

export function AnnouncementsPage() {
  const { currentUser } = useAuth();
  const { classes, announcements, createAnnouncement, editAnnouncement, deleteAnnouncement } =
    useData();
  const toast = useToast();
  const confirm = useConfirm();

  const canManage = currentUser.role === 'admin' || currentUser.role === 'teacher';
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAnn, setEditingAnn] = useState(null);

  const [form, setForm] = useState({
    title: '',
    content: '',
    audience: 'all',
    classId: '',
    priority: 'normal',
    pinned: false,
  });

  const visibleAnnouncements = useMemo(() => {
    return announcements
      .filter((ann) => {
        if (currentUser.role === 'student') {
          const allowed =
            ann.audience === 'all' ||
            ann.audience === 'students' ||
            (ann.audience === 'class' && ann.classId === currentUser.classId);
          if (!allowed) return false;
        }
        const q = search.trim().toLowerCase();
        return (
          !q ||
          ann.title.toLowerCase().includes(q) ||
          ann.content.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [announcements, currentUser.role, currentUser.classId, search]);

  const openAdd = () => {
    setEditingAnn(null);
    setForm({
      title: '',
      content: '',
      audience: 'all',
      classId: '',
      priority: 'normal',
      pinned: false,
    });
    setModalOpen(true);
  };

  const openEdit = (ann) => {
    setEditingAnn(ann);
    setForm({
      title: ann.title || '',
      content: ann.content || '',
      audience: ann.audience || 'all',
      classId: ann.classId || '',
      priority: ann.priority || 'normal',
      pinned: Boolean(ann.pinned),
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (form.audience === 'class' && !form.classId) {
      toast.error('Please select the target class.');
      return;
    }
    if (editingAnn) {
      editAnnouncement(editingAnn.id, form);
      toast.success('Announcement updated.');
    } else {
      createAnnouncement({
        ...form,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
      });
      toast.success('Announcement published.');
    }
    setModalOpen(false);
  };

  const handleDelete = async (ann) => {
    const ok = await confirm({
      title: 'Delete Announcement',
      message: `Remove "${ann.title}"?`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    deleteAnnouncement(ann.id);
    toast.success('Announcement deleted.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Announcements</h1>
          <p className="mt-1 text-sm text-slate-500">
            Official notices, workshop schedules, and batch updates from Sparsh Setu
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={openAdd} className="btn-primary">
            <Plus className="h-4 w-4" />
            Publish Announcement
          </button>
        )}
      </div>

      <div className="card-surface p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search announcements..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {visibleAnnouncements.length > 0 ? (
        <div className="space-y-4">
          {visibleAnnouncements.map((ann) => {
            const canEditThis =
              currentUser.role === 'admin' || ann.authorId === currentUser.id;
            return (
              <div
                key={ann.id}
                className={`card-surface p-6 ${
                  ann.pinned ? 'border-teal-300 ring-1 ring-teal-500/20' : ''
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex flex-wrap items-center gap-2">
                    {ann.pinned && (
                      <Badge variant="teal">
                        <Pin className="h-3 w-3" />
                        Pinned
                      </Badge>
                    )}
                    <Badge
                      variant={
                        ann.priority === 'urgent'
                          ? 'danger'
                          : ann.priority === 'important'
                            ? 'warning'
                            : 'navy'
                      }
                    >
                      {ann.priority || 'normal'}
                    </Badge>
                    <Badge variant="neutral">
                      {ann.audience === 'class' ? ann.className || 'Class' : `Audience: ${ann.audience}`}
                    </Badge>
                  </div>

                  {canEditThis && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(ann)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ann)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <h2 className="font-display mt-3 text-lg font-bold text-navy-900">{ann.title}</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {ann.content}
                </p>

                <p className="mt-4 text-xs text-slate-400">
                  Posted by <span className="font-semibold text-slate-600">{ann.authorName}</span>{' '}
                  ({ann.authorRole}) • {formatDateTime(ann.createdAt)}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="No Announcements Yet"
          description="Updates from teachers and Sparsh Setu administrators will appear here."
          action={
            canManage && (
              <button type="button" onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" />
                Create First Announcement
              </button>
            )
          }
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAnn ? 'Edit Announcement' : 'Publish Announcement'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Audience</label>
              <select
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                className="input-field"
              >
                <option value="all">Everyone (Students &amp; Teachers)</option>
                <option value="students">All Students</option>
                <option value="teachers">All Teachers</option>
                <option value="class">Specific Class</option>
              </select>
            </div>
            <div>
              <label className="label-text">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="input-field"
              >
                <option value="normal">Normal</option>
                <option value="important">Important</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {form.audience === 'class' && (
            <div>
              <label className="label-text">Select Target Class *</label>
              <select
                required
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="input-field"
              >
                <option value="">Choose class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="label-text">Message Content *</label>
            <textarea
              rows={4}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="input-field"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            Pin this announcement to the top
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingAnn ? 'Save Changes' : 'Publish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
