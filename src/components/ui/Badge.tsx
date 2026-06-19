import { HTMLAttributes } from 'react';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'custom';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  pill?: boolean;
}

// 'custom' deliberately defines no color at all (bg/border/text) so callers
// supply every color class themselves via className — Tailwind resolves
// conflicting same-property utility classes by stylesheet order, not by
// position in the className string, so mixing a baked-in color with an
// override color here would be unreliable.
const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-gray-800 border-gray-700 text-gray-300',
  success: 'bg-green-900/40 border-green-700 text-green-300',
  warning: 'bg-yellow-900/40 border-yellow-700 text-yellow-300',
  danger: 'bg-red-900/40 border-red-700 text-red-300',
  info: 'bg-cyan-900/40 border-cyan-600 text-cyan-300',
  custom: '',
};

export default function Badge({ tone = 'neutral', pill = false, className = '', children, ...props }: BadgeProps) {
  return (
    <span
      className={`inline-block text-xs px-2 py-0.5 border font-mono ${pill ? 'rounded-full' : 'rounded'} ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
