import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Layers,
  Plus,
  Edit3,
  Trash2,
  Search,
  PlayCircle,
  BookOpen,
  Lock,
  CheckCircle2,
  Award,
  X,
  ChevronDown,
  ChevronRight,
  Folder
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import FlashcardStudyPlayer from '../../components/common/FlashcardStudyPlayer';
import { useApp } from '../../context/AppContext';
<<<<<<< HEAD
import { useLanguage } from '../../context/LanguageContext';
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { api } from '../../services/api';
import { adaptFlashcardDeck } from '../../services/adapters';

const EMPTY_CARD = { front: '', back: '', hint: '', tag: '' };

export function FlashcardsPage() {
<<<<<<< HEAD
  const { tr, localizeDeck } = useLanguage();
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  const {
    isLive,
    currentUser,
    courses,
    chapters,
    quizzes,
    classes,
    flashcardDecks,
    setFlashcardDecks,
    flashcardProgress,
    isEnrolled,
    notify
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const [liveDecks, setLiveDecks] = useState([]);
  const [loading, setLoading] = useState(false);

  // Clean folder filter: 'all' | 'personal' | 'course_<id>'
  const [selectedFolder, setSelectedFolder] = useState(() => {
    const cid = searchParams.get('courseId');
    return cid ? `course_${cid}` : 'all';
  });
  const [expandedGroups, setExpandedGroups] = useState({});
  const [search, setSearch] = useState('');
  const [activeDeck, setActiveDeck] = useState(null);

  const [deckModal, setDeckModal] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    course_id: '',
    chapter_id: '',
    class_id: '',
    cards: [{ ...EMPTY_CARD }]
  });
  const [saving, setSaving] = useState(false);

  const isStaff = currentUser?.role === 'Instructor' || currentUser?.role === 'Admin';
  const uid = currentUser?.id || 'guest';

  const loadLiveDecks = useCallback(async () => {
    if (!isLive || !currentUser) return;
    setLoading(true);
    try {
      const res = await api.flashcards.list();
      setLiveDecks((res.items || []).map(adaptFlashcardDeck));
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isLive, currentUser, notify]);

  useEffect(() => {
    void loadLiveDecks();
  }, [loadLiveDecks]);

  // Enrolled courses (direct or unlocked via Class)
  const enrolledCourses = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'Admin') return courses.filter((c) => c.status === 1);
    if (currentUser.role === 'Instructor') {
      return courses.filter((c) => Number(c.instructor_id) === Number(currentUser.id));
    }
    return courses.filter((c) => c.status === 1 && isEnrolled('course', c.id));
  }, [currentUser, courses, isEnrolled]);

  // Accessible decks for logged-in user
  const accessibleDemoDecks = useMemo(() => {
    if (!currentUser) return [];
    return flashcardDecks.filter((d) => {
      if (currentUser.role === 'Admin') return true;
      if (Number(d.author_id) === Number(currentUser.id)) return true;
      if (d.course_id && isEnrolled('course', d.course_id)) return true;
      if (d.class_id && isEnrolled('class', d.class_id)) return true;
      return false;
    });
  }, [flashcardDecks, currentUser, isEnrolled]);

<<<<<<< HEAD
  const rawDecks = useMemo(
    () => (isLive ? liveDecks.map(localizeDeck) : accessibleDemoDecks),
    [isLive, liveDecks, accessibleDemoDecks, localizeDeck]
  );
=======
  const rawDecks = isLive ? liveDecks : accessibleDemoDecks;
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  const getMasteredCount = useCallback(
    (deck) =>
      (deck.cards || []).filter((c) => (flashcardProgress[`${uid}_${c.card_id ?? c.id}`] || c.status) === 'MASTERED')
        .length,
    [flashcardProgress, uid]
  );

  // Build grouped course folders (each course has its decks + a 1-click combined Full Review deck)
  const courseGroups = useMemo(() => {
    if (!currentUser) return [];
    return enrolledCourses
      .map((course) => {
        const decksForCourse = rawDecks.filter((d) => Number(d.course_id) === Number(course.id));
        const deckCards = decksForCourse.flatMap((d) => d.cards || []);
        const quizCards = quizzes
          .filter((q) => Number(q.course_id) === Number(course.id))
          .flatMap((q) =>
            (q.questions || [])
              .map((question, idx) => {
                const correct = (question.answers || []).find((a) => a.is_correct);
                if (!correct) return null;
                return {
                  card_id: `review_q_${q.quiz_id}_${question.question_id}`,
                  tag: `Quiz Q${idx + 1}`,
                  front: question.content,
                  back: `${correct.content}${question.explanation ? `\n\nExplanation: ${question.explanation}` : ''}`,
                  hint: 'From course quiz assessment.'
                };
              })
              .filter(Boolean)
          );
        const combinedCards = [...deckCards, ...quizCards];
        const totalCards = deckCards.length;
        const masteredCards = decksForCourse.reduce((sum, d) => sum + getMasteredCount(d), 0);

        return {
          course_id: course.id,
          course_name: course.title,
          category_name: course.category_name,
          decks: decksForCourse,
          totalCards,
          masteredCards,
          fullReviewDeck:
            combinedCards.length > 0
              ? {
                  deck_id: `full_review_${course.id}`,
                  title: `Full Course Review: ${course.title}`,
                  description: 'All chapter flashcards and quiz concepts combined into one review session.',
                  cards: combinedCards
                }
              : null
        };
      })
      .filter((g) => g.decks.length > 0 || g.fullReviewDeck);
  }, [currentUser, enrolledCourses, rawDecks, quizzes, getMasteredCount]);

  const personalDecks = useMemo(
    () =>
      rawDecks.filter(
        (d) => Number(d.author_id) === Number(currentUser?.id) && !d.course_id && !d.class_id
      ),
    [rawDecks, currentUser]
  );

  // Auto-expand first 2 courses by default when viewing "All" so page stays compact
  useEffect(() => {
    if (courseGroups.length > 0 && Object.keys(expandedGroups).length === 0) {
      const init = {};
      courseGroups.slice(0, 2).forEach((g) => {
        init[g.course_id] = true;
      });
      setExpandedGroups(init);
    }
  }, [courseGroups, expandedGroups]);

  const toggleGroup = (courseId) => {
    setExpandedGroups((prev) => ({ ...prev, [courseId]: !prev[courseId] }));
  };

  const q = search.trim().toLowerCase();

  const visibleCourseGroups = useMemo(() => {
    if (selectedFolder === 'personal') return [];
    return courseGroups
      .filter((g) => selectedFolder === 'all' || selectedFolder === `course_${g.course_id}`)
      .map((g) => {
        if (!q) return g;
        const matchedCourse = g.course_name.toLowerCase().includes(q);
        const matchedDecks = matchedCourse
          ? g.decks
          : g.decks.filter(
              (d) =>
                d.title.toLowerCase().includes(q) ||
                (d.chapter_title || '').toLowerCase().includes(q) ||
                (d.description || '').toLowerCase().includes(q)
            );
        return { ...g, decks: matchedDecks };
      })
      .filter((g) => g.decks.length > 0 || (q && g.course_name.toLowerCase().includes(q)));
  }, [courseGroups, selectedFolder, q]);

  const visiblePersonalDecks = useMemo(() => {
    if (selectedFolder !== 'personal' && selectedFolder !== 'all') return [];
    if (!q) return personalDecks;
    return personalDecks.filter(
      (d) => d.title.toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q)
    );
  }, [personalDecks, selectedFolder, q]);

  // Summary KPIs
  const totalDeckCount = courseGroups.reduce((s, g) => s + g.decks.length, 0) + personalDecks.length;
  const totalCardCount =
    courseGroups.reduce((s, g) => s + g.totalCards, 0) +
    personalDecks.reduce((s, d) => s + (d.cards?.length || 0), 0);
  const totalMasteredCount =
    courseGroups.reduce((s, g) => s + g.masteredCards, 0) +
    personalDecks.reduce((s, d) => s + getMasteredCount(d), 0);
  const overallPct = totalCardCount > 0 ? Math.round((totalMasteredCount / totalCardCount) * 100) : 0;

  // Create / Edit Deck handlers
  const openCreateModal = (preCourseId = '') => {
    setForm({
      title: '',
      description: '',
      course_id: preCourseId ? String(preCourseId) : '',
      chapter_id: '',
      class_id: '',
      cards: [{ ...EMPTY_CARD }]
    });
    setDeckModal({ mode: 'add' });
  };

  const openEditModal = (deck) => {
    setForm({
      title: deck.title,
      description: deck.description || '',
      course_id: deck.course_id ? String(deck.course_id) : '',
      chapter_id: deck.chapter_id ? String(deck.chapter_id) : '',
      class_id: deck.class_id ? String(deck.class_id) : '',
      cards:
        deck.cards?.length > 0
<<<<<<< HEAD
          ? deck.cards.map((c) => ({
              id: c.id ?? c.card_id,
              front: c.front,
              back: c.back,
              hint: c.hint || '',
              tag: c.tag || ''
            }))
=======
          ? deck.cards.map((c) => ({ front: c.front, back: c.back, hint: c.hint || '', tag: c.tag || '' }))
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          : [{ ...EMPTY_CARD }]
    });
    setDeckModal({ mode: 'edit', deck });
  };

  const updateCardField = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      cards: prev.cards.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    }));
  };

  const addCardRow = () => {
    setForm((prev) => ({ ...prev, cards: [...prev.cards, { ...EMPTY_CARD }] }));
  };

  const removeCardRow = (index) => {
    setForm((prev) => ({
      ...prev,
      cards: prev.cards.length <= 1 ? prev.cards : prev.cards.filter((_, i) => i !== index)
    }));
  };

  const handleSaveDeck = async (e) => {
    e.preventDefault();
    const validCards = form.cards.filter((c) => c.front.trim() && c.back.trim());
    if (!form.title.trim() || validCards.length === 0) {
      notify('Please provide a deck title and at least one complete card (front & back).', 'error');
      return;
    }

    setSaving(true);
    try {
      if (isLive) {
        const basePayload = {
          title: form.title.trim(),
          description: form.description.trim() || undefined,
          cards: validCards.map((c) => ({
<<<<<<< HEAD
            ...(deckModal.mode === 'edit' && Number.isInteger(Number(c.id)) && Number(c.id) > 0
              ? { id: Number(c.id) }
              : {}),
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            front: c.front.trim(),
            back: c.back.trim(),
            hint: c.hint.trim() || undefined,
            tag: c.tag.trim() || undefined
          }))
        };
        if (deckModal.mode === 'add') {
          const createPayload = {
            ...basePayload,
            ...(isStaff && form.course_id ? { courseId: Number(form.course_id) } : {}),
            ...(isStaff && form.chapter_id ? { chapterId: Number(form.chapter_id) } : {}),
            ...(isStaff && form.class_id ? { classId: Number(form.class_id) } : {})
          };
          await api.flashcards.create(createPayload);
          notify('Flashcard deck created!', 'success');
        } else {
          await api.flashcards.update(deckModal.deck.deck_id, basePayload);
          notify('Flashcard deck updated!', 'success');
        }
        await loadLiveDecks();
        setDeckModal(null);
        return;
      }

      const linkedCourse = courses.find((c) => Number(c.id) === Number(form.course_id));
      const linkedChapter = chapters.find((ch) => Number(ch.chapter_id) === Number(form.chapter_id));
      const linkedClass = classes.find((c) => Number(c.id) === Number(form.class_id));

      if (deckModal.mode === 'add') {
        const nextId = Math.max(100, ...flashcardDecks.map((d) => Number(d.deck_id || 0))) + 1;
        const newDeck = {
          deck_id: nextId,
          title: form.title.trim(),
          description: form.description.trim(),
          is_public: false,
          author_id: currentUser.id,
          author_name: currentUser.fullName,
          course_id: isStaff && linkedCourse ? linkedCourse.id : null,
          course_title: isStaff && linkedCourse ? linkedCourse.title : '',
          chapter_id: isStaff && linkedChapter ? linkedChapter.chapter_id : null,
          chapter_title: isStaff && linkedChapter ? linkedChapter.chapter_name : '',
          class_id: isStaff && linkedClass ? linkedClass.id : null,
          class_title: isStaff && linkedClass ? linkedClass.title : '',
          updated_at: new Date().toISOString().slice(0, 10),
          cards: validCards.map((c, i) => ({
            card_id: Date.now() + i,
            front: c.front.trim(),
            back: c.back.trim(),
            hint: c.hint.trim(),
            tag: c.tag.trim()
          }))
        };
        setFlashcardDecks((prev) => [newDeck, ...prev]);
        notify('Flashcard deck created!', 'success');
      } else {
        setFlashcardDecks((prev) =>
          prev.map((d) =>
            Number(d.deck_id) === Number(deckModal.deck.deck_id)
              ? {
                  ...d,
                  title: form.title.trim(),
                  description: form.description.trim(),
                  course_id: isStaff && linkedCourse ? linkedCourse.id : d.course_id,
                  course_title: isStaff && linkedCourse ? linkedCourse.title : d.course_title,
                  chapter_id: isStaff && linkedChapter ? linkedChapter.chapter_id : d.chapter_id,
                  chapter_title: isStaff && linkedChapter ? linkedChapter.chapter_name : d.chapter_title,
                  class_id: isStaff && linkedClass ? linkedClass.id : d.class_id,
                  class_title: isStaff && linkedClass ? linkedClass.title : d.class_title,
                  updated_at: new Date().toISOString().slice(0, 10),
                  cards: validCards.map((c, i) => ({
                    card_id: deckModal.deck.cards?.[i]?.card_id || Date.now() + i,
                    front: c.front.trim(),
                    back: c.back.trim(),
                    hint: c.hint.trim(),
                    tag: c.tag.trim()
                  }))
                }
              : d
          )
        );
        notify('Flashcard deck updated!', 'success');
      }
      setDeckModal(null);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDeck = async (deck) => {
    if (isLive) {
      try {
        await api.flashcards.remove(deck.deck_id);
        await loadLiveDecks();
        notify('Flashcard deck deleted.', 'info');
      } catch (err) {
        notify(err.message, 'error');
      }
      return;
    }
    setFlashcardDecks((prev) => prev.filter((d) => Number(d.deck_id) !== Number(deck.deck_id)));
    notify('Flashcard deck deleted.', 'info');
  };

  const canManageDeck = (deck) =>
    Boolean(currentUser && (currentUser.role === 'Admin' || Number(deck.author_id) === Number(currentUser.id)));

  const assignableCourses = isStaff
    ? currentUser.role === 'Admin'
      ? courses
      : courses.filter((c) => Number(c.instructor_id) === Number(currentUser.id))
    : [];
  const assignableChapters = form.course_id
    ? chapters.filter((ch) => Number(ch.course_id) === Number(form.course_id))
    : [];
  const assignableClasses = isStaff
    ? currentUser.role === 'Admin'
      ? classes
      : classes.filter((c) => Number(c.instructor_id) === Number(currentUser.id))
    : [];

  // Guest view
  if (!currentUser) {
    return (
      <PublicLayout>
        <div className="container-main" style={{ maxWidth: '680px' }}>
          <div className="card" style={{ padding: '44px 32px', textAlign: 'center' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
<<<<<<< HEAD
                background: 'var(--primary-light)',
                color: 'var(--primary)',
=======
                background: '#eef5ff',
                color: '#0066ff',
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '14px'
              }}
            >
              <Lock size={28} />
            </div>
            <h1 style={{ fontSize: '25px', fontWeight: 800, marginBottom: '10px' }}>
<<<<<<< HEAD
              {tr('Đăng ký khóa học để luyện Flashcard', 'Enroll in a Course to Access Flashcards')}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', lineHeight: 1.6, maxWidth: '480px', margin: '0 auto 22px' }}>
              {tr(
                'Đăng nhập và tham gia khóa học hoặc lớp học để ôn tập bộ thẻ ghi nhớ đi kèm và tự tạo bộ thẻ cá nhân.',
                'Sign in and enroll in any course or class to practice its flashcards and build your own revision sets.'
              )}
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link to="/login" className="btn btn-primary">{tr('Đăng nhập', 'Sign In')}</Link>
              <Link to="/public-courses" className="btn btn-outline-primary">{tr('Khám phá khóa học', 'Browse Courses')}</Link>
=======
              Enroll in a Course to Access Flashcards
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', lineHeight: 1.6, maxWidth: '480px', margin: '0 auto 22px' }}>
              Sign in and enroll in any course or class to practice its flashcards and build your own revision sets.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link to="/login" className="btn btn-primary">Sign In</Link>
              <Link to="/public-courses" className="btn btn-outline-primary">Browse Courses</Link>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const renderDeckRow = (deck) => {
    const total = deck.cards?.length || deck.cardsCount || 0;
    const mastered = getMasteredCount(deck);
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

    return (
      <div
        key={deck.deck_id}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          padding: '13px 18px',
          borderTop: '1px solid var(--border-color)',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ minWidth: '220px', flex: '1 1 280px' }}>
          <div style={{ fontWeight: 700, fontSize: '14.5px', marginBottom: '2px' }}>{deck.title}</div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
            {deck.chapter_title ? deck.chapter_title : deck.description || 'Revision flashcard set'}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
<<<<<<< HEAD
          <div style={{ minWidth: '130px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '4px' }}>
              <span style={{ color: 'var(--badge-green-text)', fontWeight: 600 }}>{mastered}/{total} {tr('đã thuộc', 'mastered')}</span>
              <span style={{ color: 'var(--text-muted)' }}>{pct}%</span>
            </div>
            <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: 'var(--class-solid)' }} />
=======
          <div style={{ minWidth: '125px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '4px' }}>
              <span style={{ color: '#16a34a', fontWeight: 600 }}>{mastered}/{total} mastered</span>
              <span style={{ color: 'var(--text-muted)' }}>{pct}%</span>
            </div>
            <div style={{ height: '5px', background: 'rgba(148,163,184,0.22)', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: '#16a34a' }} />
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {canManageDeck(deck) && (
              <>
                <button
                  type="button"
                  className="btn btn-light btn-sm"
                  style={{ padding: '5px 8px' }}
                  onClick={() => openEditModal(deck)}
<<<<<<< HEAD
                  title={tr('Sửa bộ thẻ', 'Edit Deck')}
=======
                  title="Edit Deck"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                >
                  <Edit3 size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ padding: '5px 8px' }}
                  onClick={() => void handleDeleteDeck(deck)}
<<<<<<< HEAD
                  title={tr('Xóa bộ thẻ', 'Delete Deck')}
=======
                  title="Delete Deck"
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                >
                  <Trash2 size={13} />
                </button>
              </>
            )}
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveDeck(deck)}>
<<<<<<< HEAD
              <PlayCircle size={14} /> {tr('Ôn tập', 'Study')}
=======
              <PlayCircle size={14} /> Study
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <PublicLayout>
      <div className="container-main">
        {activeDeck ? (
          <FlashcardStudyPlayer
            deck={activeDeck}
            onBack={() => {
              setActiveDeck(null);
              const next = new URLSearchParams(searchParams);
              next.delete('deck');
              setSearchParams(next);
            }}
          />
        ) : (
          <>
            {/* Compact Header + Stats */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '14px',
                marginBottom: '20px'
              }}
            >
              <div>
<<<<<<< HEAD
                <h1 style={{ fontSize: '26px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>
                  <Layers size={25} color="var(--primary)" /> {tr('Thẻ ghi nhớ (Flashcards)', 'Flashcards')}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', flexWrap: 'wrap' }}>
                  <span><strong>{courseGroups.length}</strong> {tr('khóa học', 'courses')}</span>
                  <span>•</span>
                  <span><strong>{totalDeckCount}</strong> {tr('bộ thẻ', 'decks')}</span>
                  <span>•</span>
                  <span style={{ color: 'var(--badge-green-text)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={13} /> {totalMasteredCount}/{totalCardCount} {tr('thẻ đã thuộc', 'cards mastered')} ({overallPct}%)
=======
                <h1 style={{ fontSize: '26px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Layers size={26} color="#0066ff" /> Flashcards
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', flexWrap: 'wrap' }}>
                  <span><strong>{courseGroups.length}</strong> courses</span>
                  <span>•</span>
                  <span><strong>{totalDeckCount}</strong> decks</span>
                  <span>•</span>
                  <span style={{ color: '#16a34a', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={13} /> {totalMasteredCount}/{totalCardCount} cards mastered ({overallPct}%)
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                  </span>
                </div>
              </div>

              <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreateModal()}>
<<<<<<< HEAD
                <Plus size={15} /> {tr('Tạo bộ thẻ mới', 'New Deck')}
=======
                <Plus size={15} /> New Deck
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </button>
            </div>

            {/* Clean 2-Column Workspace: Left Course Folders + Right Compact Grouped List */}
            <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '22px', alignItems: 'start' }}>
              {/* Left Sidebar: Course Filter */}
              <aside className="card" style={{ padding: '12px', position: 'sticky', top: '86px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '4px 10px 8px' }}>
<<<<<<< HEAD
                  {tr('Thư mục thẻ', 'Folders')}
=======
                  Folders
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedFolder('all')}
                  style={sidebarItemStyle(selectedFolder === 'all')}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
<<<<<<< HEAD
                    <Layers size={15} /> {tr('Tất cả khóa học', 'All Enrolled Courses')}
                  </span>
                  <span style={{ fontSize: '11.5px', opacity: 0.8 }}>{courseGroups.length}</span>
=======
                    <Layers size={15} /> All Enrolled Courses
                  </span>
                  <span style={{ fontSize: '12px', opacity: 0.75 }}>{courseGroups.length}</span>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedFolder('personal')}
                  style={sidebarItemStyle(selectedFolder === 'personal')}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
<<<<<<< HEAD
                    <Folder size={15} /> {tr('Bộ thẻ cá nhân', 'Personal Decks')}
                  </span>
                  <span style={{ fontSize: '11.5px', opacity: 0.8 }}>{personalDecks.length}</span>
=======
                    <Folder size={15} /> Personal Decks
                  </span>
                  <span style={{ fontSize: '12px', opacity: 0.75 }}>{personalDecks.length}</span>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                </button>

                {courseGroups.length > 0 && (
                  <>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '14px 10px 8px', borderTop: '1px solid var(--border-color)', marginTop: '8px' }}>
<<<<<<< HEAD
                      {tr('Theo khóa học', 'By Course')}
=======
                      By Course
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', maxHeight: '420px', overflowY: 'auto' }}>
                      {courseGroups.map((g) => {
                        const active = selectedFolder === `course_${g.course_id}`;
                        return (
                          <button
                            key={g.course_id}
                            type="button"
                            onClick={() => setSelectedFolder(`course_${g.course_id}`)}
                            style={sidebarItemStyle(active)}
                          >
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'left' }}>
                              {g.course_name}
                            </span>
                            <span style={{ fontSize: '11.5px', opacity: 0.75, flexShrink: 0, marginLeft: '6px' }}>
                              {g.totalCards}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </aside>

              {/* Right Main Panel */}
              <div>
                {/* Search Bar */}
                <div style={{ position: 'relative', marginBottom: '16px' }}>
                  <Search
                    size={15}
                    color="#64748b"
                    style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '38px' }}
<<<<<<< HEAD
                    placeholder={tr('Tìm theo khóa học, chương hoặc tên bộ thẻ...', 'Filter by course, chapter, or deck title...')}
=======
                    placeholder="Filter by course, chapter, or deck title..."
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                {loading ? (
                  <div className="card" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Loading flashcards...
                  </div>
                ) : visibleCourseGroups.length === 0 && visiblePersonalDecks.length === 0 ? (
                  <div className="card" style={{ padding: '44px 24px', textAlign: 'center' }}>
                    <Layers size={38} color="#94a3b8" style={{ marginBottom: '10px' }} />
                    <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '6px' }}>No flashcard decks found</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', marginBottom: '16px' }}>
                      {selectedFolder === 'personal'
                        ? 'Create your first personal revision deck.'
                        : 'Enroll in a course or try a different search term.'}
                    </p>
                    {selectedFolder === 'personal' ? (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreateModal()}>
                        <Plus size={14} /> Create Personal Deck
                      </button>
                    ) : (
                      <Link to="/public-courses" className="btn btn-primary btn-sm">Browse Courses</Link>
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {/* Course Accordion Groups */}
                    {visibleCourseGroups.map((group) => {
                      const isSingleCourse = selectedFolder === `course_${group.course_id}`;
                      const isExpanded = isSingleCourse || Boolean(q) || Boolean(expandedGroups[group.course_id]);
                      const groupPct = group.totalCards > 0 ? Math.round((group.masteredCards / group.totalCards) * 100) : 0;

                      return (
                        <div key={group.course_id} className="card" style={{ overflow: 'hidden' }}>
                          <div
                            onClick={() => !isSingleCourse && toggleGroup(group.course_id)}
                            style={{
                              padding: '14px 18px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '12px',
                              cursor: isSingleCourse ? 'default' : 'pointer',
<<<<<<< HEAD
                              background: 'var(--bg-subtle)',
=======
                              background: 'rgba(148,163,184,0.06)',
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                              flexWrap: 'wrap'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              {!isSingleCourse && (
<<<<<<< HEAD
                                isExpanded ? <ChevronDown size={16} color="var(--primary)" /> : <ChevronRight size={16} color="var(--text-muted)" />
                              )}
                              <BookOpen size={17} color="var(--primary)" />
                              <div>
                                <span style={{ fontWeight: 700, fontSize: '15.5px', color: 'var(--text-main)' }}>{group.course_name}</span>
                                <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginLeft: '10px' }}>
                                  {group.decks.length} {tr('bộ thẻ', group.decks.length === 1 ? 'deck' : 'decks')} • {group.totalCards} {tr('thẻ', 'cards')} • {groupPct}% {tr('đã thuộc', 'mastered')}
=======
                                isExpanded ? <ChevronDown size={16} color="#0066ff" /> : <ChevronRight size={16} color="#64748b" />
                              )}
                              <BookOpen size={17} color="#0066ff" />
                              <div>
                                <span style={{ fontWeight: 700, fontSize: '15.5px' }}>{group.course_name}</span>
                                <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginLeft: '10px' }}>
                                  {group.decks.length} {group.decks.length === 1 ? 'deck' : 'decks'} • {group.totalCards} cards • {groupPct}% mastered
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                                </span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
                              {group.fullReviewDeck && (
                                <button
                                  type="button"
                                  className="btn btn-outline-primary btn-sm"
                                  onClick={() => setActiveDeck(group.fullReviewDeck)}
<<<<<<< HEAD
                                  title={tr('Ôn tổng hợp toàn bộ flashcard và câu hỏi quiz của khóa học này', 'Study all chapter cards + quiz concepts for this course')}
                                >
                                  <Award size={13} /> {tr('Ôn tổng hợp', 'Full Review')} ({group.fullReviewDeck.cards.length})
=======
                                  title="Study all chapter cards + quiz concepts for this course"
                                >
                                  <Award size={13} /> Full Review ({group.fullReviewDeck.cards.length})
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                                </button>
                              )}
                              {isStaff && (
                                <button
                                  type="button"
                                  className="btn btn-light btn-sm"
                                  onClick={() => openCreateModal(group.course_id)}
                                >
<<<<<<< HEAD
                                  <Plus size={13} /> {tr('Thêm bộ thẻ', 'Add Deck')}
=======
                                  <Plus size={13} /> Add Deck
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                                </button>
                              )}
                            </div>
                          </div>

                          {isExpanded && group.decks.map(renderDeckRow)}
                        </div>
                      );
                    })}

                    {/* Personal Decks Group */}
                    {visiblePersonalDecks.length > 0 && (
                      <div className="card" style={{ overflow: 'hidden' }}>
                        <div
                          style={{
                            padding: '14px 18px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
<<<<<<< HEAD
                            background: 'var(--bg-subtle)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Folder size={17} color="var(--class-accent)" />
                            <span style={{ fontWeight: 700, fontSize: '15.5px', color: 'var(--text-main)' }}>{tr('Bộ thẻ cá nhân của tôi', 'My Personal Decks')}</span>
=======
                            background: 'rgba(148,163,184,0.06)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Folder size={17} color="#7c3aed" />
                            <span style={{ fontWeight: 700, fontSize: '15.5px' }}>My Personal Decks</span>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                              ({visiblePersonalDecks.length})
                            </span>
                          </div>
                          <button type="button" className="btn btn-light btn-sm" onClick={() => openCreateModal()}>
<<<<<<< HEAD
                            <Plus size={13} /> {tr('Thêm bộ thẻ cá nhân', 'Add Personal Deck')}
=======
                            <Plus size={13} /> Add Personal Deck
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                          </button>
                        </div>
                        {visiblePersonalDecks.map(renderDeckRow)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Create / Edit Deck Modal */}
        {deckModal && (
          <div className="modal-backdrop">
            <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div className="modal-header">
                <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
                  {deckModal.mode === 'add' ? 'Create Flashcard Deck' : 'Edit Flashcard Deck'}
                </h3>
                <button type="button" onClick={() => setDeckModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleSaveDeck}>
                <div className="modal-body">
                  <div className="form-group">
                    <label className="form-label">Deck Title</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g., Chapter 1 Key Terms"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Short summary of what this flashcard deck covers..."
                    />
                  </div>

                  {isStaff && deckModal.mode === 'add' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Attach to Course</label>
                        <select
                          className="form-control"
                          value={form.course_id}
                          onChange={(e) => setForm({ ...form, course_id: e.target.value, chapter_id: '' })}
                        >
                          <option value="">— Personal Deck —</option>
                          {assignableCourses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Attach to Chapter (Optional)</label>
                        <select
                          className="form-control"
                          value={form.chapter_id}
                          disabled={!form.course_id}
                          onChange={(e) => setForm({ ...form, chapter_id: e.target.value })}
                        >
                          <option value="">— Whole Course —</option>
                          {assignableChapters.map((ch) => (
                            <option key={ch.chapter_id} value={ch.chapter_id}>
                              {ch.chapter_name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Attach to Class</label>
                        <select
                          className="form-control"
                          value={form.class_id}
                          onChange={(e) => setForm({ ...form, class_id: e.target.value })}
                        >
                          <option value="">— None —</option>
                          {assignableClasses.map((cls) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: 700 }}>Cards ({form.cards.length})</h4>
                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={addCardRow}>
                      <Plus size={14} /> Add Card
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {form.cards.map((card, index) => (
                      <div
                        key={index}
                        style={{
                          padding: '14px',
                          borderRadius: '10px',
                          border: '1px solid var(--border-color)',
                          background: 'rgba(148,163,184,0.05)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#0066ff' }}>Card #{index + 1}</span>
                          {form.cards.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeCardRow(index)}
                              style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '8px' }}>
                          <textarea
                            rows={2}
                            className="form-control"
                            placeholder="Front (Question / Term)"
                            value={card.front}
                            onChange={(e) => updateCardField(index, 'front', e.target.value)}
                            required
                          />
                          <textarea
                            rows={2}
                            className="form-control"
                            placeholder="Back (Answer / Explanation)"
                            value={card.back}
                            onChange={(e) => updateCardField(index, 'back', e.target.value)}
                            required
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Optional hint..."
                            value={card.hint}
                            onChange={(e) => updateCardField(index, 'hint', e.target.value)}
                          />
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Tag (e.g., SQL)"
                            value={card.tag}
                            onChange={(e) => updateCardField(index, 'tag', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-light" onClick={() => setDeckModal(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Deck'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

const sidebarItemStyle = (active) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '8px 10px',
  borderRadius: '7px',
  border: 'none',
<<<<<<< HEAD
  borderLeft: active ? '3px solid var(--primary)' : '3px solid transparent',
  background: active ? 'var(--primary-light)' : 'transparent',
  color: active ? 'var(--primary)' : 'var(--text-main)',
  fontWeight: active ? 700 : 500,
  fontSize: '13.5px',
  cursor: 'pointer',
  marginBottom: '2px',
  transition: 'background 0.15s ease'
=======
  background: active ? 'rgba(0, 102, 255, 0.12)' : 'transparent',
  color: active ? '#0066ff' : 'var(--text-main)',
  fontWeight: active ? 700 : 500,
  fontSize: '13.5px',
  cursor: 'pointer',
  marginBottom: '2px'
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
});
