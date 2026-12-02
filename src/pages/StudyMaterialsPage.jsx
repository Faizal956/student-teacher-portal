import React, { useMemo, useState } from 'react';
import {
  Download,
  Edit2,
  ExternalLink,
  FileText,
  FileUp,
  FolderOpen,
  Link as LinkIcon,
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
import { formatDate } from '../utils/formatters';

export function StudyMaterialsPage() {
  const { currentUser } = useAuth();
  const { classes, subjects, materials, createMaterial, editMaterial, deleteMaterial } = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const isStudent = currentUser.role === 'student';
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMat, setEditingMat] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    classId: '',
    subjectId: '',
    type: 'pdf',
    externalUrl: '',
    fileUrl: '',
    fileName: '',
  });

  const visibleMaterials = useMemo(() => {
    return materials.filter((m) => {
      if (isStudent && currentUser.classId && m.classId && m.classId !== currentUser.classId) {
        return false;
      }
      if (!isStudent && classFilter !== 'all' && m.classId !== classFilter) {
        return false;
      }
      const q = search.trim().toLowerCase();
      return (
        !q ||
        m.title.toLowerCase().includes(q) ||
        (m.subjectName || '').toLowerCase().includes(q) ||
        (m.description || '').toLowerCase().includes(q)
      );
    });
  }, [materials, isStudent, currentUser.classId, classFilter, search]);

  const openAdd = () => {
    setEditingMat(null);
    setForm({
      title: '',
      description: '',
      classId: classes[0]?.id || '',
      subjectId: '',
      type: 'pdf',
      externalUrl: '',
      fileUrl: '',
      fileName: '',
    });
    setModalOpen(true);
  };

  const openEdit = (mat) => {
    setEditingMat(mat);
    setForm({
      title: mat.title || '',
      description: mat.description || '',
      classId: mat.classId || '',
      subjectId: mat.subjectId || '',
      type: mat.type || 'pdf',
      externalUrl: mat.externalUrl || '',
      fileUrl: mat.fileUrl || '',
      fileName: mat.fileName || '',
    });
    setModalOpen(true);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await readFileAsDataUrl(file);
      setForm((prev) => ({
        ...prev,
        fileUrl: parsed.dataUrl,
        fileName: parsed.fileName,
      }));
      toast.info(`Selected "${parsed.fileName}".`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.fileUrl && !form.externalUrl.trim()) {
      toast.error('Please upload a file or provide an external resource URL.');
      return;
    }
    try {
      if (editingMat) {
        editMaterial(editingMat.id, form);
        toast.success(`Updated "${form.title}".`);
      } else {
        createMaterial({
          ...form,
          uploadedBy: currentUser.id,
          uploadedByName: currentUser.name,
        });
        toast.success(`Uploaded "${form.title}".`);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Unable to save material.');
    }
  };

  const handleDelete = async (mat) => {
    const ok = await confirm({
      title: 'Delete Study Material',
      message: `Remove "${mat.title}" from the resource library?`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    deleteMaterial(mat.id);
    toast.success(`Removed "${mat.title}".`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Study Materials</h1>
          <p className="mt-1 text-sm text-slate-500">
            Download class notes, worksheets, and reference resources
          </p>
        </div>
        {!isStudent && (
          <button type="button" onClick={openAdd} className="btn-primary">
            <Plus className="h-4 w-4" />
            Upload Material
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search study materials by title or subject..."
            className="input-field pl-10"
          />
        </div>
        {!isStudent && (
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="input-field sm:w-52"
          >
            <option value="all">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Grid */}
      {visibleMaterials.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleMaterials.map((mat) => (
            <div key={mat.id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    {mat.type === 'link' ? (
                      <LinkIcon className="h-5 w-5" />
                    ) : (
                      <FileText className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="navy">{mat.className || 'All'}</Badge>
                    {!isStudent && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(mat)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(mat)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <h3 className="font-display mt-3.5 text-base font-bold text-navy-900">
                  {mat.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-teal-700">
                  {mat.subjectName || 'General Resource'}
                </p>
                {mat.description && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{mat.description}</p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="text-[11px] text-slate-400">
                  {mat.uploadedByName} • {formatDate(mat.createdAt)}
                </span>
                {mat.fileUrl ? (
                  <a
                    href={mat.fileUrl}
                    download={mat.fileName || 'study-material'}
                    className="btn-teal px-3 py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                ) : (
                  <a
                    href={mat.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Link
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FolderOpen}
          title="No Study Materials Found"
          description={
            isStudent
              ? 'Study notes and worksheets shared by your teachers will appear here.'
              : 'Upload notes, PDFs, or curated links for your students.'
          }
          action={
            !isStudent && (
              <button type="button" onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" />
                Upload First Material
              </button>
            )
          }
        />
      )}

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMat ? 'Edit Study Material' : 'Upload Study Material'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Algebra Chapter 2 Notes"
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Target Class</label>
              <select
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
                className="input-field"
              >
                <option value="">All Classes</option>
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
                <option value="">General</option>
                {subjects
                  .filter((s) => !form.classId || s.classId === form.classId)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Resource Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="input-field"
            >
              <option value="pdf">Document / PDF / Worksheet</option>
              <option value="notes">Class Notes</option>
              <option value="link">External Web Link / Video</option>
            </select>
          </div>

          <div>
            <label className="label-text">Upload File (Max 1.5 MB)</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600 hover:border-teal-500">
              <FileUp className="h-4 w-4 text-teal-600" />
              <span>{form.fileName || 'Choose file from device'}</span>
              <input type="file" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div>
            <label className="label-text">Or External Resource URL</label>
            <input
              type="url"
              value={form.externalUrl}
              onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
              placeholder="https://..."
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingMat ? 'Save Changes' : 'Publish Material'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
