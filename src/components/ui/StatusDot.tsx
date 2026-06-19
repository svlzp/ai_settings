export type StatusDotTone = 'active' | 'inactive' | 'warning';

export interface StatusDotProps {
  status?: StatusDotTone;
  size?: 'sm' | 'md';
  className?: string;
}

const TONE_CLASSES: Record<StatusDotTone, string> = {
  active: 'bg-green-400',
  inactive: 'bg-red-400',
  warning: 'bg-orange-400',
};

export default function StatusDot({ status = 'active', size = 'sm', className = '' }: StatusDotProps) {
  const sizeClass = size === 'md' ? 'w-3 h-3' : 'w-2 h-2';
  return <span className={`inline-block rounded-full shrink-0 ${sizeClass} ${TONE_CLASSES[status]} ${className}`} />;
}
