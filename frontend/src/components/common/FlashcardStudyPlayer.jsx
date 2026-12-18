import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  RotateCw,
  Shuffle,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Filter,
  Award,
  ArrowLeft
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export default function FlashcardStudyPlayer({ deck, onBack, compact = false }) {
  const { currentUser, flashcardProgress, recordFlashcardStatus, resetFlashcardDeckProgress, notify } = useApp();
  const { tr } = useLanguage();
  const uid = currentUser?.id || 'guest';

  const getCardStatus = useCallback(
    (card) => {
      const localKey = `${uid}_${card.card_id ?? card.id}`;
      return flashcardProgress[localKey] || card.status || null;
    },
    [uid, flashcardProgress]
  );

  const [unmasteredOnly, setUnmasteredOnly] = useState(false);
  const [queue, setQueue] = useState(() => deck?.cards || []);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionFinished, setSessionFinished] = useState(false);

  const allCards = useMemo(() => deck?.cards || [], [deck]);

  const masteredCount = useMemo(
    () => allCards.filter((c) => getCardStatus(c) === 'MASTERED').length,
    [allCards, getCardStatus]
  );

  useEffect(() => {
    const base = unmasteredOnly
      ? allCards.filter((c) => getCardStatus(c) !== 'MASTERED')
      : allCards;
    setQueue(base);
    setIdx(0);
    setFlipped(false);
    setShowHint(false);
    setSessionFinished(false);
  }, [deck?.deck_id, deck?.id, unmasteredOnly, allCards.length]);

  const currentCard = queue[idx] || null;
  const currentStatus = currentCard ? getCardStatus(currentCard) : null;
  const isFirstCard = idx <= 0;
  const isLastCard = idx >= queue.length - 1;

  const handleNext = useCallback(() => {
    if (queue.length === 0 || sessionFinished) return;
    setFlipped(false);
    setShowHint(false);
    if (idx >= queue.length - 1) {
      setSessionFinished(true);
      return;
    }
    setIdx((prev) => prev + 1);
  }, [queue.length, idx, sessionFinished]);

  const handlePrev = useCallback(() => {
    if (queue.length === 0 || idx <= 0) return;
    setFlipped(false);
    setShowHint(false);
    setSessionFinished(false);
    setIdx((prev) => Math.max(0, prev - 1));
  }, [queue.length, idx]);

  const handleRate = useCallback(
    async (status) => {
      if (!currentCard) return;
      const cid = currentCard.card_id ?? currentCard.id;
      try {
        await recordFlashcardStatus(cid, status);
      } catch (err) {
        notify(err?.message || 'Unable to save flashcard progress.', 'error');
        return;
      }
      setSessionReviewed((prev) => prev + 1);
      setFlipped(false);
      setShowHint(false);

      if (status === 'AGAIN') {
        if (queue.length <= 1 || idx >= queue.length - 1) {
          notify('Marked Again — try this card once more!', 'info');
          return;
        }
        // Move card to the end of the queue so learner sees it again later in this session
        setQueue((prev) => {
          const copy = [...prev];
          const [card] = copy.splice(idx, 1);
          copy.push(card);
          return copy;
        });
        return;
      }

      if (unmasteredOnly && status === 'MASTERED') {
        const remaining = queue.length - 1;
        setQueue((prev) => prev.filter((_, i) => i !== idx));
        if (remaining <= 0) {
          setSessionFinished(true);
        } else if (idx >= remaining) {
          setIdx(remaining - 1);
        }
        return;
      }

      if (idx >= queue.length - 1) {
        setSessionFinished(true);
        return;
      }
      setIdx((prev) => prev + 1);
    },
    [currentCard, recordFlashcardStatus, idx, queue.length, unmasteredOnly, notify]
  );

  const handleRestartSession = () => {
    const base = unmasteredOnly
      ? allCards.filter((c) => getCardStatus(c) !== 'MASTERED')
      : allCards;
    setQueue(base);
    setIdx(0);
    setFlipped(false);
    setShowHint(false);
    setSessionFinished(false);
  };

  const handleShuffle = () => {
    setQueue((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setIdx(0);
    setFlipped(false);
    setShowHint(false);
    setSessionFinished(false);
    notify('Shuffled flashcard deck!', 'info');
  };

  const handleReset = async () => {
    const ids = allCards.map((c) => c.card_id ?? c.id);
    try {
      await resetFlashcardDeckProgress(deck.deck_id ?? deck.id, ids);
    } catch (err) {
      notify(err?.message || 'Unable to reset deck progress.', 'error');
      return;
    }
    setUnmasteredOnly(false);
    setQueue(allCards);
    setIdx(0);
    setFlipped(false);
    setShowHint(false);
    setSessionReviewed(0);
    setSessionFinished(false);
    notify('Deck progress reset!', 'info');
  };

  // Keyboard shortcuts: Space (flip), Left/Right (nav), 1/2/3 (rate when flipped)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      } else if (flipped && e.key === '1') {
        void handleRate('AGAIN');
      } else if (flipped && e.key === '2') {
        void handleRate('HARD');
      } else if (flipped && e.key === '3') {
        void handleRate('MASTERED');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipped, handleNext, handlePrev, handleRate]);

  if (!deck) return null;

  const percent = allCards.length > 0 ? Math.round((masteredCount / allCards.length) * 100) : 0;

  return (
    <div style={{ maxWidth: compact ? '100%' : '820px', margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {onBack && (
            <button type="button" onClick={onBack} className="btn btn-light btn-sm">
              <ArrowLeft size={14} /> {tr('Quay lại', 'Back')}
            </button>
          )}
          <div>
            <h2 style={{ fontSize: compact ? '19px' : '22px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
              <Layers size={20} color="var(--primary)" /> {deck.title}
            </h2>
            {deck.description && (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{deck.description}</p>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${unmasteredOnly ? 'btn-primary' : 'btn-light'}`}
            onClick={() => setUnmasteredOnly((v) => !v)}
            title={tr('Chỉ hiện thẻ chưa thuộc', 'Show only unmastered cards')}
          >
            <Filter size={13} /> {unmasteredOnly ? tr('Chỉ thẻ chưa thuộc', 'Unmastered Only') : tr('Tất cả thẻ', 'All Cards')}
          </button>
          <button type="button" className="btn btn-light btn-sm" onClick={handleShuffle}>
            <Shuffle size={13} /> {tr('Xáo trộn', 'Shuffle')}
          </button>
          <button type="button" className="btn btn-light btn-sm" onClick={handleReset}>
            <RotateCcw size={13} /> {tr('Học lại từ đầu', 'Reset')}
          </button>
        </div>
      </div>

      {/* Mastery Progress Bar */}
      <div className="card" style={{ padding: '14px 18px', marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
          <span style={{ fontWeight: 700, color: 'var(--badge-green-text)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={15} /> {tr('Đã thuộc', 'Mastered')}: {masteredCount} / {allCards.length} ({percent}%)
          </span>
          <span style={{ color: 'var(--text-muted)' }}>{tr('Đã ôn phiên này', 'Reviewed this session')}: {sessionReviewed}</span>
        </div>
        <div style={{ height: '7px', background: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${percent}%`,
              height: '100%',
              background: 'var(--class-solid)',
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>

      {queue.length === 0 || sessionFinished ? (
        <div className="card" style={{ padding: '44px 24px', textAlign: 'center' }}>
          <Award size={48} color="var(--class-accent)" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '21px', fontWeight: 800, marginBottom: '8px' }}>
            {allCards.length === 0
              ? tr('Bộ thẻ này chưa có thẻ nào', 'This deck has no cards yet')
              : masteredCount === allCards.length
              ? tr('Tuyệt vời! Bạn đã thuộc tất cả thẻ!', 'All cards mastered!')
              : tr('Hoàn thành phiên ôn tập!', 'Study session completed!')}
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
            {allCards.length === 0
              ? tr('Hãy thêm thẻ flashcard để bắt đầu ôn tập.', 'Add some flashcards to start studying.')
              : tr(
                  `Bạn đã thuộc ${masteredCount}/${allCards.length} thẻ (${percent}%).`,
                  `You mastered ${masteredCount} of ${allCards.length} cards (${percent}%).`
                )}
          </p>
          {allCards.length > 0 && (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleRestartSession}>
                {tr('Ôn lại bộ thẻ', 'Study Again')}
              </button>
              {masteredCount < allCards.length && !unmasteredOnly && (
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setUnmasteredOnly(true)}>
                  {tr('Chỉ ôn thẻ chưa thuộc', 'Review Unmastered Only')} ({allCards.length - masteredCount})
                </button>
              )}
              {unmasteredOnly && (
                <button type="button" className="btn btn-light btn-sm" onClick={() => setUnmasteredOnly(false)}>
                  {tr('Hiện tất cả thẻ', 'Show All Cards')}
                </button>
              )}
              {onBack && (
                <button type="button" className="btn btn-light btn-sm" onClick={onBack}>
                  {tr('Quay lại', 'Back')}
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* 3D Flip Card */}
          <div style={{ perspective: '1200px', marginBottom: '18px' }}>
            <div
              onClick={() => setFlipped((f) => !f)}
              style={{
                position: 'relative',
                minHeight: compact ? '270px' : '320px',
                cursor: 'pointer',
                transformStyle: 'preserve-3d',
                transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
              }}
            >
              {/* Front Face — Clean crisp surface with subtle blue top accent */}
              <div
                className="card"
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  padding: '32px 36px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  background: 'var(--bg-card)',
                  borderTop: '4px solid var(--primary)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {currentCard.tag && (
                    <span className="badge-pill" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                      {currentCard.tag}
                    </span>
                  )}
                  <span className="badge-pill" style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', border: '1px solid var(--border-color)' }}>
                    {tr('CÂU HỎI', 'QUESTION')}
                  </span>
                  {currentStatus && (
                    <span
                      className="badge-pill"
                      style={{
                        background:
                          currentStatus === 'MASTERED'
                            ? 'var(--badge-green-bg)'
                            : currentStatus === 'HARD'
                            ? 'var(--badge-amber-bg)'
                            : 'var(--badge-red-bg)',
                        color:
                          currentStatus === 'MASTERED'
                            ? 'var(--badge-green-text)'
                            : currentStatus === 'HARD'
                            ? 'var(--badge-amber-text)'
                            : 'var(--badge-red-text)'
                      }}
                    >
                      {currentStatus === 'MASTERED'
                        ? tr('ĐÃ THUỘC', 'MASTERED')
                        : currentStatus === 'HARD'
                        ? tr('KHÓ', 'HARD')
                        : tr('HỌC LẠI', 'AGAIN')}
                    </span>
                  )}
                </div>

                <h3 style={{ fontSize: compact ? '18px' : '21px', fontWeight: 700, lineHeight: 1.55, maxWidth: '640px', color: 'var(--text-main)' }}>
                  {currentCard.front}
                </h3>

                {currentCard.hint && (
                  <div style={{ marginTop: '18px' }}>
                    {showHint ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          fontSize: '13.5px',
                          color: 'var(--badge-amber-text)',
                          background: 'var(--badge-amber-bg)',
                          border: '1px solid var(--badge-amber-border)',
                          padding: '7px 14px',
                          borderRadius: '8px'
                        }}
                      >
                        <strong>{tr('Gợi ý', 'Hint')}:</strong> {currentCard.hint}
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-light btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowHint(true);
                        }}
                      >
                        <Lightbulb size={13} color="var(--badge-amber-text)" /> {tr('Xem gợi ý', 'Show Hint')}
                      </button>
                    )}
                  </div>
                )}

                <div style={{ marginTop: '24px', fontSize: '12.5px', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <RotateCw size={13} /> {tr('Nhấn vào thẻ hoặc phím Space để lật xem đáp án', 'Click card or press Space to flip')}
                </div>
              </div>

              {/* Back Face — Calm soft mint-teal card with high-contrast readable text */}
              <div
                className="card"
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  padding: '32px 36px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  background: 'var(--fc-answer-bg)',
                  color: 'var(--fc-answer-text)',
                  border: '1px solid var(--fc-answer-border)',
                  borderTop: '4px solid var(--class-accent)'
                }}
              >
                <span
                  className="badge-pill"
                  style={{
                    background: 'var(--class-soft)',
                    color: 'var(--fc-answer-accent)',
                    border: '1px solid var(--class-border)',
                    marginBottom: '18px'
                  }}
                >
                  {currentCard.tag ? `${currentCard.tag} • ` : ''}{tr('ĐÁP ÁN', 'ANSWER')}
                </span>
                <p
                  style={{
                    fontSize: compact ? '16.5px' : '18.5px',
                    fontWeight: 600,
                    lineHeight: 1.65,
                    maxWidth: '640px',
                    color: 'var(--fc-answer-text)',
                    whiteSpace: 'pre-line'
                  }}
                >
                  {currentCard.back}
                </p>
                <div style={{ marginTop: '24px', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                  {tr('Đánh giá mức độ ghi nhớ bên dưới (Phím tắt: 1 / 2 / 3)', 'Rate how well you knew this below (Keys: 1 / 2 / 3)')}
                </div>
              </div>
            </div>
          </div>

          {/* Spaced Repetition Rating Buttons — Adaptive Light & Dark semantic colors */}
          {flipped ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={() => void handleRate('AGAIN')}
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--badge-red-border)',
                  background: 'var(--badge-red-bg)',
                  color: 'var(--badge-red-text)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '13.5px'
                }}
              >
                {tr('1. Học lại (Lặp sớm)', '1. Again (Repeat Soon)')}
              </button>
              <button
                type="button"
                onClick={() => void handleRate('HARD')}
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--badge-amber-border)',
                  background: 'var(--badge-amber-bg)',
                  color: 'var(--badge-amber-text)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '13.5px'
                }}
              >
                {tr('2. Hơi khó (Ôn lại sau)', '2. Hard (Review Later)')}
              </button>
              <button
                type="button"
                onClick={() => void handleRate('MASTERED')}
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  border: '1px solid var(--badge-green-border)',
                  background: 'var(--badge-green-bg)',
                  color: 'var(--badge-green-text)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '13.5px'
                }}
              >
                {tr('3. Đã thuộc (Ghi nhớ)', '3. Got It (Mastered)')}
              </button>
            </div>
          ) : (
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <button type="button" className="btn btn-primary" onClick={() => setFlipped(true)}>
                <RotateCw size={15} /> {tr('Lật xem đáp án (Space)', 'Reveal Answer (Space)')}
              </button>
            </div>
          )}

          {/* Prev / Counter / Next */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-light btn-sm"
              disabled={isFirstCard}
              style={{ opacity: isFirstCard ? 0.45 : 1, cursor: isFirstCard ? 'not-allowed' : 'pointer' }}
              onClick={handlePrev}
            >
              <ChevronLeft size={15} /> {tr('Thẻ trước', 'Previous')}
            </button>
            <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
              {tr('Thẻ', 'Card')} {idx + 1} / {queue.length}
            </span>
            <button
              type="button"
              className={`btn btn-sm ${isLastCard ? 'btn-success' : 'btn-light'}`}
              onClick={handleNext}
            >
              {isLastCard ? (
                <>
                  {tr('Hoàn thành', 'Finish')} <CheckCircle2 size={15} />
                </>
              ) : (
                <>
                  {tr('Thẻ tiếp', 'Next')} <ChevronRight size={15} />
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
