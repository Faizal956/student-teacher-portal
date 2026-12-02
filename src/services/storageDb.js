const DB_PREFIX = 'sparsh_setu_v1_';

export const COLLECTIONS = {
  USERS: 'users',
  CLASSES: 'classes',
  SUBJECTS: 'subjects',
  ATTENDANCE: 'attendance',
  ASSIGNMENTS: 'assignments',
  SUBMISSIONS: 'submissions',
  MATERIALS: 'materials',
  ANNOUNCEMENTS: 'announcements',
  TIMETABLE: 'timetable',
  AUDIT_LOGS: 'auditLogs',
  SETTINGS: 'settings',
  SESSION: 'session',
};

const DEFAULT_SETTINGS = {
  id: 'portal_settings',
  organizationName: 'Sparsh Setu',
  tagline: 'Bridging Hearts & Lives',
  academicYear: '2026–2027',
  supportEmail: 'contact@sparshsetu.org',
  supportPhone: '+91 98100 00000',
  address: 'Sparsh Setu Learning Center, New Delhi',
  allowStudentRegistration: true,
  allowTeacherRegistration: true,
};

export const COMPANION_GUIDES = [
  {
    id: 'panda',
    name: 'Pippo the Panda',
    shortName: 'Pippo',
    emoji: '🐼',
    bgClass: 'bg-sky-100',
    quotes: [
      "Hi! I'm Pippo, your study partner! Remember: Every challenge you solve makes you super smart! 🐼💖",
      'Bamboo-tiful progress today! Check your homework worksheets and collect golden stars! 🌟',
      'Small steps every single day lead to giant victories! Keep going, superstar! 🚀',
    ],
  },
  {
    id: 'owl',
    name: 'Ollie the Owl',
    shortName: 'Ollie',
    emoji: '🦉',
    bgClass: 'bg-amber-100',
    quotes: [
      "Hoo-ray! I'm Ollie the Owl! Curious minds ask great questions and read every day! 🦉📚",
      'Wise learners review their study materials before homework time. You got this! ✨',
      'Stay focused and shine bright—your Reading Master badge is waiting! 🏅',
    ],
  },
  {
    id: 'fox',
    name: 'Foxy the Fox',
    shortName: 'Foxy',
    emoji: '🦊',
    bgClass: 'bg-orange-100',
    quotes: [
      "Hey buddy! I'm Foxy! Quick thinking and daily attendance make you unstoppable! 🦊⚡",
      'Try solving one extra math puzzle today—let us unlock Math Whiz together! 🧮',
      'Showing up on time earns shiny attendance stamps! Keep that streak alive! 🌟',
    ],
  },
  {
    id: 'lion',
    name: 'Leo the Lion',
    shortName: 'Leo',
    emoji: '🦁',
    bgClass: 'bg-yellow-100',
    quotes: [
      "Roar! I'm Leo! Be brave, try your best on every assignment, and never give up! 🦁👑",
      'True champions help their classmates and celebrate every milestone! 🏆',
      'Your courage to learn makes Sparsh Setu proud every single day! 💛',
    ],
  },
];

export const ACHIEVEMENT_BADGES = [
  {
    id: 'reading_master',
    title: 'Reading Master',
    level: 'GOLD STAR LEVEL',
    description: 'Complete at least 1 assignment or explore study materials.',
    icon: 'BookOpen',
  },
  {
    id: 'math_whiz',
    title: 'Math Whiz',
    level: 'GOLD STAR LEVEL',
    description: 'Score 80% or higher on a graded homework assignment.',
    icon: 'Calculator',
  },
  {
    id: 'attendance_star',
    title: 'Attendance Star',
    level: 'SILVER STREAK',
    description: 'Maintain 85%+ class attendance across recorded sessions.',
    icon: 'CalendarCheck',
  },
  {
    id: 'homework_hero',
    title: 'Homework Hero',
    level: 'GOLD STAR LEVEL',
    description: 'Submit 2 or more homework assignments on time.',
    icon: 'ClipboardCheck',
  },
  {
    id: 'super_helper',
    title: 'Super Star Learner',
    level: 'PLATINUM LEVEL',
    description: 'Awarded by educators or achieved 90%+ overall score.',
    icon: 'Award',
  },
];

export function hashPassword(password) {
  const input = `sparsh_setu_salt_v1::${String(password)}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const combined = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return `ss_${combined.toString(36)}_${(h1 >>> 0).toString(16)}`;
}

export function generateId(prefix = 'id') {
  const rand = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function getKey(collection) {
  return `${DB_PREFIX}${collection}`;
}

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      throw new Error(
        'Browser storage limit reached. Please remove large uploaded files or export & clear older records in Settings.'
      );
    }
    throw new Error('Unable to save data to local storage.');
  }
}

export function initializeDatabase() {
  const usersKey = getKey(COLLECTIONS.USERS);
  const existingUsers = safeRead(usersKey, null);

  if (!Array.isArray(existingUsers) || existingUsers.length === 0) {
    const now = new Date().toISOString();
    const defaultAdmin = {
      id: 'usr_admin_root',
      name: 'Sparsh Setu Admin',
      email: 'admin@sparshsetu.org',
      passwordHash: hashPassword('Admin@123'),
      role: 'admin',
      status: 'active',
      phone: '+91 98100 00000',
      designation: 'Program Director',
      createdAt: now,
      updatedAt: now,
    };
    safeWrite(usersKey, [defaultAdmin]);
  } else {
    const hasAdmin = existingUsers.some((u) => u.role === 'admin');
    if (!hasAdmin) {
      const now = new Date().toISOString();
      const defaultAdmin = {
        id: 'usr_admin_root',
        name: 'Sparsh Setu Admin',
        email: 'admin@sparshsetu.org',
        passwordHash: hashPassword('Admin@123'),
        role: 'admin',
        status: 'active',
        phone: '+91 98100 00000',
        designation: 'Program Director',
        createdAt: now,
        updatedAt: now,
      };
      safeWrite(usersKey, [defaultAdmin, ...existingUsers]);
    }
  }

  const settingsKey = getKey(COLLECTIONS.SETTINGS);
  if (!safeRead(settingsKey, null)) {
    safeWrite(settingsKey, DEFAULT_SETTINGS);
  }

  [
    COLLECTIONS.CLASSES,
    COLLECTIONS.SUBJECTS,
    COLLECTIONS.ATTENDANCE,
    COLLECTIONS.ASSIGNMENTS,
    COLLECTIONS.SUBMISSIONS,
    COLLECTIONS.MATERIALS,
    COLLECTIONS.ANNOUNCEMENTS,
    COLLECTIONS.TIMETABLE,
    COLLECTIONS.AUDIT_LOGS,
  ].forEach((col) => {
    const key = getKey(col);
    if (window.localStorage.getItem(key) === null) {
      safeWrite(key, []);
    }
  });
}

export function getCollection(collection) {
  const data = safeRead(getKey(collection), []);
  return Array.isArray(data) ? data : [];
}

export function setCollection(collection, items) {
  safeWrite(getKey(collection), items);
  return items;
}

export function getSettings() {
  return safeRead(getKey(COLLECTIONS.SETTINGS), DEFAULT_SETTINGS);
}

export function saveSettings(updates) {
  const current = getSettings();
  const next = { ...current, ...updates, updatedAt: new Date().toISOString() };
  safeWrite(getKey(COLLECTIONS.SETTINGS), next);
  return next;
}

export function getSession() {
  return safeRead(getKey(COLLECTIONS.SESSION), null);
}

export function setSession(sessionData) {
  if (!sessionData) {
    window.localStorage.removeItem(getKey(COLLECTIONS.SESSION));
    return null;
  }
  safeWrite(getKey(COLLECTIONS.SESSION), sessionData);
  return sessionData;
}

export function insertItem(collection, item) {
  const list = getCollection(collection);
  const now = new Date().toISOString();
  const record = {
    ...item,
    id: item.id || generateId(collection.slice(0, 3)),
    createdAt: item.createdAt || now,
    updatedAt: now,
  };
  setCollection(collection, [record, ...list]);
  return record;
}

export function updateItem(collection, id, updates) {
  const list = getCollection(collection);
  const now = new Date().toISOString();
  let updatedRecord = null;
  const next = list.map((item) => {
    if (item.id === id) {
      updatedRecord = { ...item, ...updates, updatedAt: now };
      return updatedRecord;
    }
    return item;
  });
  if (!updatedRecord) {
    throw new Error('Record not found.');
  }
  setCollection(collection, next);
  return updatedRecord;
}

export function upsertItem(collection, id, recordData) {
  const list = getCollection(collection);
  const now = new Date().toISOString();
  const idx = list.findIndex((item) => item.id === id);
  if (idx >= 0) {
    const updatedRecord = { ...list[idx], ...recordData, id, updatedAt: now };
    const next = [...list];
    next[idx] = updatedRecord;
    setCollection(collection, next);
    return updatedRecord;
  }
  const created = {
    ...recordData,
    id,
    createdAt: recordData.createdAt || now,
    updatedAt: now,
  };
  setCollection(collection, [created, ...list]);
  return created;
}

export function removeItem(collection, id) {
  const list = getCollection(collection);
  const next = list.filter((item) => item.id !== id);
  setCollection(collection, next);
  return next;
}

export function appendAuditLog({ actorName, actorRole, action, target, details = '' }) {
  const logs = getCollection(COLLECTIONS.AUDIT_LOGS);
  const entry = {
    id: generateId('aud'),
    actorName: actorName || 'System',
    actorRole: actorRole || 'system',
    action,
    target,
    details,
    timestamp: new Date().toISOString(),
  };
  setCollection(COLLECTIONS.AUDIT_LOGS, [entry, ...logs].slice(0, 150));
  return entry;
}

export function readFileAsDataUrl(file, maxSizeBytes = 1.5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }
    if (file.size > maxSizeBytes) {
      reject(
        new Error(
          `File "${file.name}" exceeds the 1.5 MB browser storage limit. Please upload a smaller file or attach an external resource URL.`
        )
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileSize: file.size,
        dataUrl: reader.result,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export function getStorageUsageInfo() {
  let bytes = 0;
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(DB_PREFIX)) {
      const val = window.localStorage.getItem(key) || '';
      bytes += key.length + val.length;
    }
  }
  return {
    bytes: bytes * 2,
    kb: Math.round((bytes * 2) / 1024),
  };
}

export function exportAllData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'Sparsh Setu Portal',
    version: 2,
    data: {},
  };
  Object.values(COLLECTIONS).forEach((col) => {
    if (col === COLLECTIONS.SESSION) return;
    if (col === COLLECTIONS.SETTINGS) {
      payload.data[col] = getSettings();
    } else {
      payload.data[col] = getCollection(col);
    }
  });
  return payload;
}

export function importAllData(payload) {
  if (!payload || !payload.data || typeof payload.data !== 'object') {
    throw new Error('Invalid backup JSON file.');
  }
  Object.values(COLLECTIONS).forEach((col) => {
    if (col === COLLECTIONS.SESSION) return;
    if (col === COLLECTIONS.SETTINGS && payload.data[col]) {
      safeWrite(getKey(col), payload.data[col]);
    } else if (Array.isArray(payload.data[col])) {
      setCollection(col, payload.data[col]);
    }
  });
  initializeDatabase();
}

export function resetDatabase() {
  Object.values(COLLECTIONS).forEach((col) => {
    if (col === COLLECTIONS.SESSION) return;
    window.localStorage.removeItem(getKey(col));
  });
  initializeDatabase();
}

export function loadSampleDataset() {
  const now = new Date();
  const iso = (daysOffset = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString();
  };
  const dateStr = (daysOffset = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().split('T')[0];
  };

  const existingUsers = getCollection(COLLECTIONS.USERS);
  const adminUser =
    existingUsers.find((u) => u.role === 'admin') || {
      id: 'usr_admin_root',
      name: 'Sparsh Setu Admin',
      email: 'admin@sparshsetu.org',
      passwordHash: hashPassword('Admin@123'),
      role: 'admin',
      status: 'active',
      phone: '+91 98100 00000',
      designation: 'Program Director',
      createdAt: iso(-30),
      updatedAt: iso(-30),
    };

  const classes = [
    {
      id: 'cls_grade_6',
      name: 'Grade 6',
      section: 'Morning Cohort',
      academicYear: '2026–2027',
      teacherId: 'usr_tch_lead',
      teacherName: 'Lead Educator',
      description: 'Middle school foundational literacy, numeracy, and curiosity cohort.',
      createdAt: iso(-25),
      updatedAt: iso(-25),
    },
    {
      id: 'cls_grade_8',
      name: 'Grade 8 - Lotus',
      section: 'Afternoon Cohort',
      academicYear: '2026–2027',
      teacherId: 'usr_tch_ananya',
      teacherName: 'Ananya Sharma',
      description: 'STEM & English fluency cohort.',
      createdAt: iso(-25),
      updatedAt: iso(-25),
    },
  ];

  const subjects = [
    {
      id: 'sub_math_6',
      name: 'Mathematics',
      code: 'MATH-06',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      teacherId: 'usr_tch_lead',
      teacherName: 'Lead Educator',
      description: 'Fractions, decimals, geometry, and word problems.',
      createdAt: iso(-24),
      updatedAt: iso(-24),
    },
    {
      id: 'sub_eng_6',
      name: 'English Reading & Grammar',
      code: 'ENG-06',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      teacherId: 'usr_tch_lead',
      teacherName: 'Lead Educator',
      description: 'Comprehension stories, vocabulary, and creative writing.',
      createdAt: iso(-24),
      updatedAt: iso(-24),
    },
    {
      id: 'sub_sci_8',
      name: 'Applied Science',
      code: 'SCI-08',
      classId: 'cls_grade_8',
      className: 'Grade 8 - Lotus',
      teacherId: 'usr_tch_ananya',
      teacherName: 'Ananya Sharma',
      description: 'Everyday science experiments and environment studies.',
      createdAt: iso(-24),
      updatedAt: iso(-24),
    },
  ];

  const users = [
    adminUser,
    {
      id: 'usr_tch_lead',
      name: 'Lead Educator',
      email: 'teacher@sparshsetu.org',
      passwordHash: hashPassword('Teacher@123'),
      role: 'teacher',
      status: 'active',
      phone: '+91 98111 22334',
      specialization: 'Foundational STEM & Literacy',
      qualification: 'M.Ed., Volunteer Lead',
      assignedClassIds: ['cls_grade_6'],
      createdAt: iso(-25),
      updatedAt: iso(-25),
    },
    {
      id: 'usr_tch_ananya',
      name: 'Ananya Sharma',
      email: 'ananya@sparshsetu.org',
      passwordHash: hashPassword('Teacher@123'),
      role: 'teacher',
      status: 'active',
      phone: '+91 98222 33445',
      specialization: 'Applied Science',
      qualification: 'M.Sc., B.Ed.',
      assignedClassIds: ['cls_grade_8'],
      createdAt: iso(-24),
      updatedAt: iso(-24),
    },
    {
      id: 'usr_stu_sahil',
      name: 'Sahil Singh',
      email: 'sahil@sparshsetu.org',
      passwordHash: hashPassword('Student@123'),
      role: 'student',
      status: 'active',
      classId: 'cls_grade_6',
      rollNumber: 'SS-601',
      age: 15,
      school: 'govt high school',
      phone: '9145473333',
      guardianName: 'Rajesh Singh',
      guardianPhone: '9145473333',
      companionId: 'panda',
      awardedBadges: [],
      address: 'Kalyanpuri Community Block, New Delhi',
      createdAt: iso(-20),
      updatedAt: iso(-20),
    },
    {
      id: 'usr_stu_priya',
      name: 'Priya Kumari',
      email: 'priya@sparshsetu.org',
      passwordHash: hashPassword('Student@123'),
      role: 'student',
      status: 'active',
      classId: 'cls_grade_8',
      rollNumber: 'SS-801',
      age: 14,
      school: 'Sarvodaya Vidyalaya',
      phone: '9722222334',
      guardianName: 'Sunita Devi',
      guardianPhone: '9722222330',
      companionId: 'owl',
      awardedBadges: ['reading_master'],
      address: 'Trilokpuri Sector 4, New Delhi',
      createdAt: iso(-20),
      updatedAt: iso(-20),
    },
  ];

  const attendance = [
    {
      id: `cls_grade_6_${dateStr(-2)}_usr_stu_sahil`,
      studentId: 'usr_stu_sahil',
      studentName: 'Sahil Singh',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      date: dateStr(-2),
      status: 'present',
      remarks: 'Active participation',
      markedBy: 'usr_tch_lead',
      markedByName: 'Lead Educator',
      createdAt: iso(-2),
      updatedAt: iso(-2),
    },
    {
      id: `cls_grade_6_${dateStr(-1)}_usr_stu_sahil`,
      studentId: 'usr_stu_sahil',
      studentName: 'Sahil Singh',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      date: dateStr(-1),
      status: 'present',
      remarks: '',
      markedBy: 'usr_tch_lead',
      markedByName: 'Lead Educator',
      createdAt: iso(-1),
      updatedAt: iso(-1),
    },
    {
      id: `cls_grade_8_${dateStr(-1)}_usr_stu_priya`,
      studentId: 'usr_stu_priya',
      studentName: 'Priya Kumari',
      classId: 'cls_grade_8',
      className: 'Grade 8 - Lotus',
      date: dateStr(-1),
      status: 'present',
      remarks: '',
      markedBy: 'usr_tch_ananya',
      markedByName: 'Ananya Sharma',
      createdAt: iso(-1),
      updatedAt: iso(-1),
    },
  ];

  const assignments = [
    {
      id: 'asg_math_fractions',
      title: 'Fractions & Word Problems Worksheet',
      description: 'Complete exercises 1 to 8 from the fractions practice sheet.',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      subjectId: 'sub_math_6',
      subjectName: 'Mathematics',
      teacherId: 'usr_tch_lead',
      teacherName: 'Lead Educator',
      dueDate: dateStr(4),
      maxMarks: 25,
      status: 'active',
      createdAt: iso(-2),
      updatedAt: iso(-2),
    },
    {
      id: 'asg_eng_story',
      title: 'My Favorite Hero — Short Paragraph',
      description: 'Write 150 words about someone who inspires you to learn and grow.',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      subjectId: 'sub_eng_6',
      subjectName: 'English Reading & Grammar',
      teacherId: 'usr_tch_lead',
      teacherName: 'Lead Educator',
      dueDate: dateStr(6),
      maxMarks: 20,
      status: 'active',
      createdAt: iso(-1),
      updatedAt: iso(-1),
    },
  ];

  const submissions = [];

  const materials = [
    {
      id: 'mat_fractions_pdf',
      title: 'Visual Guide to Fractions & Ratios (PDF)',
      description: 'Illustrated step-by-step worksheet for Grade 6 learners.',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      subjectId: 'sub_math_6',
      subjectName: 'Mathematics',
      type: 'link',
      externalUrl: 'https://www.khanacademy.org/math/arithmetic/fraction-arithmetic',
      uploadedBy: 'usr_tch_lead',
      uploadedByName: 'Lead Educator',
      createdAt: iso(-3),
      updatedAt: iso(-3),
    },
    {
      id: 'mat_english_stories',
      title: 'Illustrated English Reading Pack',
      description: 'Short comprehension stories with vocabulary exercises.',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      subjectId: 'sub_eng_6',
      subjectName: 'English Reading & Grammar',
      type: 'link',
      externalUrl: 'https://storyweaver.org.in/',
      uploadedBy: 'usr_tch_lead',
      uploadedByName: 'Lead Educator',
      createdAt: iso(-2),
      updatedAt: iso(-2),
    },
  ];

  const announcements = [
    {
      id: 'ann_welcome_session',
      title: 'Welcome to Sparsh Setu — New Learning Term Active!',
      content:
        'Students can log into My Student Castle to check homework worksheets, attendance stars, and achievement badges!',
      audience: 'all',
      priority: 'important',
      pinned: true,
      authorId: 'usr_tch_lead',
      authorName: 'Lead Educator',
      authorRole: 'teacher',
      createdAt: iso(-3),
      updatedAt: iso(-3),
    },
  ];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDay = days[(now.getDay() + 6) % 7] || 'Monday';
  const timetable = [
    {
      id: 'tt_1',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      subjectId: 'sub_math_6',
      subjectName: 'Mathematics',
      teacherId: 'usr_tch_lead',
      teacherName: 'Lead Educator',
      dayOfWeek: todayDay,
      startTime: '09:30',
      endTime: '10:30',
      room: 'Room 101',
      createdAt: iso(-5),
      updatedAt: iso(-5),
    },
    {
      id: 'tt_2',
      classId: 'cls_grade_6',
      className: 'Grade 6',
      subjectId: 'sub_eng_6',
      subjectName: 'English Reading & Grammar',
      teacherId: 'usr_tch_lead',
      teacherName: 'Lead Educator',
      dayOfWeek: todayDay,
      startTime: '11:00',
      endTime: '12:00',
      room: 'Room 101',
      createdAt: iso(-5),
      updatedAt: iso(-5),
    },
  ];

  const auditLogs = [
    {
      id: 'aud_seed_1',
      actorName: 'Lead Educator',
      actorRole: 'teacher',
      action: 'ATTENDANCE_MARKED',
      target: 'Grade 6',
      details: 'Marked daily attendance for Sahil Singh (Present)',
      timestamp: iso(-1),
    },
    {
      id: 'aud_seed_2',
      actorName: 'Lead Educator',
      actorRole: 'teacher',
      action: 'MATERIAL_UPLOADED',
      target: 'Visual Guide to Fractions & Ratios (PDF)',
      details: 'Published curriculum resource for Grade 6',
      timestamp: iso(-3),
    },
  ];

  setCollection(COLLECTIONS.USERS, users);
  setCollection(COLLECTIONS.CLASSES, classes);
  setCollection(COLLECTIONS.SUBJECTS, subjects);
  setCollection(COLLECTIONS.ATTENDANCE, attendance);
  setCollection(COLLECTIONS.ASSIGNMENTS, assignments);
  setCollection(COLLECTIONS.SUBMISSIONS, submissions);
  setCollection(COLLECTIONS.MATERIALS, materials);
  setCollection(COLLECTIONS.ANNOUNCEMENTS, announcements);
  setCollection(COLLECTIONS.TIMETABLE, timetable);
  setCollection(COLLECTIONS.AUDIT_LOGS, auditLogs);
}
