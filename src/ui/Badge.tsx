/* ──────────────────────────────────────────────
   Badge component
   ────────────────────────────────────────────── */
import React from 'react';
import { cn } from './cn';

interface BadgeProps {
  children: React.ReactNode;
  color?: string;          // hex — used for dot & border tint
  variant?: 'solid' | 'outline' | 'subtle';
  size?: 'sm' | 'md';
  className?: string;
  onRemove?: () => void;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  color = '#6366F1',
  variant = 'subtle',
  size = 'sm',
  className,
  onRemove,
}) => {
  const base =
    'inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap select-none transition-colors';
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  const variantClass =
    variant === 'solid'
      ? 'text-white'
      : variant === 'outline'
        ? 'border bg-white'
        : 'bg-opacity-10';

  const style: React.CSSProperties =
    variant === 'solid'
      ? { backgroundColor: color }
      : variant === 'outline'
        ? { borderColor: color, color }
        : { backgroundColor: `${color}18`, color };

  return (
    <span className={cn(base, sizeClass, variantClass, className)} style={style}>
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: color }}
      />
      {children}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 hover:opacity-70 text-current"
        >
          ×
        </button>
      )}
    </span>
  );
};
