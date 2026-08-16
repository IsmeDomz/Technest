import { FiStar } from 'react-icons/fi';

export default function Rating({ value = 0, count, size = 14, showValue = true }) {
  const rounded = Math.round(value * 2) / 2;

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center text-amber-500">
        {[1, 2, 3, 4, 5].map((star) => (
          <FiStar
            key={star}
            size={size}
            fill={star <= rounded ? 'currentColor' : 'none'}
            className={star <= rounded ? '' : 'text-gray-300 dark:text-gray-600'}
          />
        ))}
      </div>
      {showValue && (
        <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
          {value?.toFixed?.(1) ?? value}
        </span>
      )}
      {count != null && <span className="text-xs text-gray-400">({count})</span>}
    </div>
  );
}
