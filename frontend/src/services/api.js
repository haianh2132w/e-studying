// Unified API Client for Programmize NestJS Backend (/api)
// Supports HttpOnly JWT Cookies, Double-Submit CSRF Token Header, and automatic Refresh Token Rotation.

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export function getCookie(name) {
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
}

function extractErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (typeof data.message === 'string') return data.message;
  if (Array.isArray(data.message)) return data.message.join(', ');
  if (data.message && typeof data.message === 'object') {
    if (Array.isArray(data.message.message)) return data.message.message.join(', ');
    if (typeof data.message.message === 'string') return data.message.message;
  }
  return fallback;
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let refreshPromise = null;

async function tryRefreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function request(path, options = {}, _retried = false) {
  const { method = 'GET', body, headers = {}, params, isFormData = false } = options;

  let url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  if (params) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') {
        qs.set(k, String(v));
      }
    });
    const str = qs.toString();
    if (str) url += (url.includes('?') ? '&' : '?') + str;
  }

  const finalHeaders = { ...headers };
  const upperMethod = method.toUpperCase();
  if (!isFormData && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(upperMethod)) {
    const csrf = getCookie('csrf_token');
    if (csrf) finalHeaders['x-csrf-token'] = csrf;
  }

  let res;
  try {
    res = await fetch(url, {
      method: upperMethod,
      credentials: 'include',
      headers: finalHeaders,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new ApiError('Unable to connect to the Backend API', 0, err);
  }

  // Automatic silent refresh on 401 for non-auth endpoints
  if (res.status === 401 && !_retried && !path.startsWith('/auth/')) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return request(path, options, true);
    }
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    throw new ApiError(extractErrorMessage(data, `Request failed (${res.status})`), res.status, data);
  }
  return data;
}

export const api = {
  health: () => request('/health'),

  auth: {
    login: (identifier, password) =>
      request('/auth/login', { method: 'POST', body: { identifier, password } }),
    googleLogin: (credential) =>
      request('/auth/google', { method: 'POST', body: { credential } }),
    register: (payload) =>
      request('/auth/register', { method: 'POST', body: payload }),
    verifyEmail: (email, code) =>
      request('/auth/verify-email', { method: 'POST', body: { email, code } }),
    resendCode: (email) =>
      request('/auth/resend-code', { method: 'POST', body: { email } }),
    logout: () =>
      request('/auth/logout', { method: 'POST' }),
    refresh: () =>
      request('/auth/refresh', { method: 'POST' }),
    forgotPassword: (email) =>
      request('/auth/forgot-password', { method: 'POST', body: { email } }),
    resetPassword: (email, code, newPassword) =>
      request('/auth/reset-password', { method: 'POST', body: { email, code, newPassword } }),
  },

  users: {
    getMe: () => request('/users/me'),
    updateMe: (payload) => request('/users/me', { method: 'PATCH', body: payload }),
    changePassword: (currentPassword, newPassword) =>
      request('/users/me/password', { method: 'PATCH', body: { currentPassword, newPassword } }),
    uploadAvatar: (file) => {
      const fd = new FormData();
      fd.append('file', file);
      return request('/users/me/avatar', { method: 'POST', body: fd, isFormData: true });
    },
    removeAvatar: () => request('/users/me/avatar', { method: 'DELETE' }),
  },

  public: {
    getCategories: () => request('/categories'),
    getCourses: (params) => request('/courses', { params }),
    getCourse: (id) => request(`/courses/${id}`),
    getCourseReviews: (courseId, params) => request(`/courses/${courseId}/reviews`, { params }),
    getClasses: (params) => request('/classes', { params }),
    getClass: (id) => request(`/classes/${id}`),
    getPosts: (params) => request('/posts', { params }),
    getPost: (id) => request(`/posts/${id}`),
  },

  student: {
    enroll: (payload) => request('/enrollments', { method: 'POST', body: payload }),
    paymentMethods: () => request('/payments/methods'),
    paymentStatus: (txnRef) => request(`/payments/${encodeURIComponent(txnRef)}/status`),
    createPayPalOrder: (txnRef) => request(`/payments/paypal/${encodeURIComponent(txnRef)}/order`, { method: 'POST' }),
    capturePayPalOrder: (txnRef, orderId) =>
      request(`/payments/paypal/${encodeURIComponent(txnRef)}/capture`, { method: 'POST', body: { orderId } }),
    devConfirmPayment: (txnRef) => request(`/payments/dev/${encodeURIComponent(txnRef)}/confirm`, { method: 'POST' }),
    myEnrollments: (params) => request('/me/enrollments', { params }),
    myCourses: (params) => request('/me/courses', { params }),
    myClasses: (params) => request('/me/classes', { params }),
    myClassDetail: (id) => request(`/me/classes/${id}`),
    completeClassSession: (classId, sessionId, submissionUrl) =>
      request(`/me/classes/${classId}/sessions/${sessionId}/complete`, {
        method: 'POST',
        body: { submissionUrl: submissionUrl || undefined },
      }),
    getLesson: (id) => request(`/lessons/${id}`),
    lessonFileUrl: (id) => `${API_BASE}/lessons/${id}/file`,
    completeLesson: (id) => request(`/lessons/${id}/complete`, { method: 'POST' }),
    courseProgress: (id) => request(`/courses/${id}/progress`),
    upsertCourseReview: (courseId, payload) =>
      request(`/courses/${courseId}/reviews`, { method: 'POST', body: payload }),
    deleteMyCourseReview: (courseId) =>
      request(`/courses/${courseId}/reviews/me`, { method: 'DELETE' }),
    getQuiz: (id) => request(`/quizzes/${id}`),
    submitQuiz: (id, answers) => request(`/quizzes/${id}/submit`, { method: 'POST', body: { answers } }),
    myPosts: (params) => request('/me/posts', { params }),
    myDrafts: (params) => request('/me/posts/drafts', { params }),
    getMyPost: (id) => request(`/me/posts/${id}`),
    createPost: (payload) => request('/posts', { method: 'POST', body: payload }),
    updatePost: (id, payload) => request(`/posts/${id}`, { method: 'PATCH', body: payload }),
    deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  },

  instructor: {
    myCourses: (params) => request('/instructor/courses', { params }),
    courseStudents: (courseId, params) => request(`/instructor/courses/${courseId}/students`, { params }),
    listChapters: (courseId) => request(`/instructor/courses/${courseId}/chapters`),
    createChapter: (courseId, payload) => request(`/instructor/courses/${courseId}/chapters`, { method: 'POST', body: payload }),
    getChapter: (chapterId) => request(`/instructor/chapters/${chapterId}`),
    updateChapter: (chapterId, payload) => request(`/instructor/chapters/${chapterId}`, { method: 'PATCH', body: payload }),
    deleteChapter: (chapterId) => request(`/instructor/chapters/${chapterId}`, { method: 'DELETE' }),
    createLesson: (chapterId, payload) => request(`/instructor/chapters/${chapterId}/lessons`, { method: 'POST', body: payload }),
    getLesson: (lessonId) => request(`/instructor/lessons/${lessonId}`),
    updateLesson: (lessonId, payload) => request(`/instructor/lessons/${lessonId}`, { method: 'PATCH', body: payload }),
    deleteLesson: (lessonId) => request(`/instructor/lessons/${lessonId}`, { method: 'DELETE' }),
    uploadLessonFile: (lessonId, file) => {
      const fd = new FormData();
      fd.append('file', file);
      return request(`/instructor/lessons/${lessonId}/file`, { method: 'POST', body: fd, isFormData: true });
    },
    createQuiz: (chapterId, payload) => request(`/instructor/chapters/${chapterId}/quizzes`, { method: 'POST', body: payload }),
    updateQuiz: (quizId, payload) => request(`/instructor/quizzes/${quizId}`, { method: 'PATCH', body: payload }),
    addQuestion: (quizId, payload) => request(`/instructor/quizzes/${quizId}/questions`, { method: 'POST', body: payload }),
    importQuiz: (chapterId, title, instructions, file) => {
      const fd = new FormData();
      fd.append('title', title);
      if (instructions) fd.append('instructions', instructions);
      fd.append('file', file);
      return request(`/instructor/chapters/${chapterId}/quizzes/import`, { method: 'POST', body: fd, isFormData: true });
    },
    myClasses: (params) => request('/instructor/classes', { params }),
    getClass: (classId) => request(`/instructor/classes/${classId}`),
    classStudents: (classId, params) => request(`/instructor/classes/${classId}/students`, { params }),
    addClassStudent: (classId, emailOrUsername) =>
      request(`/instructor/classes/${classId}/students`, { method: 'POST', body: { emailOrUsername } }),
    updateClassStudent: (classId, userId, status) =>
      request(`/instructor/classes/${classId}/students/${userId}`, { method: 'PATCH', body: { status } }),
    importClassStudents: (classId, file) => {
      const fd = new FormData();
      fd.append('file', file);
      return request(`/instructor/classes/${classId}/students/import`, { method: 'POST', body: fd, isFormData: true });
    },
    updateSyllabus: (classId, payload) =>
      request(`/instructor/classes/${classId}/syllabus`, { method: 'PUT', body: payload }),
    setClassCourses: (classId, courseIds) =>
      request(`/instructor/classes/${classId}/courses`, { method: 'PUT', body: { courseIds } }),
    createAnnouncement: (classId, payload) =>
      request(`/instructor/classes/${classId}/announcements`, { method: 'POST', body: payload }),
    deleteAnnouncement: (classId, announcementId) =>
      request(`/instructor/classes/${classId}/announcements/${announcementId}`, { method: 'DELETE' }),
    templateUrl: (type) => `${API_BASE}/imports/templates/${encodeURIComponent(type)}`,
  },

  flashcards: {
    list: (params) => request('/flashcards', { params }),
    create: (payload) => request('/flashcards', { method: 'POST', body: payload }),
    update: (id, payload) => request(`/flashcards/${id}`, { method: 'PATCH', body: payload }),
    remove: (id) => request(`/flashcards/${id}`, { method: 'DELETE' }),
    recordProgress: (cardId, status) =>
      request(`/flashcards/cards/${cardId}/progress`, { method: 'POST', body: { status } }),
    resetProgress: (deckId) => request(`/flashcards/${deckId}/reset`, { method: 'POST' }),
  },

  tickets: {
    create: (payload) => request('/tickets', { method: 'POST', body: payload }),
    listMine: (params) => request('/tickets/me', { params }),
    getMine: (id) => request(`/tickets/me/${id}`),
    replyMine: (id, content) =>
      request(`/tickets/me/${id}/messages`, { method: 'POST', body: { content } }),
    closeMine: (id) => request(`/tickets/me/${id}/close`, { method: 'PATCH' }),
  },

  admin: {
    dashboard: () => request('/admin/dashboard'),
    listUsers: (params) => request('/admin/users', { params }),
    createUser: (payload) => request('/admin/users', { method: 'POST', body: payload }),
    updateUser: (id, payload) => request(`/admin/users/${id}`, { method: 'PATCH', body: payload }),
    setUserStatus: (id, isActive) => request(`/admin/users/${id}/status`, { method: 'PATCH', body: { isActive } }),
    importUsers: (file) => {
      const fd = new FormData();
      fd.append('file', file);
      return request('/admin/users/import', { method: 'POST', body: fd, isFormData: true });
    },
    listCourses: (params) => request('/admin/courses', { params }),
    createCourse: (payload) => request('/admin/courses', { method: 'POST', body: payload }),
    updateCourse: (id, payload) => request(`/admin/courses/${id}`, { method: 'PATCH', body: payload }),
    setCourseStatus: (id, isActive) => request(`/admin/courses/${id}/status`, { method: 'PATCH', body: { isActive } }),
    importCourses: (file) => {
      const fd = new FormData();
      fd.append('file', file);
      return request('/admin/courses/import', { method: 'POST', body: fd, isFormData: true });
    },
    listClasses: (params) => request('/admin/classes', { params }),
    createClass: (payload) => request('/admin/classes', { method: 'POST', body: payload }),
    updateClass: (id, payload) => request(`/admin/classes/${id}`, { method: 'PATCH', body: payload }),
    setClassStatus: (id, isActive) => request(`/admin/classes/${id}/status`, { method: 'PATCH', body: { isActive } }),
    importClasses: (file) => {
      const fd = new FormData();
      fd.append('file', file);
      return request('/admin/classes/import', { method: 'POST', body: fd, isFormData: true });
    },
    listSettings: (params) => request('/admin/settings', { params }),
    createSetting: (payload) => request('/admin/settings', { method: 'POST', body: payload }),
    updateSetting: (id, payload) => request(`/admin/settings/${id}`, { method: 'PATCH', body: payload }),
    setSettingStatus: (id, isActive) => request(`/admin/settings/${id}/status`, { method: 'PATCH', body: { isActive } }),
    listPosts: (params) => request('/admin/posts', { params }),
    deletePost: (id, reason) => request(`/admin/posts/${id}`, { method: 'DELETE', body: { reason } }),
    auditLogs: (params) => request('/admin/audit-logs', { params }),
    listTickets: (params) => request('/admin/tickets', { params }),
    getTicket: (id) => request(`/admin/tickets/${id}`),
    updateTicket: (id, payload) => request(`/admin/tickets/${id}`, { method: 'PATCH', body: payload }),
    replyTicket: (id, content) =>
      request(`/admin/tickets/${id}/messages`, { method: 'POST', body: { content } }),
    archiveTicket: (id) => request(`/admin/tickets/${id}`, { method: 'DELETE' }),
    restoreTicket: (id) => request(`/admin/tickets/${id}/restore`, { method: 'PATCH' }),
    deleteTicket: (id) => request(`/admin/tickets/${id}`, { method: 'DELETE' }),
  },
};
