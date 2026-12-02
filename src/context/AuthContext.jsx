import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  appendAuditLog,
  COLLECTIONS,
  generateId,
  getCollection,
  getSession,
  hashPassword,
  initializeDatabase,
  insertItem,
  setSession,
  updateItem,
} from '../services/storageDb';

const AuthContext = createContext(null);

function normalizePhone(val) {
  return String(val || '').replace(/\D/g, '').slice(-10);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncSessionUser = useCallback(() => {
    initializeDatabase();
    const session = getSession();
    if (!session || !session.userId) {
      setCurrentUser(null);
      return null;
    }
    const users = getCollection(COLLECTIONS.USERS);
    const found = users.find((u) => u.id === session.userId) || null;
    if (!found) {
      setSession(null);
      setCurrentUser(null);
      return null;
    }
    const { passwordHash, ...safeUser } = found;
    setCurrentUser(safeUser);
    return safeUser;
  }, []);

  useEffect(() => {
    syncSessionUser();
    setLoading(false);

    const handleStorage = () => {
      syncSessionUser();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('sparsh_db_updated', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('sparsh_db_updated', handleStorage);
    };
  }, [syncSessionUser]);

  const notifyChange = () => {
    window.dispatchEvent(new Event('sparsh_db_updated'));
  };

  const login = async ({ email, password, expectedRole }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Please enter both email address and password.');
    }

    const users = getCollection(COLLECTIONS.USERS);
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user || user.passwordHash !== hashPassword(password)) {
      throw new Error('Invalid email or password. Please check your credentials.');
    }

    if (expectedRole && user.role !== expectedRole) {
      const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);
      throw new Error(`This account belongs to a ${roleLabel}. Please switch to the ${roleLabel} option.`);
    }

    if (user.status === 'suspended') {
      throw new Error('Your account has been suspended. Please contact the Sparsh Setu Administrator.');
    }

    setSession({ userId: user.id, loggedInAt: new Date().toISOString() });
    const { passwordHash, ...safeUser } = user;
    setCurrentUser(safeUser);
    notifyChange();
    return safeUser;
  };

  const loginStudentCastle = async ({ fullName, parentPhone, companionId = 'panda' }) => {
    const cleanName = String(fullName || '').trim().toLowerCase();
    const cleanPhone = normalizePhone(parentPhone);

    if (!cleanName || cleanPhone.length < 7) {
      throw new Error("Please enter your full name and your parent's phone number.");
    }

    const users = getCollection(COLLECTIONS.USERS);
    const student = users.find((u) => {
      if (u.role !== 'student') return false;
      const nameMatch = u.name.trim().toLowerCase() === cleanName;
      const gPhone = normalizePhone(u.guardianPhone);
      const uPhone = normalizePhone(u.phone);
      return nameMatch && (gPhone === cleanPhone || uPhone === cleanPhone);
    });

    if (!student) {
      throw new Error(
        'No matching student found. Check the spelling of your name & parent phone, or register below!'
      );
    }

    if (student.status === 'suspended') {
      throw new Error('Your student account is paused. Please ask your teacher for help.');
    }

    const updated = updateItem(COLLECTIONS.USERS, student.id, {
      companionId: companionId || student.companionId || 'panda',
    });

    setSession({ userId: updated.id, loggedInAt: new Date().toISOString() });
    const { passwordHash, ...safeUser } = updated;
    setCurrentUser(safeUser);
    notifyChange();
    return safeUser;
  };

  const registerStudent = async ({
    name,
    email,
    password,
    phone = '',
    classId = '',
    rollNumber = '',
    age = '',
    school = '',
    guardianName = '',
    guardianPhone = '',
    address = '',
    companionId = 'panda',
  }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const users = getCollection(COLLECTIONS.USERS);
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser = insertItem(COLLECTIONS.USERS, {
      id: generateId('stu'),
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashPassword(password),
      role: 'student',
      status: 'active',
      phone: phone.trim(),
      classId,
      rollNumber: rollNumber.trim() || `SS-${Math.floor(100 + Math.random() * 900)}`,
      age: age ? Number(age) : '',
      school: school.trim(),
      guardianName: guardianName.trim(),
      guardianPhone: guardianPhone.trim() || phone.trim(),
      address: address.trim(),
      companionId,
      awardedBadges: [],
    });

    appendAuditLog({
      actorName: newUser.name,
      actorRole: 'student',
      action: 'STUDENT_REGISTERED',
      target: newUser.name,
      details: 'Self-registered via Student Portal',
    });

    setSession({ userId: newUser.id, loggedInAt: new Date().toISOString() });
    const { passwordHash, ...safeUser } = newUser;
    setCurrentUser(safeUser);
    notifyChange();
    return safeUser;
  };

  const registerTeacher = async ({
    name,
    email,
    password,
    phone = '',
    specialization = '',
    qualification = '',
  }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const users = getCollection(COLLECTIONS.USERS);
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser = insertItem(COLLECTIONS.USERS, {
      id: generateId('tch'),
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashPassword(password),
      role: 'teacher',
      status: 'pending',
      phone: phone.trim(),
      specialization: specialization.trim(),
      qualification: qualification.trim(),
      assignedClassIds: [],
    });

    appendAuditLog({
      actorName: newUser.name,
      actorRole: 'teacher',
      action: 'TEACHER_ONBOARDING_SUBMITTED',
      target: newUser.email,
      details: 'Pending Administrator approval',
    });

    setSession({ userId: newUser.id, loggedInAt: new Date().toISOString() });
    const { passwordHash, ...safeUser } = newUser;
    setCurrentUser(safeUser);
    notifyChange();
    return safeUser;
  };

  const resetPassword = async ({ email, newPassword }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const users = getCollection(COLLECTIONS.USERS);
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      throw new Error('No account was found with that email address.');
    }
    updateItem(COLLECTIONS.USERS, user.id, {
      passwordHash: hashPassword(newPassword),
    });
    notifyChange();
    return true;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    if (!currentUser) throw new Error('Not authenticated.');
    const users = getCollection(COLLECTIONS.USERS);
    const user = users.find((u) => u.id === currentUser.id);
    if (!user) throw new Error('User record not found.');
    if (user.passwordHash !== hashPassword(currentPassword)) {
      throw new Error('Current password is incorrect.');
    }
    updateItem(COLLECTIONS.USERS, user.id, {
      passwordHash: hashPassword(newPassword),
    });
    notifyChange();
    return true;
  };

  const updateOwnProfile = async (updates) => {
    if (!currentUser) throw new Error('Not authenticated.');
    const allowedFields = [
      'name',
      'phone',
      'address',
      'guardianName',
      'guardianPhone',
      'specialization',
      'qualification',
      'designation',
      'avatarUrl',
      'companionId',
      'school',
      'age',
    ];
    const sanitized = {};
    allowedFields.forEach((key) => {
      if (key in updates) {
        sanitized[key] = typeof updates[key] === 'string' ? updates[key].trim() : updates[key];
      }
    });
    const updated = updateItem(COLLECTIONS.USERS, currentUser.id, sanitized);
    const { passwordHash, ...safeUser } = updated;
    setCurrentUser(safeUser);
    notifyChange();
    return safeUser;
  };

  const logout = () => {
    setSession(null);
    setCurrentUser(null);
    notifyChange();
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        login,
        loginStudentCastle,
        registerStudent,
        registerTeacher,
        resetPassword,
        changePassword,
        updateOwnProfile,
        logout,
        syncSessionUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
