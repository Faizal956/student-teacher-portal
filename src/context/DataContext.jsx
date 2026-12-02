import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  appendAuditLog,
  COLLECTIONS,
  exportAllData,
  generateId,
  getCollection,
  getSettings,
  getStorageUsageInfo,
  hashPassword,
  importAllData,
  initializeDatabase,
  insertItem,
  loadSampleDataset,
  removeItem,
  resetDatabase,
  saveSettings,
  setCollection,
  updateItem,
  upsertItem,
} from '../services/storageDb';

const DataContext = createContext(null);

function stripSecrets(user) {
  if (!user) return user;
  const { passwordHash, ...safe } = user;
  return safe;
}

export function DataProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [settings, setSettings] = useState({});
  const [storageInfo, setStorageInfo] = useState({ bytes: 0, kb: 0 });

  const refreshAll = useCallback(() => {
    initializeDatabase();
    setUsers(getCollection(COLLECTIONS.USERS).map(stripSecrets));
    setClasses(getCollection(COLLECTIONS.CLASSES));
    setSubjects(getCollection(COLLECTIONS.SUBJECTS));
    setAttendance(getCollection(COLLECTIONS.ATTENDANCE));
    setAssignments(getCollection(COLLECTIONS.ASSIGNMENTS));
    setSubmissions(getCollection(COLLECTIONS.SUBMISSIONS));
    setMaterials(getCollection(COLLECTIONS.MATERIALS));
    setAnnouncements(getCollection(COLLECTIONS.ANNOUNCEMENTS));
    setTimetable(getCollection(COLLECTIONS.TIMETABLE));
    setAuditLogs(getCollection(COLLECTIONS.AUDIT_LOGS));
    setSettings(getSettings());
    setStorageInfo(getStorageUsageInfo());
  }, []);

  useEffect(() => {
    refreshAll();
    const handleSync = () => refreshAll();
    window.addEventListener('storage', handleSync);
    window.addEventListener('sparsh_db_updated', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('sparsh_db_updated', handleSync);
    };
  }, [refreshAll]);

  const emitUpdate = useCallback(() => {
    refreshAll();
    window.dispatchEvent(new Event('sparsh_db_updated'));
  }, [refreshAll]);

  const recordAudit = (entry) => {
    appendAuditLog(entry);
    emitUpdate();
  };

  const students = users.filter((u) => u.role === 'student');
  const teachers = users.filter((u) => u.role === 'teacher');
  const admins = users.filter((u) => u.role === 'admin');

  const createUserAccount = (data, actor) => {
    const cleanEmail = String(data.email || '').trim().toLowerCase();
    const rawUsers = getCollection(COLLECTIONS.USERS);
    if (rawUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('A user with this email already exists.');
    }
    const created = insertItem(COLLECTIONS.USERS, {
      ...data,
      id: generateId(data.role === 'teacher' ? 'tch' : 'stu'),
      email: cleanEmail,
      passwordHash: hashPassword(data.password || 'Sparsh@123'),
      status: data.status || 'active',
      companionId: data.companionId || 'panda',
      awardedBadges: data.awardedBadges || [],
    });
    delete created.password;
    appendAuditLog({
      actorName: actor?.name || 'Coordinator',
      actorRole: actor?.role || 'admin',
      action: data.role === 'teacher' ? 'TEACHER_ADDED' : 'STUDENT_ENROLLED',
      target: created.name,
      details: `Email: ${created.email}`,
    });
    emitUpdate();
    return stripSecrets(created);
  };

  const updateUserAccount = (userId, updates, actor) => {
    const safeUpdates = { ...updates };
    if (safeUpdates.password) {
      safeUpdates.passwordHash = hashPassword(safeUpdates.password);
    }
    delete safeUpdates.password;
    if (safeUpdates.email) {
      safeUpdates.email = safeUpdates.email.trim().toLowerCase();
    }
    const updated = updateItem(COLLECTIONS.USERS, userId, safeUpdates);
    appendAuditLog({
      actorName: actor?.name || 'Coordinator',
      actorRole: actor?.role || 'admin',
      action: 'USER_UPDATED',
      target: updated.name,
      details: updates.status ? `Status set to ${updates.status}` : 'Profile / batch updated',
    });
    emitUpdate();
    return stripSecrets(updated);
  };

  const deleteUserAccount = (userId, actor) => {
    const target = users.find((u) => u.id === userId);
    removeItem(COLLECTIONS.USERS, userId);
    setCollection(
      COLLECTIONS.ATTENDANCE,
      getCollection(COLLECTIONS.ATTENDANCE).filter((a) => a.studentId !== userId)
    );
    setCollection(
      COLLECTIONS.SUBMISSIONS,
      getCollection(COLLECTIONS.SUBMISSIONS).filter((s) => s.studentId !== userId)
    );
    appendAuditLog({
      actorName: actor?.name || 'Coordinator',
      actorRole: actor?.role || 'admin',
      action: 'USER_REMOVED',
      target: target?.name || userId,
      details: `Role: ${target?.role || 'user'}`,
    });
    emitUpdate();
  };

  const createClass = (data, actor) => {
    const teacher = teachers.find((t) => t.id === data.teacherId);
    const created = insertItem(COLLECTIONS.CLASSES, {
      ...data,
      teacherName: teacher ? teacher.name : data.teacherName || '',
    });
    if (teacher) {
      const assigned = Array.from(new Set([...(teacher.assignedClassIds || []), created.id]));
      updateItem(COLLECTIONS.USERS, teacher.id, { assignedClassIds: assigned });
    }
    appendAuditLog({
      actorName: actor?.name || 'Admin',
      actorRole: actor?.role || 'admin',
      action: 'CLASS_CREATED',
      target: created.name,
      details: created.section || '',
    });
    emitUpdate();
    return created;
  };

  const editClass = (classId, updates) => {
    const teacher = teachers.find((t) => t.id === updates.teacherId);
    const updated = updateItem(COLLECTIONS.CLASSES, classId, {
      ...updates,
      teacherName: teacher ? teacher.name : updates.teacherName || '',
    });
    if (teacher) {
      const assigned = Array.from(new Set([...(teacher.assignedClassIds || []), classId]));
      updateItem(COLLECTIONS.USERS, teacher.id, { assignedClassIds: assigned });
    }
    emitUpdate();
    return updated;
  };

  const deleteClass = (classId) => {
    removeItem(COLLECTIONS.CLASSES, classId);
    emitUpdate();
  };

  const createSubject = (data) => {
    const cls = classes.find((c) => c.id === data.classId);
    const teacher = teachers.find((t) => t.id === data.teacherId);
    const created = insertItem(COLLECTIONS.SUBJECTS, {
      ...data,
      className: cls ? cls.name : '',
      teacherName: teacher ? teacher.name : '',
    });
    emitUpdate();
    return created;
  };

  const editSubject = (subjectId, updates) => {
    const cls = classes.find((c) => c.id === updates.classId);
    const teacher = teachers.find((t) => t.id === updates.teacherId);
    const updated = updateItem(COLLECTIONS.SUBJECTS, subjectId, {
      ...updates,
      className: cls ? cls.name : updates.className || '',
      teacherName: teacher ? teacher.name : updates.teacherName || '',
    });
    emitUpdate();
    return updated;
  };

  const deleteSubject = (subjectId) => {
    removeItem(COLLECTIONS.SUBJECTS, subjectId);
    emitUpdate();
  };

  const saveAttendanceBatch = (records, actor) => {
    records.forEach((rec) => {
      const id = `${rec.classId}_${rec.date}_${rec.studentId}`;
      upsertItem(COLLECTIONS.ATTENDANCE, id, rec);
    });
    if (records.length > 0) {
      appendAuditLog({
        actorName: actor?.name || records[0].markedByName || 'Teacher',
        actorRole: actor?.role || 'teacher',
        action: 'ATTENDANCE_MARKED',
        target: `${records[0].className || 'Class'} (${records[0].date})`,
        details: `Updated ${records.length} student record(s)`,
      });
    }
    emitUpdate();
  };

  const deleteAttendanceRecord = (recordId) => {
    removeItem(COLLECTIONS.ATTENDANCE, recordId);
    emitUpdate();
  };

  const createAssignment = (data, actor) => {
    const cls = classes.find((c) => c.id === data.classId);
    const sub = subjects.find((s) => s.id === data.subjectId);
    const created = insertItem(COLLECTIONS.ASSIGNMENTS, {
      ...data,
      className: cls ? cls.name : data.className || '',
      subjectName: sub ? sub.name : data.subjectName || '',
      status: data.status || 'active',
    });
    appendAuditLog({
      actorName: actor?.name || data.teacherName || 'Teacher',
      actorRole: actor?.role || 'teacher',
      action: 'ASSIGNMENT_CREATED',
      target: created.title,
      details: `${created.className} • Due ${created.dueDate}`,
    });
    emitUpdate();
    return created;
  };

  const editAssignment = (assignmentId, updates) => {
    const cls = classes.find((c) => c.id === updates.classId);
    const sub = subjects.find((s) => s.id === updates.subjectId);
    const updated = updateItem(COLLECTIONS.ASSIGNMENTS, assignmentId, {
      ...updates,
      className: cls ? cls.name : updates.className || '',
      subjectName: sub ? sub.name : updates.subjectName || '',
    });
    emitUpdate();
    return updated;
  };

  const deleteAssignment = (assignmentId) => {
    removeItem(COLLECTIONS.ASSIGNMENTS, assignmentId);
    const remainingSubs = getCollection(COLLECTIONS.SUBMISSIONS).filter(
      (s) => s.assignmentId !== assignmentId
    );
    setCollection(COLLECTIONS.SUBMISSIONS, remainingSubs);
    emitUpdate();
  };

  const submitAssignment = (data) => {
    const id = `${data.assignmentId}_${data.studentId}`;
    const saved = upsertItem(COLLECTIONS.SUBMISSIONS, id, {
      ...data,
      submittedAt: new Date().toISOString(),
      status: data.status || 'submitted',
    });
    appendAuditLog({
      actorName: data.studentName,
      actorRole: 'student',
      action: 'ASSIGNMENT_SUBMITTED',
      target: data.assignmentTitle,
      details: data.fileName ? `Attached: ${data.fileName}` : 'Text submission',
    });
    emitUpdate();
    return saved;
  };

  const gradeSubmission = (submissionId, { marks, maxMarks, feedback, gradedBy }) => {
    const updated = updateItem(COLLECTIONS.SUBMISSIONS, submissionId, {
      marks: Number(marks),
      maxMarks: Number(maxMarks),
      feedback: feedback || '',
      gradedBy,
      gradedAt: new Date().toISOString(),
      status: 'graded',
    });
    appendAuditLog({
      actorName: gradedBy || 'Teacher',
      actorRole: 'teacher',
      action: 'SUBMISSION_GRADED',
      target: `${updated.studentName} — ${updated.assignmentTitle}`,
      details: `Score: ${marks}/${maxMarks}`,
    });
    emitUpdate();
    return updated;
  };

  const createMaterial = (data) => {
    const cls = classes.find((c) => c.id === data.classId);
    const sub = subjects.find((s) => s.id === data.subjectId);
    const created = insertItem(COLLECTIONS.MATERIALS, {
      ...data,
      className: cls ? cls.name : data.className || 'All Classes',
      subjectName: sub ? sub.name : data.subjectName || 'General',
    });
    appendAuditLog({
      actorName: data.uploadedByName || 'Teacher',
      actorRole: 'teacher',
      action: 'MATERIAL_UPLOADED',
      target: created.title,
      details: created.className,
    });
    emitUpdate();
    return created;
  };

  const editMaterial = (materialId, updates) => {
    const cls = classes.find((c) => c.id === updates.classId);
    const sub = subjects.find((s) => s.id === updates.subjectId);
    const updated = updateItem(COLLECTIONS.MATERIALS, materialId, {
      ...updates,
      className: cls ? cls.name : updates.className || 'All Classes',
      subjectName: sub ? sub.name : updates.subjectName || 'General',
    });
    emitUpdate();
    return updated;
  };

  const deleteMaterial = (materialId) => {
    removeItem(COLLECTIONS.MATERIALS, materialId);
    emitUpdate();
  };

  const createAnnouncement = (data) => {
    const cls = classes.find((c) => c.id === data.classId);
    const created = insertItem(COLLECTIONS.ANNOUNCEMENTS, {
      ...data,
      className: cls ? cls.name : data.className || '',
    });
    appendAuditLog({
      actorName: data.authorName || 'Coordinator',
      actorRole: data.authorRole || 'teacher',
      action: 'ANNOUNCEMENT_PUBLISHED',
      target: created.title,
      details: `Audience: ${created.audience}`,
    });
    emitUpdate();
    return created;
  };

  const editAnnouncement = (announcementId, updates) => {
    const cls = classes.find((c) => c.id === updates.classId);
    const updated = updateItem(COLLECTIONS.ANNOUNCEMENTS, announcementId, {
      ...updates,
      className: cls ? cls.name : updates.className || '',
    });
    emitUpdate();
    return updated;
  };

  const deleteAnnouncement = (announcementId) => {
    removeItem(COLLECTIONS.ANNOUNCEMENTS, announcementId);
    emitUpdate();
  };

  const createTimetableSlot = (data) => {
    const cls = classes.find((c) => c.id === data.classId);
    const sub = subjects.find((s) => s.id === data.subjectId);
    const teacher = teachers.find((t) => t.id === data.teacherId);
    const created = insertItem(COLLECTIONS.TIMETABLE, {
      ...data,
      className: cls ? cls.name : data.className || '',
      subjectName: sub ? sub.name : data.subjectName || '',
      teacherName: teacher ? teacher.name : data.teacherName || '',
    });
    emitUpdate();
    return created;
  };

  const editTimetableSlot = (slotId, updates) => {
    const cls = classes.find((c) => c.id === updates.classId);
    const sub = subjects.find((s) => s.id === updates.subjectId);
    const teacher = teachers.find((t) => t.id === updates.teacherId);
    const updated = updateItem(COLLECTIONS.TIMETABLE, slotId, {
      ...updates,
      className: cls ? cls.name : updates.className || '',
      subjectName: sub ? sub.name : updates.subjectName || '',
      teacherName: teacher ? teacher.name : updates.teacherName || '',
    });
    emitUpdate();
    return updated;
  };

  const deleteTimetableSlot = (slotId) => {
    removeItem(COLLECTIONS.TIMETABLE, slotId);
    emitUpdate();
  };

  const updatePortalSettings = (updates) => {
    const next = saveSettings(updates);
    emitUpdate();
    return next;
  };

  const seedSampleData = () => {
    loadSampleDataset();
    emitUpdate();
  };

  const resetAllPortalData = () => {
    resetDatabase();
    emitUpdate();
  };

  const importBackupData = (json) => {
    importAllData(json);
    emitUpdate();
  };

  return (
    <DataContext.Provider
      value={{
        users,
        students,
        teachers,
        admins,
        classes,
        subjects,
        attendance,
        assignments,
        submissions,
        materials,
        announcements,
        timetable,
        auditLogs,
        settings,
        storageInfo,
        refreshAll,
        recordAudit,
        createUserAccount,
        updateUserAccount,
        deleteUserAccount,
        createClass,
        editClass,
        deleteClass,
        createSubject,
        editSubject,
        deleteSubject,
        saveAttendanceBatch,
        deleteAttendanceRecord,
        createAssignment,
        editAssignment,
        deleteAssignment,
        submitAssignment,
        gradeSubmission,
        createMaterial,
        editMaterial,
        deleteMaterial,
        createAnnouncement,
        editAnnouncement,
        deleteAnnouncement,
        createTimetableSlot,
        editTimetableSlot,
        deleteTimetableSlot,
        updatePortalSettings,
        seedSampleData,
        resetAllPortalData,
        exportAllData,
        importBackupData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within DataProvider');
  }
  return ctx;
}
