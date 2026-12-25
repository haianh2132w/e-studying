// Adapters mapping NestJS Backend DTOs <-> Frontend UI models
<<<<<<< HEAD
import { coverFor } from '../utils/coverArt';

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
=======

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
const DEFAULT_COURSE_THUMB = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80';
const DEFAULT_CLASS_THUMB = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
const DEFAULT_POST_THUMB = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80';

export function normalizeRole(role) {
  if (!role) return 'Student';
  const raw = typeof role === 'string' ? role : role.name;
  const upper = String(raw || '').toUpperCase();
  if (upper === 'ADMIN') return 'Admin';
  if (upper === 'INSTRUCTOR') return 'Instructor';
  return 'Student';
}

export function toBackendRole(role) {
  const upper = String(role || 'STUDENT').toUpperCase();
  if (upper === 'ADMIN' || upper === 'INSTRUCTOR' || upper === 'STUDENT') return upper;
  return 'STUDENT';
}

export function adaptUser(u) {
  if (!u) return null;
  const roleName = normalizeRole(u.role);
  return {
    id: u.id,
    fullName: u.fullName || u.fullname || u.username,
    username: u.username,
    email: u.email,
    avatarUrl: u.avatarUrl || u.avatar_url || DEFAULT_AVATAR,
    bio: u.bio || '',
    role: roleName,
    roleRaw: toBackendRole(roleName),
    status: u.isActive === false ? 0 : 1,
    isActive: u.isActive !== false,
    emailVerified: u.emailVerified !== false,
    createdAt: u.createdAt ? String(u.createdAt).slice(0, 10) : '',
  };
}

export function adaptCourse(c) {
  if (!c) return null;
  const listed = Number(c.price ?? c.listed_price ?? 0);
  const sale = c.salePrice !== null && c.salePrice !== undefined ? Number(c.salePrice) : listed;
  return {
    id: c.id,
    title: c.title,
    description: c.description || '',
    objectives: c.objectives || '',
<<<<<<< HEAD
    thumbnail_url:
      c.thumbnailUrl ||
      coverFor({ title: c.title, category: c.category?.name, kind: 'course', id: c.id }),
=======
    thumbnail_url: c.thumbnailUrl || DEFAULT_COURSE_THUMB,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    duration: (Number(c.durationHours || 0) * 60) || Number(c.totalMinutes || 0),
    durationHours: Number(c.durationHours || 0),
    listed_price: listed,
    sale_price: sale,
    price: listed,
    salePrice: c.salePrice !== null && c.salePrice !== undefined ? Number(c.salePrice) : null,
    category_id: c.category?.id ?? c.categoryId ?? null,
    category_name: c.category?.name || 'General',
    instructor_id: c.instructor?.id ?? c.instructorId ?? null,
    instructor_name: c.instructor?.fullName || 'Instructor',
    instructor_bio: c.instructor?.bio || '',
    status: c.isActive === false ? 0 : 1,
    isActive: c.isActive !== false,
    featured: Boolean(c.isFeatured),
    chapters: c.chapters || null,
    totalLessons: c.totalLessons ?? null,
    totalMinutes: c.totalMinutes ?? null,
    chaptersCount: c.chaptersCount ?? null,
    activeEnrollments: c.activeEnrollments ?? null,
    averageRating: Number(c.averageRating ?? 0),
    reviewCount: Number(c.reviewCount ?? 0),
  };
}

export function adaptClass(cls) {
  if (!cls) return null;
  const listed = Number(cls.price ?? cls.listed_price ?? 0);
  const sale = cls.salePrice !== null && cls.salePrice !== undefined ? Number(cls.salePrice) : listed;
  const sessions = Array.isArray(cls.syllabus)
    ? cls.syllabus.map((s) => ({
        lesson_id: s.id ?? s.sessionNo,
        id: s.id ?? s.sessionNo,
        sessionNo: s.sessionNo,
<<<<<<< HEAD
        title: s.title || `Lesson ${s.sessionNo}`,
=======
        title: s.title || `Session ${s.sessionNo}`,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        objectives: s.objective,
        scheduled_at: s.scheduledAt ? String(s.scheduledAt).slice(0, 16) : '',
        status: s.status === 'COMPLETED' ? 'COMPLETED' : 'UPCOMING',
        record_url: s.recordUrl || '',
        material_url: s.materialUrl || '',
        assignment: s.assignment || '',
        completed: Boolean(s.completed),
        submission_url: s.submissionUrl || '',
      }))
    : [];
  const includedCourses = Array.isArray(cls.courses) ? cls.courses : [];
  return {
    id: cls.id,
    title: cls.title,
    description: cls.description || '',
    objectives: cls.objectives || '',
    assessment: cls.assessment || '',
    schedule: cls.schedule || '',
<<<<<<< HEAD
    thumbnail_url:
      cls.thumbnailUrl ||
      coverFor({ title: cls.title, category: cls.category?.name, kind: 'class', id: cls.id }),
=======
    thumbnail_url: cls.thumbnailUrl || DEFAULT_CLASS_THUMB,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    total_hours: Number(cls.totalHours || 0),
    number_of_students: Number(cls.studentCount ?? cls.activeStudents ?? 25),
    listed_price: listed,
    sale_price: sale,
    price: listed,
    salePrice: cls.salePrice !== null && cls.salePrice !== undefined ? Number(cls.salePrice) : null,
    start_date: cls.startDate ? String(cls.startDate).slice(0, 10) : '',
    end_date: cls.endDate ? String(cls.endDate).slice(0, 10) : '',
    category_id: cls.category?.id ?? cls.categoryId ?? null,
    category_name: cls.category?.name || 'General',
    instructor_id: cls.instructor?.id ?? cls.instructorId ?? null,
    instructor_name: cls.instructor?.fullName || 'Instructor',
    status: cls.isActive === false ? 0 : 1,
    isActive: cls.isActive !== false,
    memberStatus: cls.memberStatus || null,
    courses: includedCourses,
    included_course_ids: includedCourses.map((c) => Number(c.id)),
    announcements: Array.isArray(cls.announcements)
      ? cls.announcements.map((a) => ({
          id: a.id,
          title: a.title,
          content: a.content,
          author_name: a.author?.fullName || cls.instructor?.fullName || 'Instructor',
          created_at: a.createdAt ? String(a.createdAt).replace('T', ' ').slice(0, 16) : '',
        }))
      : [],
    syllabus: {
      total_hours: Number(cls.totalHours || 0),
      start_time: cls.schedule || 'Scheduled',
      end_time: '',
      days_of_week: cls.schedule ? [cls.schedule] : ['Flexible'],
      attendance: 10,
      assignments: 30,
      final_exam: 60,
      objectives: cls.objectives || cls.description || '',
      assessment: cls.assessment || '',
      lessons: sessions,
    },
    enrolled_students: Array.isArray(cls.students)
      ? cls.students.map((s) => ({
          id: s.id,
          fullName: s.fullName,
          avatarUrl: s.avatarUrl || DEFAULT_AVATAR,
          status: s.status === 'ACTIVE' ? 1 : 0,
        }))
      : cls.enrolled_students || [],
  };
}

export function adaptFlashcardDeck(d) {
  if (!d) return null;
  const cards = Array.isArray(d.cards)
    ? d.cards.map((c) => ({
        card_id: c.id ?? c.card_id,
        id: c.id ?? c.card_id,
        front: c.front,
        back: c.back,
        hint: c.hint || '',
        tag: c.tag || '',
        position: c.position ?? 0,
        status: c.status || null,
      }))
    : [];
  return {
    deck_id: d.id ?? d.deck_id,
    id: d.id ?? d.deck_id,
    title: d.title,
    description: d.description || '',
    is_public: Boolean(d.isPublic ?? d.is_public),
    author_id: d.author?.id ?? d.authorId ?? d.author_id ?? null,
    author_name: d.author?.fullName || d.author_name || 'Programmize',
    course_id: d.course?.id ?? d.courseId ?? d.course_id ?? null,
    course_title: d.course?.title || d.course_title || '',
    chapter_id: d.chapter?.id ?? d.chapterId ?? d.chapter_id ?? null,
    chapter_title: d.chapter?.title || d.chapter_title || '',
    class_id: d.class?.id ?? d.classId ?? d.class_id ?? null,
    class_title: d.class?.title || d.class_title || '',
    cards,
    cardsCount: d.cardsCount ?? cards.length,
    masteredCount: d.masteredCount ?? cards.filter((c) => c.status === 'MASTERED').length,
    unlocked: d.unlocked !== undefined ? Boolean(d.unlocked) : true,
    completedCount: d.completedCount ?? 0,
    requiredCount: d.requiredCount ?? 0,
    unlockType: d.unlockType || 'OPEN',
    updated_at: d.updatedAt ? String(d.updatedAt).slice(0, 10) : d.updated_at || '',
  };
}

export function adaptPost(p) {
  if (!p) return null;
  const plainExcerpt = p.content
    ? String(p.content).replace(/<[^>]+>/g, '').slice(0, 160)
    : 'Read full article on Programmize Blog.';
  return {
    id: p.id,
    user_id: p.author?.id ?? p.authorId ?? null,
    author_name: p.author?.fullName || 'Author',
    author_email: p.author?.email || '',
    author_avatar: p.author?.avatarUrl || DEFAULT_AVATAR,
    title: p.title,
    excerpt: plainExcerpt,
    content: p.content || '',
    thumbnail_url: DEFAULT_POST_THUMB,
    status: p.status === 'DRAFT' ? 0 : 1,
    statusRaw: p.status || 'PUBLISHED',
    category_id: p.category?.id ?? p.categoryId ?? null,
    category_name: p.category?.name || 'General',
    view_count: 0,
    created_at: p.publishedAt
      ? String(p.publishedAt).slice(0, 10)
      : p.createdAt
      ? String(p.createdAt).slice(0, 10)
      : '',
    published_at: p.publishedAt ? String(p.publishedAt).slice(0, 10) : null,
    related: Array.isArray(p.related) ? p.related.map(adaptPost) : [],
  };
}

export function adaptSetting(s) {
  if (!s) return null;
  return {
    setting_id: s.id,
    id: s.id,
    setting_name: s.name,
    name: s.name,
    type_name: s.type === 'ROLE' ? 'User Role' : 'Course Category',
    type: s.type,
    priority: s.id,
    value: s.type === 'ROLE' ? `ROLE_${s.name}` : `CAT_${s.id}`,
    status: s.isActive ? 1 : 0,
    isActive: s.isActive,
    description: s.description || '',
  };
}

export function adaptEnrollment(e) {
  if (!e) return null;
  const isCourse = Boolean(e.course);
  return {
    id: e.id,
    type: isCourse ? 'course' : 'class',
    item_id: isCourse ? e.course.id : e.class?.id,
    title: isCourse ? e.course.title : e.class?.title || 'Class',
<<<<<<< HEAD
    thumbnail_url:
      (isCourse ? e.course.thumbnailUrl : e.class?.thumbnailUrl) ||
      coverFor({
        title: isCourse ? e.course.title : e.class?.title,
        category: isCourse ? e.course.category?.name : e.class?.category?.name,
        kind: isCourse ? 'course' : 'class',
        id: isCourse ? e.course.id : e.class?.id
      }),
=======
    thumbnail_url: (isCourse ? e.course.thumbnailUrl : e.class?.thumbnailUrl) || DEFAULT_COURSE_THUMB,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    instructor_name: 'Programmize',
    price_paid: Number(e.pricePaid || 0),
    payment_method: e.payment?.method || 'QR',
    payment_status: e.payment?.status || 'SUCCESS',
    enrolled_at: e.enrolledAt ? String(e.enrolledAt).replace('T', ' ').slice(0, 19) : '',
    status: e.status === 'ACTIVE' ? 1 : 0,
    statusRaw: e.status,
    progress: 0,
  };
}

export function adaptAuditLog(log) {
  if (!log) return null;
  const sev =
    log.action?.includes('FAILED') || log.action?.includes('DELETE')
      ? 'WARNING'
      : log.metadata?.outcome === 'DENIED'
      ? 'CRITICAL'
      : 'INFO';
  return {
    id: log.id,
    timestamp: log.createdAt ? String(log.createdAt).replace('T', ' ').slice(0, 19) : '',
    event: log.action,
    severity: sev,
    actor: log.user ? `${log.user.fullName} (${log.user.email})` : log.ip || 'System',
    details: `${log.entity}${log.entityId ? ` #${log.entityId}` : ''} ${
      log.metadata ? JSON.stringify(log.metadata) : ''
    }`.trim(),
  };
}
