import { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-cyan-700 hover:bg-cyan-600 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium',
  secondary: 'bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300',
  success: 'bg-green-900/40 hover:bg-green-800/60 border border-green-700 text-green-300',
  danger: 'bg-red-900/40 hover:bg-red-800/60 border border-red-700 text-red-300',
  ghost: 'bg-transparent hover:bg-gray-800 text-gray-400 hover:text-cyan-400',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'text-xs px-3 py-1.5 rounded',
  md: 'text-sm px-6 py-2.5 rounded-lg',
};

export default function Button({ variant = 'secondary', size = 'sm', className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    />
  );
}
