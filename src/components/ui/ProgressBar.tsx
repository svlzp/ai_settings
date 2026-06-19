export interface ProgressBarProps {
  percent: number;
  color?: string;
  height?: 'thin' | 'normal';
  className?: string;
}

export default function ProgressBar({ percent, color = 'bg-cyan-500', height = 'normal', className = '' }: ProgressBarProps) {
  const h = height === 'thin' ? 'h-1.5' : 'h-2';
  const pct = Math.max(0, Math.min(100, percent));
  return (
    <div className={`w-full bg-gray-800 rounded ${h} ${className}`}>
      <div className={`${h} rounded ${color} transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}
