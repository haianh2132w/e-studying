import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_USERS,
  INITIAL_COURSES,
  INITIAL_CHAPTERS,
  INITIAL_LESSONS,
  INITIAL_QUIZZES,
  INITIAL_CLASSES,
  INITIAL_POSTERS,
  INITIAL_SETTINGS,
  INITIAL_ENROLLMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_FLASHCARD_DECKS
} from '../data/mockDatabase';
import { api, getCookie } from '../services/api';
import {
  adaptUser,
  adaptCourse,
  adaptClass,
  adaptPost,
  adaptSetting,
  adaptEnrollment,
  adaptFlashcardDeck
} from '../services/adapters';

import { formatVND } from '../utils/format';
import { validatePasswordComplexity, sanitizeInput, generateToken } from '../utils/security';

export { formatVND, validatePasswordComplexity, sanitizeInput };

const AppContext = createContext(null);

const SESSION_KEY = 'programmize_session';
const LAST_ACCOUNT_KEY = 'programmize_last_account';
const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes idle timeout (Section 5.5)
const REMEMBER_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days when Remember Me is checked

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredSession(session, rememberMe) {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore storage quota errors
  }
}

function clearStoredSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem('programmize_current_user');
  } catch {
    // ignore
  }
}

function readLastAccount() {
  try {
    const raw = localStorage.getItem(LAST_ACCOUNT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLastAccount(user) {
  if (!user) return;
  try {
    localStorage.setItem(
      LAST_ACCOUNT_KEY,
      JSON.stringify({
        user_id: user.user_id || user.id,
        fullname: user.fullname || user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url
      })
    );
  } catch {
    // ignore
  }
}

export function AppProvider({ children }) {
  const loadState = (key, fallback) => {
    try {
      const saved = localStorage.getItem(`programmize_${key}`);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const hasNonAsciiText = (text) => typeof text === 'string' && /[\u00C0-\u024F\u1E00-\u1EFF\u4E00-\u9FFF]/.test(text);

  const migrateCachedCourses = (list) => {
    if (!Array.isArray(list)) return INITIAL_COURSES;
    const defaultById = new Map(INITIAL_COURSES.map((c) => [Number(c.course_id), c]));
    return list.map((c) => {
      const def = defaultById.get(Number(c.course_id));
      if (!def) return c;
      if (Number(c.course_id) === 12 && (c.course_name === '\u4E2D\u6587' || c.course_name === 'Mandarin Chinese for IT')) {
        return { ...def };
      }
      return {
        ...c,
        description: hasNonAsciiText(c.description) ? def.description : c.description,
        instructor_name: c.instructor_name === 'C\u01B0\u01A1ng Ch\u00F2' ? def.instructor_name : c.instructor_name
      };
    });
  };

  const migrateCachedClasses = (list) => {
    if (!Array.isArray(list)) return INITIAL_CLASSES;
    const defaultById = new Map(INITIAL_CLASSES.map((c) => [Number(c.class_id), c]));
    return list.map((c) => {
      const def = defaultById.get(Number(c.class_id));
      if (!def) return c;
      const defaultLessonById = new Map((def.syllabus?.lessons || []).map((l) => [Number(l.lesson_id), l]));
      const mergedLessons = Array.isArray(c.syllabus?.lessons)
        ? c.syllabus.lessons.map((l, idx) => {
            const defL = defaultLessonById.get(Number(l.lesson_id)) || def.syllabus?.lessons?.[idx];
            if (!defL) return l;
            return {
              ...defL,
              ...l,
              sessionNo: l.sessionNo ?? defL.sessionNo ?? idx + 1,
              status: l.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
              record_url: l.record_url ?? defL.record_url ?? '',
              material_url: l.material_url ?? defL.material_url ?? '',
              assignment: l.assignment ?? defL.assignment ?? '',
              scheduled_at: l.scheduled_at ?? defL.scheduled_at ?? ''
            };
          })
        : def.syllabus?.lessons || [];
      return {
        ...c,
        description: hasNonAsciiText(c.description) ? def.description : c.description,
        instructor_name: c.instructor_name === 'C\u01B0\u01A1ng Ch\u00F2' ? def.instructor_name : c.instructor_name,
        included_course_ids:
          Array.isArray(c.included_course_ids) && c.included_course_ids.length >= (def.included_course_ids || []).length
            ? c.included_course_ids
            : def.included_course_ids || [],
        announcements:
          Array.isArray(c.announcements) && c.announcements.length > 0
            ? c.announcements
            : def.announcements || [],
        syllabus: {
          ...(def.syllabus || {}),
          ...(c.syllabus || {}),
          lessons: mergedLessons
        }
      };
    });
  };

  const migrateCachedUsers = (list) => {
    if (!Array.isArray(list)) return INITIAL_USERS;
    const defaultById = new Map(INITIAL_USERS.map((u) => [Number(u.user_id), u]));
    try {
      if (localStorage.getItem('programmize_accounts_clean_v1') !== '1') {
        localStorage.setItem('programmize_accounts_clean_v1', '1');
        // Upgrade the 14 default seeded accounts to clean professional names/usernames/emails while preserving custom registered users
        return list.map((u) => {
          const def = defaultById.get(Number(u.user_id));
          return def ? { ...u, fullname: def.fullname, username: def.username, email: def.email, password_plain: def.password_plain, role: def.role, role_id: def.role_id } : u;
        });
      }
    } catch {
      // ignore
    }
    return list;
  };

  const migrateCachedAuditLogs = (list) => {
    if (!Array.isArray(list)) return INITIAL_AUDIT_LOGS;
    return list.map((l) =>
      typeof l.details === 'string' && l.details.includes('C\u01B0\u01A1ng Ch\u00F2')
        ? { ...l, details: l.details.replace(/C\u01B0\u01A1ng Ch\u00F2/g, 'Prof. Alex Nguyen') }
        : l
    );
  };

  const mergeSeededOnce = (cached, defaults, idField, flagKey) => {
    if (!Array.isArray(cached)) return defaults;
    try {
      if (localStorage.getItem(flagKey) === '1') return cached;
      const existingIds = new Set(cached.map((item) => Number(item[idField])));
      const additions = defaults.filter((item) => !existingIds.has(Number(item[idField])));
      localStorage.setItem(flagKey, '1');
      return additions.length > 0 ? [...cached, ...additions] : cached;
    } catch {
      return cached;
    }
  };

  const replaceByIdsOnce = (cached, defaults, idField, targetIds, flagKey) => {
    if (!Array.isArray(cached)) return defaults;
    try {
      if (localStorage.getItem(flagKey) === '1') return cached;
      const targetSet = new Set(targetIds.map(Number));
      const defMap = new Map(defaults.map((item) => [Number(item[idField]), item]));
      localStorage.setItem(flagKey, '1');
      return cached.map((item) => {
        const id = Number(item[idField]);
        return targetSet.has(id) && defMap.has(id) ? defMap.get(id) : item;
      });
    } catch {
      return cached;
    }
  };

  // Backend live connection status: 'checking' | 'connected' | 'db_down' | 'offline'
  const [backendStatus, setBackendStatus] = useState('checking');
  const isLive = backendStatus === 'connected';

  const [users, setUsers] = useState(() => migrateCachedUsers(loadState('users', INITIAL_USERS)));
  const [courses, setCourses] = useState(() => migrateCachedCourses(loadState('courses', INITIAL_COURSES)));
  const [chapters, setChapters] = useState(() =>
    replaceByIdsOnce(
      mergeSeededOnce(loadState('chapters', INITIAL_CHAPTERS), INITIAL_CHAPTERS, 'chapter_id', 'programmize_seed_chapters_v2'),
      INITIAL_CHAPTERS,
      'chapter_id',
      [201, 1201, 1202],
      'programmize_course12_chapters_v1'
    )
  );
  const [lessons, setLessons] = useState(() =>
    replaceByIdsOnce(
      mergeSeededOnce(loadState('lessons', INITIAL_LESSONS), INITIAL_LESSONS, 'lesson_id', 'programmize_seed_lessons_v2'),
      INITIAL_LESSONS,
      'lesson_id',
      [12001, 12002, 12003, 12004],
      'programmize_course12_lessons_v1'
    )
  );
  const [quizzes, setQuizzes] = useState(() =>
    replaceByIdsOnce(
      mergeSeededOnce(loadState('quizzes', INITIAL_QUIZZES), INITIAL_QUIZZES, 'quiz_id', 'programmize_seed_quizzes_v2'),
      INITIAL_QUIZZES,
      'quiz_id',
      [13],
      'programmize_course12_quizzes_v1'
    )
  );
  const [classes, setClasses] = useState(() =>
    migrateCachedClasses(
      mergeSeededOnce(loadState('classes', INITIAL_CLASSES), INITIAL_CLASSES, 'class_id', 'programmize_seed_classes_v2')
    )
  );
  const [posters, setPosters] = useState(() => loadState('posters', INITIAL_POSTERS));
  const [settings, setSettings] = useState(() =>
    replaceByIdsOnce(
      loadState('settings', INITIAL_SETTINGS),
      INITIAL_SETTINGS,
      'setting_id',
      [9, 10],
      'programmize_course12_settings_v1'
    )
  );
  const [enrollments, setEnrollments] = useState(() => loadState('enrollments', INITIAL_ENROLLMENTS));
  const [auditLogs, setAuditLogs] = useState(() => migrateCachedAuditLogs(loadState('audit_logs', INITIAL_AUDIT_LOGS)));
  const [flashcardDecks, setFlashcardDecks] = useState(() =>
    replaceByIdsOnce(
      mergeSeededOnce(loadState('flashcards', INITIAL_FLASHCARD_DECKS), INITIAL_FLASHCARD_DECKS, 'deck_id', 'programmize_seed_flashcards_v2'),
      INITIAL_FLASHCARD_DECKS,
      'deck_id',
      [12],
      'programmize_course12_flashcards_v1'
    ).map((d) => (d.course_id || d.class_id ? { ...d, is_public: false } : d))
  );
  const [flashcardProgress, setFlashcardProgress] = useState(() => loadState('flashcard_progress', {}));
  const [sessionCompletions, setSessionCompletions] = useState(() => loadState('session_completions', {}));
  const [completedLessons, setCompletedLessons] = useState(() => loadState('completed_lessons', {}));

  const [savedAccount, setSavedAccount] = useState(() => readLastAccount());
  const [reloginNotice, setReloginNotice] = useState('');

  // Restore saved session if valid & not expired; otherwise stay Guest (require login)
  const [currentUser, setCurrentUser] = useState(() => {
    const session = readStoredSession();
    if (!session) return null;
    const now = Date.now();
    if (now > session.expiresAt || now - (session.lastActivityAt || session.createdAt) > IDLE_TIMEOUT_MS) {
      clearStoredSession();
      return null;
    }
    const storedUsers = loadState('users', INITIAL_USERS);
    const matched = storedUsers.find(
      (u) => Number(u.user_id) === Number(session.userId) && u.status === 1
    );
    if (!matched) {
      clearStoredSession();
      return null;
    }
    return matched;
  });
  const [csrfToken, setCsrfToken] = useState(() => getCookie('csrf_token') || generateToken());
  const [sessionMeta, setSessionMeta] = useState(() => {
    const s = readStoredSession();
    return {
      sessionId: s?.sessionId || 'AA2918D88EDAFD240CDEEC9627C3F920',
      createdAt: s?.createdAt ? new Date(s.createdAt).toLocaleTimeString() : new Date().toLocaleTimeString(),
      lastRotatedAt: new Date().toLocaleTimeString(),
      timeoutMinutes: 30
    };
  });

  const [failedLoginAttempts, setFailedLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(null);

  const [pendingRegistration, setPendingRegistration] = useState(null);
  const [pendingResetEmail, setPendingResetEmail] = useState(null);
  const [pendingEnrollment, setPendingEnrollment] = useState(null);

  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 4500);
  }, []);

  const syncCsrfFromCookie = useCallback(() => {
    const cookieToken = getCookie('csrf_token');
    if (cookieToken) setCsrfToken(cookieToken);
  }, []);

  const refreshPublicData = useCallback(async () => {
    try {
      const [coursesRes, classesRes, postsRes, catsRes, decksRes] = await Promise.all([
        api.public.getCourses({ page: 1, limit: 50 }),
        api.public.getClasses({ page: 1, limit: 50 }),
        api.public.getPosts({ page: 1, limit: 50 }),
        api.public.getCategories(),
        api.flashcards.list().catch(() => null)
      ]);
      if (coursesRes?.items) setCourses(coursesRes.items.map(adaptCourse));
      if (classesRes?.items) setClasses(classesRes.items.map(adaptClass));
      if (postsRes?.items) setPosters(postsRes.items.map(adaptPost));
      if (decksRes?.items) setFlashcardDecks(decksRes.items.map(adaptFlashcardDeck));
      if (Array.isArray(catsRes)) {
        setSettings(
          catsRes.map((c) =>
            adaptSetting({ id: c.id, name: c.name, type: 'CATEGORY', isActive: true, description: c.description })
          )
        );
      }
    } catch {
      // Ignore individual load errors
    }
  }, []);

  const refreshMyEnrollments = useCallback(async () => {
    try {
      const res = await api.student.myEnrollments({ page: 1, limit: 50 });
      if (res?.items) {
        setEnrollments(res.items.map(adaptEnrollment));
      }
    } catch {
      // Ignore if guest
    }
  }, []);

  const checkBackendHealth = useCallback(
    async (silent = false) => {
      try {
        const h = await api.health();
        if (h?.status === 'ok' && h?.db === 'up') {
          setBackendStatus('connected');
          syncCsrfFromCookie();
          await refreshPublicData();
          try {
            const me = await api.users.getMe();
            if (me) {
              setCurrentUser(adaptUser(me));
              await refreshMyEnrollments();
            }
          } catch {
            // Not logged into live backend yet -> show as Guest
            setCurrentUser(null);
            setEnrollments([]);
          }
          if (!silent) notify('Connected to NestJS + MySQL Backend!', 'success');
          return true;
        }
        setBackendStatus('db_down');
        if (!silent) notify('Backend is running, but MySQL is not connected yet.', 'error');
        return false;
      } catch {
        setBackendStatus('offline');
        if (!silent) notify('Backend is offline — running in local storage mode.', 'info');
        return false;
      }
    },
    [notify, refreshPublicData, refreshMyEnrollments, syncCsrfFromCookie]
  );

  useEffect(() => {
    void checkBackendHealth(true);
  }, [checkBackendHealth]);

  // Persist local database state when offline
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_users', JSON.stringify(users)); }, [users, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_courses', JSON.stringify(courses)); }, [courses, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_chapters', JSON.stringify(chapters)); }, [chapters, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_lessons', JSON.stringify(lessons)); }, [lessons, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_quizzes', JSON.stringify(quizzes)); }, [quizzes, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_classes', JSON.stringify(classes)); }, [classes, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_posters', JSON.stringify(posters)); }, [posters, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_settings', JSON.stringify(settings)); }, [settings, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_enrollments', JSON.stringify(enrollments)); }, [enrollments, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_audit_logs', JSON.stringify(auditLogs)); }, [auditLogs, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_flashcards', JSON.stringify(flashcardDecks)); }, [flashcardDecks, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_flashcard_progress', JSON.stringify(flashcardProgress)); }, [flashcardProgress, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_session_completions', JSON.stringify(sessionCompletions)); }, [sessionCompletions, isLive]);
  useEffect(() => { if (!isLive) localStorage.setItem('programmize_completed_lessons', JSON.stringify(completedLessons)); }, [completedLessons, isLive]);

  const addAuditLog = useCallback((event, severity, details, actorOverride) => {
    const actor = actorOverride || (currentUser ? `${currentUser.fullname} (${currentUser.role})` : 'Guest');
    const now = new Date();
    const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
    setAuditLogs((prev) => [{ id: Date.now(), timestamp, event, severity, actor, details }, ...prev]);
  }, [currentUser]);

  const clearSavedAccount = useCallback(() => {
    localStorage.removeItem(LAST_ACCOUNT_KEY);
    setSavedAccount(null);
  }, []);

  const expireSession = useCallback(
    async (reason = 'Your session has expired. Please log in again.') => {
      if (isLive) {
        try {
          await api.auth.logout();
        } catch {
          // ignore
        }
      }
      if (currentUser) {
        writeLastAccount(currentUser);
        setSavedAccount(readLastAccount());
        addAuditLog('SESSION_EXPIRED', 'INFO', `Session expired for ${currentUser.username}: ${reason}`);
      }
      clearStoredSession();
      setCurrentUser(null);
      setReloginNotice(reason);
      notify(reason, 'info');
    },
    [isLive, currentUser, addAuditLog, notify]
  );

  // Sync currentUser, savedAccount & denormalized names across courses/classes/posters/enrollments in Demo Mode
  useEffect(() => {
    if (isLive) return;
    const userById = new Map(users.map((u) => [Number(u.user_id), u]));

    if (currentUser) {
      const latest = userById.get(Number(currentUser.user_id));
      if (!latest || latest.status === 0) {
        void expireSession('Your account has been deactivated or updated. Please log in again.');
      } else if (
        latest.fullname !== currentUser.fullname ||
        latest.username !== currentUser.username ||
        latest.email !== currentUser.email ||
        latest.role !== currentUser.role ||
        latest.avatar_url !== currentUser.avatar_url
      ) {
        setCurrentUser(latest);
        if (savedAccount && Number(savedAccount.user_id) === Number(latest.user_id)) {
          writeLastAccount(latest);
          setSavedAccount(readLastAccount());
        }
      }
    }

    if (savedAccount) {
      const latestSaved = userById.get(Number(savedAccount.user_id));
      if (
        latestSaved &&
        (latestSaved.fullname !== savedAccount.fullname ||
          latestSaved.username !== savedAccount.username ||
          latestSaved.email !== savedAccount.email ||
          latestSaved.role !== savedAccount.role ||
          latestSaved.avatar_url !== savedAccount.avatar_url)
      ) {
        writeLastAccount(latestSaved);
        setSavedAccount(readLastAccount());
      }
    }

    setCourses((prev) => {
      let changed = false;
      const next = prev.map((c) => {
        const inst = userById.get(Number(c.instructor_id));
        if (inst && c.instructor_name !== inst.fullname) {
          changed = true;
          return { ...c, instructor_name: inst.fullname };
        }
        return c;
      });
      return changed ? next : prev;
    });

    setClasses((prev) => {
      let changed = false;
      const next = prev.map((cls) => {
        const inst = userById.get(Number(cls.instructor_id));
        let clsChanged = false;
        let updated = cls;

        if (inst && cls.instructor_name !== inst.fullname) {
          clsChanged = true;
          updated = { ...updated, instructor_name: inst.fullname };
        }

        if (Array.isArray(cls.enrolled_students)) {
          let stuChanged = false;
          const nextStudents = cls.enrolled_students.map((s) => {
            const stuUser = userById.get(Number(s.user_id));
            if (stuUser && (s.fullname !== stuUser.fullname || s.email !== stuUser.email)) {
              stuChanged = true;
              return { ...s, fullname: stuUser.fullname, email: stuUser.email };
            }
            return s;
          });
          if (stuChanged) {
            clsChanged = true;
            updated = { ...updated, enrolled_students: nextStudents };
          }
        }

        if (clsChanged) changed = true;
        return updated;
      });
      return changed ? next : prev;
    });

    setPosters((prev) => {
      let changed = false;
      const next = prev.map((p) => {
        const author = userById.get(Number(p.user_id));
        if (author && (p.author_name !== author.fullname || p.author_avatar !== author.avatar_url)) {
          changed = true;
          return { ...p, author_name: author.fullname, author_avatar: author.avatar_url };
        }
        return p;
      });
      return changed ? next : prev;
    });

    setEnrollments((prev) => {
      let changed = false;
      const courseMap = new Map(courses.map((c) => [Number(c.course_id), c]));
      const classMap = new Map(classes.map((c) => [Number(c.class_id), c]));
      const next = prev.map((e) => {
        const refItem = e.type === 'class' ? classMap.get(Number(e.item_id)) : courseMap.get(Number(e.item_id));
        const inst = refItem ? userById.get(Number(refItem.instructor_id)) : null;
        if (inst && e.instructor_name !== inst.fullname) {
          changed = true;
          return { ...e, instructor_name: inst.fullname };
        }
        return e;
      });
      return changed ? next : prev;
    });
    setFlashcardDecks((prev) => {
      let changed = false;
      const next = prev.map((d) => {
        const author = userById.get(Number(d.author_id));
        if (author && d.author_name !== author.fullname) {
          changed = true;
          return { ...d, author_name: author.fullname };
        }
        return d;
      });
      return changed ? next : prev;
    });
  }, [users, currentUser, savedAccount, courses, classes, isLive, expireSession]);

  // Idle timeout & session expiration watcher (30 minutes idle -> require re-login)
  useEffect(() => {
    if (isLive || !currentUser) return undefined;
    let lastTouch = Date.now();

    const touchActivity = () => {
      const now = Date.now();
      if (now - lastTouch < 30000) return;
      lastTouch = now;
      const session = readStoredSession();
      if (session) {
        writeStoredSession({ ...session, lastActivityAt: now }, session.rememberMe);
      }
    };

    const checkExpiry = setInterval(() => {
      const session = readStoredSession();
      if (!session) return;
      const now = Date.now();
      if (now > session.expiresAt || now - (session.lastActivityAt || session.createdAt) > IDLE_TIMEOUT_MS) {
        void expireSession('Your session expired due to inactivity. Please log in again.');
      }
    }, 30000);

    window.addEventListener('click', touchActivity);
    window.addEventListener('keydown', touchActivity);
    window.addEventListener('mousemove', touchActivity);
    return () => {
      clearInterval(checkExpiry);
      window.removeEventListener('click', touchActivity);
      window.removeEventListener('keydown', touchActivity);
      window.removeEventListener('mousemove', touchActivity);
    };
  }, [isLive, currentUser, expireSession]);

  const rotateSession = async () => {
    if (isLive) {
      try {
        await api.auth.refresh();
        syncCsrfFromCookie();
        setSessionMeta((prev) => ({
          ...prev,
          sessionId: 'HttpOnly-JWT-Cookie',
          lastRotatedAt: new Date().toLocaleTimeString()
        }));
        return;
      } catch {
        // Fallback below
      }
    }
    const hex = '0123456789ABCDEF';
    let newId = '';
    for (let i = 0; i < 32; i++) newId += hex[Math.floor(Math.random() * 16)];
    setSessionMeta((prev) => ({
      ...prev,
      sessionId: newId,
      lastRotatedAt: new Date().toLocaleTimeString()
    }));
    setCsrfToken(generateToken());
  };

  // Authentication: Login (Live NestJS or Local Session)
  const login = async (userOrEmail, password, rememberMe = true) => {
    if (isLive) {
      try {
        const res = await api.auth.login(userOrEmail.trim(), password);
        syncCsrfFromCookie();
        let adapted = adaptUser(res.user);
        try {
          const me = await api.users.getMe();
          if (me) adapted = adaptUser(me);
        } catch {
          // keep res.user
        }
        setCurrentUser(adapted);
        setReloginNotice('');
        if (rememberMe) {
          writeLastAccount(adapted);
          setSavedAccount(readLastAccount());
        } else {
          clearSavedAccount();
        }
        setFailedLoginAttempts(0);
        setLockoutUntil(null);
        setSessionMeta((prev) => ({
          ...prev,
          sessionId: 'HttpOnly-JWT-Cookie',
          lastRotatedAt: new Date().toLocaleTimeString()
        }));
        await refreshMyEnrollments();
        notify(`Signed in successfully! Welcome back, ${adapted.fullname}`, 'success');
        return { success: true, user: adapted };
      } catch (err) {
        const nextAttempts = failedLoginAttempts + 1;
        setFailedLoginAttempts(nextAttempts);
        return {
          success: false,
          locked: err.status === 429,
          attemptsRemaining: Math.max(0, 5 - nextAttempts),
          message: err.message || 'Invalid username or password.'
        };
      }
    }

    // Demo Offline Mode
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const remainingMin = Math.ceil((lockoutUntil - Date.now()) / 60000);
      return {
        success: false,
        locked: true,
        message: `Account is temporarily locked due to 5 failed login attempts. Try again in ${remainingMin} minute(s).`
      };
    }

    const { clean: cleanInput, flagged } = sanitizeInput(userOrEmail);
    if (flagged) {
      addAuditLog('SUSPICIOUS_ACTIVITY', 'CRITICAL', `XSS/Injection pattern blocked in login field: ${userOrEmail}`);
    }

    const normalizedInput = cleanInput.trim().toLowerCase();
    const found = users.find(
      (u) =>
        u.username.toLowerCase() === normalizedInput ||
        u.email.toLowerCase() === normalizedInput ||
        (normalizedInput === 'admin@programmize.local' && u.role === 'Admin') ||
        (normalizedInput === 'instructor@programmize.local' && u.role === 'Instructor')
    );

    if (!found) {
      const nextAttempts = failedLoginAttempts + 1;
      setFailedLoginAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        setLockoutUntil(Date.now() + 15 * 60 * 1000);
        addAuditLog('ACCOUNT_LOCKED', 'CRITICAL', `IP locked for 15 minutes after 5 failed attempts (${cleanInput}).`);
        return { success: false, locked: true, attemptsRemaining: 0, message: 'Account locked for 15 minutes!' };
      }
      addAuditLog('LOGIN_FAILED', 'WARNING', `Failed login (${nextAttempts}/5) for unknown user: ${cleanInput}`);
      return { success: false, attemptsRemaining: 5 - nextAttempts, message: 'Username or email does not exist!' };
    }

    if (found.status === 0) {
      return { success: false, attemptsRemaining: 5 - failedLoginAttempts, message: 'This account has been deactivated.' };
    }

    const validFallbackPasswords = [
      found.password_plain,
      'Password@123',
      '123456',
      ...(found.role === 'Admin' ? ['Admin@12345'] : []),
      ...(found.role === 'Instructor' ? ['Instructor@12345'] : [])
    ];
    if (!validFallbackPasswords.includes(password)) {
      const nextAttempts = failedLoginAttempts + 1;
      setFailedLoginAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        setLockoutUntil(Date.now() + 15 * 60 * 1000);
        return { success: false, locked: true, attemptsRemaining: 0, message: 'Account locked for 15 minutes!' };
      }
      return { success: false, attemptsRemaining: 5 - nextAttempts, message: 'Wrong password!' };
    }

    setFailedLoginAttempts(0);
    setLockoutUntil(null);
    setReloginNotice('');
    setCurrentUser(found);
    const now = Date.now();
    const newSessionId = generateToken().slice(0, 32).toUpperCase();
    writeStoredSession(
      {
        userId: found.user_id,
        username: found.username,
        email: found.email,
        rememberMe,
        sessionId: newSessionId,
        createdAt: now,
        lastActivityAt: now,
        expiresAt: now + (rememberMe ? REMEMBER_TTL_MS : IDLE_TIMEOUT_MS)
      },
      rememberMe
    );
    if (rememberMe) {
      writeLastAccount(found);
      setSavedAccount(readLastAccount());
    } else {
      clearSavedAccount();
    }
    void rotateSession();
    addAuditLog('LOGIN_SUCCESS', 'INFO', `User ${found.username} (${found.role}) logged in.`, `${found.fullname} (${found.role})`);
    notify(`Signed in successfully! Welcome back, ${found.fullname}`, 'success');
    return { success: true, user: found };
  };

  const quickSwitchRole = async (roleName) => {
    if (isLive) {
      if (roleName === 'Guest') {
        await logout();
        return null;
      }
      if (roleName === 'Admin') {
        const res = await login('admin@programmize.local', 'Admin@12345');
        return res.success ? res.user : null;
      }
      if (roleName === 'Instructor') {
        const res = await login('instructor@programmize.local', 'Instructor@12345');
        return res.success ? res.user : null;
      }
      notify('Please sign in with a Student account (or create a new one via Register).', 'info');
      return null;
    }

    if (roleName === 'Guest') {
      if (currentUser) {
        addAuditLog('LOGOUT', 'INFO', `User ${currentUser.username} logged out.`);
      }
      setCurrentUser(null);
      notify('Switched to Guest view (Unauthenticated)', 'info');
      return null;
    }
    const targetUser =
      roleName === 'Admin'
        ? users.find((u) => u.role === 'Admin') || users[11]
        : roleName === 'Instructor'
        ? users.find((u) => u.username === 'instructor01') || users.find((u) => u.role === 'Instructor')
        : users.find((u) => u.username === 'student01') || users.find((u) => u.role === 'Student');

    if (targetUser) {
      setCurrentUser(targetUser);
      setFailedLoginAttempts(0);
      setLockoutUntil(null);
      void rotateSession();
      notify(`Switched to ${targetUser.role}: ${targetUser.fullname}`, 'success');
    }
    return targetUser;
  };

  const logout = async () => {
    if (currentUser) {
      writeLastAccount(currentUser);
      setSavedAccount(readLastAccount());
    }
    clearStoredSession();
    if (isLive) {
      try {
        await api.auth.logout();
      } catch {
        // Ignore if already expired
      }
      setCurrentUser(null);
      setEnrollments([]);
      setCsrfToken('');
      notify('Signed out safely.', 'info');
      return;
    }
    if (currentUser) {
      addAuditLog('LOGOUT', 'INFO', `User ${currentUser.username} logged out.`);
    }
    setCurrentUser(null);
    void rotateSession();
    notify('Signed out. Please sign in again to continue.', 'info');
  };

  // Register Account + OTP Email Verification
  const startRegistration = async ({ fullname, username, email, password }) => {
    const complexity = validatePasswordComplexity(password);
    if (!complexity.valid) {
      return {
        success: false,
        message: 'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.'
      };
    }

    if (isLive) {
      try {
        const res = await api.auth.register({
          email: email.trim(),
          username: username.trim(),
          fullName: fullname.trim(),
          password
        });
        setPendingRegistration({ email: email.trim(), fullname, username, live: true });
        notify(res.message || 'Registration successful! Check your email or Backend console for the 6-digit OTP code.', 'success');
        return { success: true, email: email.trim(), live: true };
      } catch (err) {
        return { success: false, message: err.message };
      }
    }

    const exists = users.some(
      (u) => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
      return { success: false, message: 'Username or Email already exists in the database!' };
    }
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const pending = {
      fullname: sanitizeInput(fullname).clean,
      username: sanitizeInput(username).clean,
      email: sanitizeInput(email).clean,
      password,
      otpCode
    };
    setPendingRegistration(pending);
    return { success: true, otpCode, email: pending.email };
  };

  const verifyRegistrationOtp = async (inputOtp, emailOverride) => {
    const email = emailOverride || pendingRegistration?.email;
    if (isLive) {
      if (!email) return { success: false, message: 'Please enter your registered email address.' };
      try {
        const res = await api.auth.verifyEmail(email, String(inputOtp).trim());
        setPendingRegistration(null);
        notify(res.message || 'Email verified successfully! You can sign in now.', 'success');
        return { success: true, redirectLogin: true };
      } catch (err) {
        return { success: false, message: err.message };
      }
    }

    if (!pendingRegistration) {
      return { success: false, message: 'No pending registration found in session.' };
    }
    if (String(inputOtp).trim() !== pendingRegistration.otpCode && String(inputOtp).trim() !== '123456') {
      return { success: false, message: 'Invalid 6-digit verification code!' };
    }
    const newUser = {
      user_id: Math.max(0, ...users.map((u) => u.user_id)) + 1,
      fullname: pendingRegistration.fullname,
      username: pendingRegistration.username,
      email: pendingRegistration.email,
      avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      password_plain: pendingRegistration.password,
      password_hash: `$2a$10$${generateToken().substring(0, 29)}`,
      role_id: 3,
      role: 'Student',
      status: 1,
      created_at: new Date().toISOString().slice(0, 10)
    };
    setUsers((prev) => [...prev, newUser]);
    writeLastAccount(newUser);
    setSavedAccount(readLastAccount());
    setPendingRegistration(null);
    setReloginNotice('Account activated! Please sign in with the password you just created.');
    addAuditLog('USER_CREATED', 'INFO', `New Student registered & verified: ${newUser.username} (${newUser.email})`, `${newUser.fullname} (Student)`);
    notify('Email verified successfully! Please sign in to your new account.', 'success');
    return { success: true, user: newUser, redirectLogin: true };
  };

  const updateProfile = async (updates) => {
    if (!currentUser) return { success: false };
    if (isLive) {
      try {
        const res = await api.users.updateMe({
          fullName: updates.fullname ?? updates.fullName ?? currentUser.fullname,
          bio: updates.bio ?? currentUser.bio
        });
        const adapted = adaptUser(res);
        setCurrentUser(adapted);
        notify('Profile updated successfully!', 'success');
        return { success: true, user: adapted };
      } catch (err) {
        notify(err.message, 'error');
        return { success: false, message: err.message };
      }
    }

    const { clean: cleanFullname, flagged: f1 } = sanitizeInput(updates.fullname ?? currentUser.fullname);
    const { clean: cleanUsername, flagged: f2 } = sanitizeInput(updates.username ?? currentUser.username);
    if (f1 || f2) {
      addAuditLog('SUSPICIOUS_ACTIVITY', 'CRITICAL', `XSS payload blocked during profile update by ${currentUser.username}`);
    }
    const updatedUser = { ...currentUser, ...updates, fullname: cleanFullname, username: cleanUsername };
    setUsers((prev) => prev.map((u) => (u.user_id === currentUser.user_id ? updatedUser : u)));
    setCurrentUser(updatedUser);
    notify('Updated successfully!', 'success');
    return { success: true, flagged: f1 || f2 };
  };

  // Enrollment & Payment (Live NestJS VietQR/SePay or Demo VNPay)
  const initiateEnrollment = async ({ type, item, paymentMethod }) => {
    if (isLive) {
      const payload = type === 'class' ? { classId: Number(item.class_id || item.id) } : { courseId: Number(item.course_id || item.id) };
      const res = await api.student.enroll(payload);
      const pending = {
        live: true,
        type,
        item_id: type === 'class' ? item.class_id || item.id : item.course_id || item.id,
        title: type === 'class' ? item.full_title || item.class_name : item.course_name,
        thumbnail_url: item.thumbnail_url,
        instructor_name: item.instructor_name,
        enrollmentId: res.enrollmentId,
        price_paid: Number(res.amount || 0),
        payment_method: res.requiresPayment ? 'VietQR / SePay' : 'FREE',
        order_id: res.txnRef,
        txnRef: res.txnRef,
        qrUrl: res.qrUrl,
        requiresPayment: res.requiresPayment,
        status: res.status === 'ACTIVE'
      };
      setPendingEnrollment(pending);
      if (!res.requiresPayment) {
        await refreshMyEnrollments();
      }
      return pending;
    }

    const officialPrice = Number(item.sale_price ?? item.listed_price ?? 0);
    const pending = {
      live: false,
      type,
      item_id: type === 'course' ? item.course_id : item.class_id,
      title: type === 'course' ? item.course_name : item.full_title || item.class_name,
      thumbnail_url: item.thumbnail_url,
      instructor_name: item.instructor_name,
      price_paid: officialPrice,
      payment_method: paymentMethod || 'VietQR',
      order_id: `PRG${Date.now()}demo`,
      txnRef: `PRG${Date.now()}demo`,
      requiresPayment: officialPrice > 0,
      status: false
    };
    setPendingEnrollment(pending);
    return pending;
  };

  const confirmVNPayReturn = async (responseCode = '00') => {
    if (!pendingEnrollment || !currentUser) {
      return { success: false, message: 'No pending enrollment in session.' };
    }

    if (isLive && pendingEnrollment.txnRef) {
      if (responseCode !== '00') {
        setPendingEnrollment(null);
        notify('Payment transaction cancelled.', 'error');
        return { success: false };
      }
      try {
        await api.student.devConfirmPayment(pendingEnrollment.txnRef);
        await refreshMyEnrollments();
        const done = { ...pendingEnrollment, status: 1 };
        setPendingEnrollment(null);
        notify(`Payment successful! Activated ${done.title}.`, 'success');
        return { success: true, enrollment: done };
      } catch (err) {
        notify(err.message, 'error');
        return { success: false, message: err.message };
      }
    }

    if (responseCode !== '00') {
      setPendingEnrollment(null);
      notify('Payment cancelled or failed.', 'error');
      return { success: false };
    }
    const newEnrollment = {
      enrollment_id: Math.max(100, ...enrollments.map((e) => e.enrollment_id)) + 1,
      user_id: currentUser.user_id,
      type: pendingEnrollment.type,
      item_id: pendingEnrollment.item_id,
      title: pendingEnrollment.title,
      thumbnail_url: pendingEnrollment.thumbnail_url,
      instructor_name: pendingEnrollment.instructor_name,
      price_paid: pendingEnrollment.price_paid,
      payment_method: pendingEnrollment.payment_method,
      enrolled_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status: 1,
      progress: 0
    };
    setEnrollments((prev) => [newEnrollment, ...prev]);

    if (pendingEnrollment.type === 'class') {
      setClasses((prev) =>
        prev.map((cls) => {
          if (cls.class_id !== pendingEnrollment.item_id) return cls;
          const already = cls.enrolled_students?.some((s) => s.user_id === currentUser.user_id);
          if (already) return cls;
          return {
            ...cls,
            enrolled_students: [
              ...(cls.enrolled_students || []),
              {
                enrollment_id: newEnrollment.enrollment_id,
                user_id: currentUser.user_id,
                fullname: currentUser.fullname,
                email: currentUser.email,
                status: 1,
                enrolled_at: newEnrollment.enrolled_at,
                price_paid: newEnrollment.price_paid,
                payment_method: newEnrollment.payment_method
              }
            ]
          };
        })
      );
    }

    setPendingEnrollment(null);
    notify(`Enrollment successful! You now have full access to ${newEnrollment.title}.`, 'success');
    return { success: true, enrollment: newEnrollment };
  };

  const isEnrolled = (type, itemId) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin' || currentUser.role === 'Instructor') return true;
    const direct = enrollments.some(
      (e) =>
        (!isLive ? e.user_id === currentUser.user_id : true) &&
        e.type === type &&
        Number(e.item_id) === Number(itemId) &&
        e.status === 1
    );
    if (direct) return true;

    // Unlock included courses automatically when enrolled in a Class containing them
    if (type === 'course') {
      const enrolledClassIds = enrollments
        .filter((e) => (!isLive ? e.user_id === currentUser.user_id : true) && e.type === 'class' && e.status === 1)
        .map((e) => Number(e.item_id));
      return classes.some(
        (cls) =>
          enrolledClassIds.includes(Number(cls.class_id)) &&
          ((cls.included_course_ids || []).some((cid) => Number(cid) === Number(itemId)) ||
            (cls.courses || []).some((c) => Number(c.id ?? c.course_id) === Number(itemId)))
      );
    }
    return false;
  };

  const recordFlashcardStatus = async (cardId, status) => {
    if (isLive && currentUser) {
      try {
        await api.flashcards.recordProgress(cardId, status);
      } catch {
        // fallback to local progress state
      }
    }
    const uid = currentUser?.user_id || 'guest';
    setFlashcardProgress((prev) => ({
      ...prev,
      [`${uid}_${cardId}`]: status
    }));
  };

  const resetFlashcardDeckProgress = async (deckId, cardIds = []) => {
    if (isLive && currentUser) {
      try {
        await api.flashcards.resetProgress(deckId);
      } catch {
        // ignore
      }
    }
    const uid = currentUser?.user_id || 'guest';
    setFlashcardProgress((prev) => {
      const next = { ...prev };
      cardIds.forEach((cid) => {
        delete next[`${uid}_${cid}`];
      });
      return next;
    });
  };

  const completeClassSession = async (classId, sessionId, submissionUrl = '') => {
    if (isLive) {
      await api.student.completeClassSession(classId, sessionId, submissionUrl);
    }
    const uid = currentUser?.user_id || 'guest';
    setSessionCompletions((prev) => ({
      ...prev,
      [`${uid}_${classId}_${sessionId}`]: {
        completed: true,
        submission_url: submissionUrl.trim(),
        completed_at: new Date().toISOString().replace('T', ' ').slice(0, 16)
      }
    }));
  };

  const isLessonCompleted = (lessonId) => {
    if (!currentUser) return false;
    const list = completedLessons[String(currentUser.user_id)] || [];
    return list.includes(Number(lessonId));
  };

  const getChapterCompletionInfo = (chapterId) => {
    const chLessons = lessons.filter((l) => Number(l.chapter_id) === Number(chapterId));
    const totalCount = chLessons.length;
    if (!currentUser || totalCount === 0) {
      return { completedCount: 0, totalCount, isCompleted: totalCount === 0 };
    }
    const list = completedLessons[String(currentUser.user_id)] || [];
    const completedCount = chLessons.filter((l) => list.includes(Number(l.lesson_id))).length;
    return { completedCount, totalCount, isCompleted: completedCount >= totalCount };
  };

  const getCourseCompletionInfo = (courseId) => {
    const chIds = new Set(
      chapters.filter((ch) => Number(ch.course_id) === Number(courseId)).map((ch) => Number(ch.chapter_id))
    );
    const courseLessons = lessons.filter((l) => chIds.has(Number(l.chapter_id)));
    const totalCount = courseLessons.length;
    if (!currentUser || totalCount === 0) {
      return { completedCount: 0, totalCount, percent: 0, isCompleted: false };
    }
    const list = completedLessons[String(currentUser.user_id)] || [];
    const completedCount = courseLessons.filter((l) => list.includes(Number(l.lesson_id))).length;
    const percent = Math.round((completedCount / totalCount) * 100);
    return { completedCount, totalCount, percent, isCompleted: completedCount >= totalCount };
  };

  const markLessonComplete = (lessonId, chapterId, courseId) => {
    if (!currentUser) return { newlyCompletedChapter: false, newlyCompletedCourse: false };
    const uidKey = String(currentUser.user_id);
    const prevList = completedLessons[uidKey] || [];
    const numericId = Number(lessonId);
    if (prevList.includes(numericId)) {
      return { newlyCompletedChapter: false, newlyCompletedCourse: false };
    }
    const nextList = [...prevList, numericId];
    setCompletedLessons((prev) => ({ ...prev, [uidKey]: nextList }));

    const chLessons = lessons.filter((l) => Number(l.chapter_id) === Number(chapterId));
    const chNowDone =
      chLessons.length > 0 && chLessons.every((l) => nextList.includes(Number(l.lesson_id)));

    const chIds = new Set(
      chapters.filter((ch) => Number(ch.course_id) === Number(courseId)).map((ch) => Number(ch.chapter_id))
    );
    const courseLessons = lessons.filter((l) => chIds.has(Number(l.chapter_id)));
    const courseNowDone =
      courseLessons.length > 0 && courseLessons.every((l) => nextList.includes(Number(l.lesson_id)));

    return { newlyCompletedChapter: chNowDone, newlyCompletedCourse: courseNowDone };
  };

  // Flashcards are immediately available once enrolled in the course or class
  const getDeckUnlockInfo = (deck) => {
    if (!deck || !currentUser) return { unlocked: false, completedCount: 0, requiredCount: 0, unlockType: 'AUTH' };
    return { unlocked: true, completedCount: 0, requiredCount: 0, unlockType: 'OPEN' };
  };

  const resetDemoData = () => {
    localStorage.clear();
    setUsers(INITIAL_USERS);
    setCourses(INITIAL_COURSES);
    setChapters(INITIAL_CHAPTERS);
    setLessons(INITIAL_LESSONS);
    setQuizzes(INITIAL_QUIZZES);
    setClasses(INITIAL_CLASSES);
    setPosters(INITIAL_POSTERS);
    setSettings(INITIAL_SETTINGS);
    setEnrollments(INITIAL_ENROLLMENTS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setFlashcardDecks(INITIAL_FLASHCARD_DECKS);
    setFlashcardProgress({});
    setSessionCompletions({});
    setCompletedLessons({});
    setCurrentUser(INITIAL_USERS[0]);
    notify('All demo data reset to initial state!', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        backendStatus,
        isLive,
        checkBackendHealth,
        refreshPublicData,
        refreshMyEnrollments,
        users,
        setUsers,
        courses,
        setCourses,
        chapters,
        setChapters,
        lessons,
        setLessons,
        quizzes,
        setQuizzes,
        classes,
        setClasses,
        posters,
        setPosters,
        settings,
        setSettings,
        enrollments,
        setEnrollments,
        flashcardDecks,
        setFlashcardDecks,
        flashcardProgress,
        recordFlashcardStatus,
        resetFlashcardDeckProgress,
        sessionCompletions,
        completeClassSession,
        completedLessons,
        isLessonCompleted,
        markLessonComplete,
        getChapterCompletionInfo,
        getCourseCompletionInfo,
        getDeckUnlockInfo,
        auditLogs,
        addAuditLog,
        currentUser,
        setCurrentUser,
        savedAccount,
        clearSavedAccount,
        reloginNotice,
        setReloginNotice,
        expireSession,
        csrfToken,
        syncCsrfFromCookie,
        sessionMeta,
        rotateSession,
        failedLoginAttempts,
        setFailedLoginAttempts,
        lockoutUntil,
        setLockoutUntil,
        login,
        logout,
        quickSwitchRole,
        startRegistration,
        verifyRegistrationOtp,
        pendingRegistration,
        pendingResetEmail,
        setPendingResetEmail,
        pendingEnrollment,
        setPendingEnrollment,
        initiateEnrollment,
        confirmVNPayReturn,
        isEnrolled,
        updateProfile,
        toast,
        notify,
        resetDemoData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
