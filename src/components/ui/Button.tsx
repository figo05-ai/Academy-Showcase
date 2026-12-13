import React from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold';
type Size = 'sm' | 'md' | 'lg';

export function buttonStyles(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 disabled:cursor-not-allowed disabled:opacity-45';
  const variants: Record<Variant, string> = {
    primary: 'bg-forest-900 text-cream-50 shadow-sm hover:bg-forest-800',
    secondary: 'border border-cream-300 bg-cream-50 text-forest-900 hover:border-moss-600 hover:bg-white',
    ghost: 'text-ink-700 hover:bg-cream-200/70 hover:text-forest-900',
    danger: 'bg-rose-700 text-white hover:bg-rose-800',
    gold: 'bg-gold-500 text-forest-950 hover:bg-gold-600',
  };
  const sizes: Record<Size, string> = {
    sm: 'min-h-9 px-3 py-1.5 text-xs',
    md: 'min-h-10 px-4 py-2 text-sm',
    lg: 'min-h-12 px-5 py-2.5 text-sm',
  };
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => (
    <button ref={ref} type={type} className={buttonStyles(variant, size, className)} {...props} />
  ),
);
Button.displayName = 'Button';
