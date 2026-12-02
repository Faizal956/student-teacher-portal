import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Edit2, MapPin, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { DAYS_OF_WEEK, formatTime12 } from '../utils/formatters';

export function TimetablePage() {
  const { currentUser } = useAuth();
  const {
    classes,
    subjects,
    teachers,
    timetable,
    createTimetableSlot,
    editTimetableSlot,
    deleteTimetableSlot,
  } = useData();
  const toast = useToast();
  const confirm = useConfirm();

  const canManage = currentUser.role === 'admin' || currentUser.role === 'teacher';
  const [classFilter, setClassFilter] = useState(
    currentUser.role === 'student' && currentUser.classId ? currentUser.classId : 'all'
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  const [form, setForm] = useState({
    classId: '',
    subjectId: '',
    teacherId: '',
    dayOfWeek: 'Monday',
    startTime: '09:30',
    endTime: '10:30',
    room: 'Room 101',
  });

  const visibleSlots = useMemo(() => {
    return timetable.filter((slot) => {
      if (currentUser.role === 'student' && currentUser.classId) {
        return slot.classId === currentUser.classId;
      }
      if (classFilter !== 'all') {
        return slot.classId === classFilter;
      }
      return true;
    });
  }, [timetable, currentUser.role, currentUser.classId, classFilter]);

  const groupedByDay = useMemo(() => {
    const groups = {};
    DAYS_OF_WEEK.forEach((d) => {
      groups[d] = visibleSlots
        .filter((s) => s.dayOfWeek === d)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return groups;
  }, [visibleSlots]);

  const activeTeachers = teachers.filter((t) => t.status === 'active');

  const openAdd = () => {
    setEditingSlot(null);
    setForm({
      classId: classes[0]?.id || '',
      subjectId: '',
      teacherId: currentUser.role === 'teacher' ? currentUser.id : activeTeachers[0]?.id || '',
      dayOfWeek: 'Monday',
      startTime: '09:30',
      endTime: '10:30',
      room: 'Room 101',
    });
    setModalOpen(true);
  };

  const openEdit = (slot) => {
    setEditingSlot(slot);
    setForm({
      classId: slot.classId || '',
      subjectId: slot.subjectId || '',
      teacherId: slot.teacherId || '',
      dayOfWeek: slot.dayOfWeek || 'Monday',
      startTime: slot.startTime || '09:30',
      endTime: slot.endTime || '10:30',
      room: slot.room || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.classId || !form.subjectId) {
      toast.error('Please select both class and subject.');
      return;
    }
    if (form.endTime <= form.startTime) {
      toast.error('End time must be after start time.');
      return;
    }
    if (editingSlot) {
      editTimetableSlot(editingSlot.id, form);
      toast.success('Class schedule updated.');
    } else {
      createTimetableSlot(form);
      toast.success('Timetable session added.');
    }
    setModalOpen(false);
  };

  const handleDelete = async (slot) => {
    const ok = await confirm({
      title: 'Delete Schedule Slot',
      message: `Remove ${slot.subjectName} on ${slot.dayOfWeek}?`,
      confirmLabel: 'Remove',
    });
    if (!ok) return;
    deleteTimetableSlot(slot.id);
    toast.success('Schedule slot removed.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Class Timetable</h1>
          <p className="mt-1 text-sm text-slate-500">
            Weekly learning schedule across Sparsh Setu classrooms
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {canManage && (
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="input-field w-48"
            >
              <option value="all">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {canManage && (
            <button type="button" onClick={openAdd} className="btn-primary">
              <Plus className="h-4 w-4" />
              Add Class Slot
            </button>
          )}
        </div>
      </div>

      {visibleSlots.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {DAYS_OF_WEEK.map((day) => {
            const slots = groupedByDay[day] || [];
            return (
              <div key={day} className="card-surface flex flex-col p-5">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="font-display text-base font-bold text-navy-900">{day}</h2>
                  <Badge variant={slots.length > 0 ? 'teal' : 'neutral'}>
                    {slots.length} session{slots.length === 1 ? '' : 's'}
                  </Badge>
                </div>

                {slots.length > 0 ? (
                  <div className="space-y-3">
                    {slots.map((slot) => (
                      <div
                        key={slot.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-navy-900">{slot.subjectName}</p>
                            <p className="text-xs font-medium text-teal-700">{slot.className}</p>
                          </div>
                          {canManage && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEdit(slot)}
                                className="rounded p-1 text-slate-400 hover:bg-white hover:text-navy-900"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(slot)}
                                className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-teal-600" />
                            {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
                          </span>
                          {slot.room && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              {slot.room}
                            </span>
                          )}
                        </div>
                        {slot.teacherName && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            Educator: {slot.teacherName}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400">No classes scheduled</p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Calendar}
          title="No Timetable Slots Scheduled"
          description={
            canManage
              ? 'Add weekly subject timings for each class so students can view their upcoming classes.'
              : 'Your batch timetable has not been published yet.'
          }
          action={
            canManage && (
              <button type="button" onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add First Schedule Slot
              </button>
            )
          }
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSlot ? 'Edit Schedule Slot' : 'Add Timetable Slot'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Class *</label>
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
              <label className="label-text">Subject *</label>
              <select
                required
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                className="input-field"
              >
                <option value="">Select Subject</option>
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Day of Week *</label>
              <select
                value={form.dayOfWeek}
                onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
                className="input-field"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Teacher</label>
              <select
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Start Time *</label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">End Time *</label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Room / Lab</label>
              <input
                type="text"
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingSlot ? 'Update Slot' : 'Add to Timetable'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
