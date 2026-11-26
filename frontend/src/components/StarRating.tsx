import { Star } from 'lucide-react';
import { useState } from 'react';

const RATING_LABELS: Record<number, string> = {
  1: 'Muy malo',
  2: 'Regular',
  3: 'Bueno',
  4: 'Muy bueno',
  5: 'Excelente',
};

interface StarRatingProps {
  rating: number;
  totalReviews?: number;
  size?: 'sm' | 'md' | 'lg';
  showNumeric?: boolean;
  interactive?: boolean;
  onChange?: (value: number) => void;
}

export function StarRating({
  rating,
  totalReviews,
  size = 'sm',
  showNumeric = true,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number>(0);

  const starSize =
    size === 'lg' ? 'h-8 w-8' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4';

  if (interactive) {
    const activeValue = hovered || rating;
    return (
      <div className="flex flex-col items-center gap-2">
        <div
          className="inline-flex items-center gap-1.5"
          role="radiogroup"
          aria-label="Seleccionar calificación de 1 a 5 estrellas"
          onMouseLeave={() => setHovered(0)}
        >
          {[1, 2, 3, 4, 5].map((value) => {
            const isFilled = value <= activeValue;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} ${value === 1 ? 'estrella' : 'estrellas'} - ${RATING_LABELS[value] ?? ''}`}
                onMouseEnter={() => setHovered(value)}
                onFocus={() => setHovered(value)}
                onBlur={() => setHovered(0)}
                onClick={() => onChange?.(value)}
                className="rounded-lg p-1 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <Star
                  className={`${starSize} transition-colors ${
                    isFilled
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-slate-100 text-slate-300'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
        <span className="text-sm font-semibold text-slate-700">
          {activeValue > 0
            ? `${activeValue} / 5 · ${RATING_LABELS[activeValue] ?? ''}`
            : 'Tocá una estrella para calificar'}
        </span>
      </div>
    );
  }

  const rounded = Math.round(rating);

  return (
    <div
      className="inline-flex items-center gap-1.5"
      aria-label={`Calificación promedio ${rating.toFixed(1)} de 5 estrellas`}
    >
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((index) => (
          <Star
            key={index}
            className={`${starSize} ${
              index <= rounded
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-100 text-slate-300'
            }`}
            aria-hidden="true"
          />
        ))}
      </div>
      {showNumeric && (
        <span className="text-sm font-semibold text-slate-800">{rating.toFixed(1)}</span>
      )}
      {totalReviews !== undefined && (
        <span className="text-xs text-slate-500">
          ({totalReviews} {totalReviews === 1 ? 'reseña' : 'reseñas'})
        </span>
      )}
    </div>
  );
}
