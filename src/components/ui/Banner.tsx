import { HTMLAttributes } from 'react';

export type BannerVariant = 'error' | 'success' | 'warning' | 'info';

export interface BannerProps extends HTMLAttributes<HTMLDivElement> {
  variant?: BannerVariant;
}

const VARIANT_CLASSES: Record<BannerVariant, string> = {
  error: 'bg-red-900/20 border-red-800 text-red-400',
  success: 'bg-green-900/20 border-green-800 text-green-400',
  warning: 'bg-yellow-900/20 border-yellow-800 text-yellow-300',
  info: 'bg-cyan-900/20 border-cyan-800 text-cyan-300',
};

export default function Banner({ variant = 'info', className = '', children, ...props }: BannerProps) {
  return (
    <div className={`border rounded p-3 text-sm ${VARIANT_CLASSES[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
}
