import React, { useState } from 'react';
import { Star } from 'lucide-react';

export function StarRating({ value = 0, size = 16, interactive = false, onChange }) {
  const [hovered, setHovered] = useState(0);
  const displayValue = interactive && hovered > 0 ? hovered : Number(value || 0);

  return (
    <div
      style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}
      onMouseLeave={() => interactive && setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = displayValue >= star - 0.25;
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(star)}
            onMouseEnter={() => interactive && setHovered(star)}
            aria-label={interactive ? `Rate ${star} stars` : undefined}
            style={{
              background: 'none',
              border: 'none',
              padding: interactive ? '2px' : 0,
              cursor: interactive ? 'pointer' : 'default',
              display: 'inline-flex',
              alignItems: 'center',
              lineHeight: 1,
            }}
          >
            <Star
              size={size}
              color={filled ? '#f59e0b' : '#cbd5e1'}
              fill={filled ? '#f59e0b' : 'transparent'}
            />
          </button>
        );
      })}
    </div>
  );
}

export function RatingBadge({ averageRating = 0, reviewCount = 0, dark = false }) {
  const hasReviews = Number(reviewCount) > 0;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        fontSize: '13px',
        fontWeight: 600,
        color: dark ? '#f8fafc' : 'var(--text-main)',
      }}
    >
      <Star
        size={14}
        color="#f59e0b"
        fill={hasReviews ? '#f59e0b' : 'transparent'}
      />
      {hasReviews ? (
        <>
          <span>{Number(averageRating).toFixed(1)}</span>
          <span style={{ color: dark ? '#cbd5e1' : 'var(--text-muted)', fontWeight: 500 }}>
            ({reviewCount})
          </span>
        </>
      ) : (
        <span style={{ color: dark ? '#cbd5e1' : 'var(--text-muted)', fontWeight: 500 }}>
          No reviews yet
        </span>
      )}
    </div>
  );
}
