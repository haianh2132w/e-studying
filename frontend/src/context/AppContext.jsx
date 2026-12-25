<<<<<<< HEAD
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { api, getCookie } from '../services/api';
import { useLanguage } from './LanguageContext';
=======
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, getCookie } from '../services/api';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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

function clearStoredSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem('programmize_current_user');
    localStorage.removeItem(LAST_ACCOUNT_KEY);
  } catch {
    // ignore
  }
}

export function AppProvider({ children }) {
<<<<<<< HEAD
  const { localizeCourse, localizeClass, localizePost, localizeDeck, localizeEnrollment } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  // Backend live connection status: 'checking' | 'connected' | 'db_down' | 'offline'
  const [backendStatus, setBackendStatus] = useState('checking');
  const isLive = backendStatus === 'connected';

  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [classes, setClasses] = useState([]);
  const [posters, setPosters] = useState([]);
  const [settings, setSettings] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [flashcardDecks, setFlashcardDecks] = useState([]);
  const [flashcardProgress, setFlashcardProgress] = useState({});
  const [sessionCompletions, setSessionCompletions] = useState({});
  const [completedLessons, setCompletedLessons] = useState({});

  const [reloginNotice, setReloginNotice] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
<<<<<<< HEAD
  const [authLoading, setAuthLoading] = useState(true);
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const [csrfToken, setCsrfToken] = useState(() => getCookie('csrf_token') || generateToken());
  const [sessionMeta, setSessionMeta] = useState(() => ({
    sessionId: 'HttpOnly-JWT-Cookie',
    createdAt: new Date().toLocaleTimeString(),
    lastRotatedAt: new Date().toLocaleTimeString(),
    timeoutMinutes: 30
  }));

  const [failedLoginAttempts, setFailedLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(null);

  const [pendingRegistration, setPendingRegistration] = useState(null);
  const [pendingResetEmail, setPendingResetEmail] = useState(null);
<<<<<<< HEAD
  const [pendingEnrollment, setPendingEnrollmentState] = useState(() => {
    try {
      const raw = sessionStorage.getItem('programmize_pending_payment');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const setPendingEnrollment = useCallback((value) => {
    setPendingEnrollmentState(value);
    try {
      if (value) {
        sessionStorage.setItem('programmize_pending_payment', JSON.stringify(value));
      } else {
        sessionStorage.removeItem('programmize_pending_payment');
      }
    } catch {
      // ignore storage quota errors
    }
  }, []);
=======
  const [pendingEnrollment, setPendingEnrollment] = useState(null);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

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
<<<<<<< HEAD
          syncCsrfFromCookie();
          const [, meResult] = await Promise.all([
            refreshPublicData(),
            api.users.getMe().then(
              (me) => ({ ok: true, me }),
              () => ({ ok: false, me: null })
            )
          ]);
          if (meResult.ok && meResult.me) {
            setCurrentUser(adaptUser(meResult.me));
            await refreshMyEnrollments();
          } else {
            setCurrentUser(null);
            setEnrollments([]);
          }
          setBackendStatus('connected');
=======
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
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          if (!silent) notify('Connected to NestJS + MySQL Backend!', 'success');
          return true;
        }
        setBackendStatus('db_down');
        if (!silent) notify('Backend is running, but MySQL is not connected yet.', 'error');
        return false;
      } catch {
        setBackendStatus('offline');
        if (!silent) notify('Backend is offline. Please start the backend server.', 'error');
        return false;
<<<<<<< HEAD
      } finally {
        setAuthLoading(false);
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      }
    },
    [notify, refreshPublicData, refreshMyEnrollments, syncCsrfFromCookie]
  );

  useEffect(() => {
<<<<<<< HEAD
    // Old demo builds stored app data in localStorage; keep theme & language prefs.
    Object.keys(localStorage)
      .filter((k) => k.startsWith('programmize_') && k !== 'programmize_dark' && k !== 'programmize_lang')
=======
    // Old demo builds stored app data in localStorage; keep only theme pref.
    Object.keys(localStorage)
      .filter((k) => k.startsWith('programmize_') && k !== 'programmize_dark')
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      .forEach((k) => localStorage.removeItem(k));
    void checkBackendHealth(true);
  }, [checkBackendHealth]);

  const addAuditLog = useCallback((event, severity, details, actorOverride) => {
    const actor = actorOverride || (currentUser ? `${currentUser.fullName} (${currentUser.role})` : 'Guest');
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setAuditLogs((prev) => [{ id: Date.now(), timestamp, event, severity, actor, details }, ...prev]);
  }, [currentUser]);

  const expireSession = useCallback(
    async (reason = 'Your session has expired. Please log in again.') => {
      try {
        await api.auth.logout();
      } catch {
        // ignore
      }
      clearStoredSession();
      setCurrentUser(null);
      setReloginNotice(reason);
      notify(reason, 'info');
    },
    [notify]
  );

  const rotateSession = async () => {
    try {
      await api.auth.refresh();
      syncCsrfFromCookie();
      setSessionMeta((prev) => ({
        ...prev,
        sessionId: 'HttpOnly-JWT-Cookie',
        lastRotatedAt: new Date().toLocaleTimeString()
      }));
    } catch (err) {
      notify(err.message || 'Could not refresh session.', 'error');
    }
  };

  const login = async (userOrEmail, password) => {
<<<<<<< HEAD
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const waitSec = Math.ceil((lockoutUntil - Date.now()) / 1000);
      return {
        success: false,
        locked: true,
        attemptsRemaining: 0,
        message: `Too many failed login attempts. Please try again in ${waitSec}s.`
      };
    }

=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
      setFailedLoginAttempts(0);
      setLockoutUntil(null);
      setSessionMeta((prev) => ({
        ...prev,
        sessionId: 'HttpOnly-JWT-Cookie',
        lastRotatedAt: new Date().toLocaleTimeString()
      }));
      await refreshMyEnrollments();
      notify(`Signed in successfully! Welcome back, ${adapted.fullName}`, 'success');
      return { success: true, user: adapted };
    } catch (err) {
      const nextAttempts = failedLoginAttempts + 1;
      setFailedLoginAttempts(nextAttempts);
<<<<<<< HEAD
      const isLocked = err.status === 429 || nextAttempts >= 5;
      if (isLocked) {
        setLockoutUntil(Date.now() + 60 * 1000);
      }
      return {
        success: false,
        locked: isLocked,
        attemptsRemaining: Math.max(0, 5 - nextAttempts),
        message:
          err.status === 429
            ? 'Too many failed login attempts. Please wait 60 seconds before trying again.'
            : err.message || 'Invalid username or password.'
=======
      return {
        success: false,
        locked: err.status === 429,
        attemptsRemaining: Math.max(0, 5 - nextAttempts),
        message: err.message || 'Invalid username or password.'
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      };
    }
  };

  const loginWithGoogle = async (credential) => {
    try {
      const res = await api.auth.googleLogin(credential);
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
      setFailedLoginAttempts(0);
      setLockoutUntil(null);
      setSessionMeta((prev) => ({
        ...prev,
        sessionId: 'HttpOnly-JWT-Cookie',
        lastRotatedAt: new Date().toLocaleTimeString()
      }));
      await refreshMyEnrollments();
      notify(`Signed in with Google! Welcome, ${adapted.fullName}`, 'success');
      return { success: true, user: adapted };
    } catch (err) {
      return {
        success: false,
        message: err.message || 'Google sign-in failed.'
      };
    }
  };

  const logout = async () => {
    clearStoredSession();
    try {
      await api.auth.logout();
    } catch {
      // Ignore if already expired
    }
    setCurrentUser(null);
    setEnrollments([]);
<<<<<<< HEAD
    setFlashcardDecks([]);
    setFlashcardProgress({});
    setCompletedLessons({});
    setSessionCompletions({});
    setPendingEnrollment(null);
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    setCsrfToken('');
    notify('Signed out safely.', 'info');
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
  };

  const verifyRegistrationOtp = async (inputOtp, emailOverride) => {
    const email = emailOverride || pendingRegistration?.email;
    if (!email) return { success: false, message: 'Please enter your registered email address.' };
    try {
      const res = await api.auth.verifyEmail(email, String(inputOtp).trim());
      setPendingRegistration(null);
      notify(res.message || 'Email verified successfully! You can sign in now.', 'success');
      return { success: true, redirectLogin: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const updateProfile = async (updates) => {
    if (!currentUser) return { success: false };
    try {
      const res = await api.users.updateMe({
        fullName: updates.fullName ?? updates.fullname ?? currentUser.fullName,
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
  };

<<<<<<< HEAD
  // Enrollment & Payment (Live NestJS VietQR/SePay & PayPal)
  const initiateEnrollment = async ({ type, item, paymentMethod = 'QR' }) => {
    const method = paymentMethod === 'PAYPAL' ? 'PAYPAL' : 'QR';
    const payload =
      type === 'class' ? { classId: Number(item.id), method } : { courseId: Number(item.id), method };
    const res = await api.student.enroll(payload);
    const resolvedMethod = res.method || (res.requiresPayment ? method : 'FREE');
=======
  // Enrollment & Payment (Live NestJS VietQR/SePay)
  const initiateEnrollment = async ({ type, item }) => {
    const payload = type === 'class' ? { classId: Number(item.id) } : { courseId: Number(item.id) };
    const res = await api.student.enroll(payload);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    const pending = {
      live: true,
      type,
      item_id: Number(item.id),
      title: item.title,
      thumbnail_url: item.thumbnail_url,
      instructor_name: item.instructor_name,
      enrollmentId: res.enrollmentId,
      price_paid: Number(res.amount || 0),
<<<<<<< HEAD
      total_amount: Number(res.totalAmount ?? res.amount ?? 0),
      received_amount: Number(res.receivedAmount || 0),
      expires_at: res.expiresAt || null,
      method: resolvedMethod,
      payment_method:
        resolvedMethod === 'PAYPAL' ? 'PayPal' : resolvedMethod === 'QR' ? 'VietQR / SePay' : 'FREE',
      order_id: res.txnRef,
      txnRef: res.txnRef,
      qrUrl: res.qrUrl,
      bankInfo: res.bankInfo || null,
      paypal: res.paypal || null,
      requiresPayment: res.requiresPayment,
      status: res.status === 'ACTIVE'
    };
    setPendingEnrollment(res.requiresPayment ? pending : null);
=======
      payment_method: res.requiresPayment ? 'VietQR / SePay' : 'FREE',
      order_id: res.txnRef,
      txnRef: res.txnRef,
      qrUrl: res.qrUrl,
      requiresPayment: res.requiresPayment,
      status: res.status === 'ACTIVE'
    };
    setPendingEnrollment(pending);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    if (!res.requiresPayment) {
      await refreshMyEnrollments();
    }
    return pending;
  };

  const confirmVNPayReturn = async (responseCode = '00') => {
    if (!pendingEnrollment || !currentUser) {
      return { success: false, message: 'No pending enrollment in session.' };
    }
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
  };

  const isEnrolled = (type, itemId) => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin' || currentUser.role === 'Instructor') return true;
    const direct = enrollments.some(
      (e) => e.type === type && Number(e.item_id) === Number(itemId) && e.status === 1
    );
    if (direct) return true;

    if (type === 'course') {
      const enrolledClassIds = enrollments
        .filter((e) => e.type === 'class' && e.status === 1)
        .map((e) => Number(e.item_id));
      return classes.some(
        (cls) =>
          enrolledClassIds.includes(Number(cls.id)) &&
          ((cls.included_course_ids || []).some((cid) => Number(cid) === Number(itemId)) ||
            (cls.courses || []).some((c) => Number(c.id) === Number(itemId)))
      );
    }
    return false;
  };

  const recordFlashcardStatus = async (cardId, status) => {
<<<<<<< HEAD
    const numericId = Number(cardId);
    if (currentUser && Number.isInteger(numericId) && numericId > 0) {
      await api.flashcards.recordProgress(numericId, status);
=======
    if (currentUser) {
      await api.flashcards.recordProgress(cardId, status);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    }
    const uid = currentUser?.id || 'guest';
    setFlashcardProgress((prev) => ({
      ...prev,
      [`${uid}_${cardId}`]: status
    }));
  };

  const resetFlashcardDeckProgress = async (deckId, cardIds = []) => {
<<<<<<< HEAD
    const numericId = Number(deckId);
    if (currentUser && Number.isInteger(numericId) && numericId > 0) {
      await api.flashcards.resetProgress(numericId);
=======
    if (currentUser) {
      await api.flashcards.resetProgress(deckId);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    }
    const uid = currentUser?.id || 'guest';
    setFlashcardProgress((prev) => {
      const next = { ...prev };
      cardIds.forEach((cid) => {
        delete next[`${uid}_${cid}`];
      });
      return next;
    });
  };

  const completeClassSession = async (classId, sessionId, submissionUrl = '') => {
    await api.student.completeClassSession(classId, sessionId, submissionUrl);
    const uid = currentUser?.id || 'guest';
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
    const list = completedLessons[String(currentUser.id)] || [];
    return list.includes(Number(lessonId));
  };

  const getChapterCompletionInfo = (chapterId) => {
    const chLessons = lessons.filter((l) => Number(l.chapter_id) === Number(chapterId));
    const totalCount = chLessons.length;
    if (!currentUser || totalCount === 0) {
      return { completedCount: 0, totalCount, isCompleted: totalCount === 0 };
    }
    const list = completedLessons[String(currentUser.id)] || [];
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
    const list = completedLessons[String(currentUser.id)] || [];
    const completedCount = courseLessons.filter((l) => list.includes(Number(l.lesson_id))).length;
    const percent = Math.round((completedCount / totalCount) * 100);
    return { completedCount, totalCount, percent, isCompleted: completedCount >= totalCount };
  };

  const markLessonComplete = (lessonId, chapterId, courseId) => {
    if (!currentUser) return { newlyCompletedChapter: false, newlyCompletedCourse: false };
    const uidKey = String(currentUser.id);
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

<<<<<<< HEAD
  const localizedCourses = useMemo(() => courses.map(localizeCourse), [courses, localizeCourse]);
  const localizedClasses = useMemo(() => classes.map(localizeClass), [classes, localizeClass]);
  const localizedPosters = useMemo(() => posters.map(localizePost), [posters, localizePost]);
  const localizedFlashcardDecks = useMemo(() => flashcardDecks.map(localizeDeck), [flashcardDecks, localizeDeck]);
  const localizedEnrollments = useMemo(() => enrollments.map(localizeEnrollment), [enrollments, localizeEnrollment]);

=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
<<<<<<< HEAD
        courses: localizedCourses,
=======
        courses,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        setCourses,
        chapters,
        setChapters,
        lessons,
        setLessons,
        quizzes,
        setQuizzes,
<<<<<<< HEAD
        classes: localizedClasses,
        setClasses,
        posters: localizedPosters,
        setPosters,
        settings,
        setSettings,
        enrollments: localizedEnrollments,
        setEnrollments,
        flashcardDecks: localizedFlashcardDecks,
=======
        classes,
        setClasses,
        posters,
        setPosters,
        settings,
        setSettings,
        enrollments,
        setEnrollments,
        flashcardDecks,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
        auditLogs,
        addAuditLog,
        currentUser,
        setCurrentUser,
<<<<<<< HEAD
        authLoading,
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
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
        loginWithGoogle,
        logout,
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
        notify
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
