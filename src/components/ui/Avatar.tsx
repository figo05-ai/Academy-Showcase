import { cn } from '@/lib/cn';

export function Avatar({
  initials,
  size = 'md',
  tone = 'green',
  className,
}: {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'green' | 'gold' | 'cream';
  className?: string;
}) {
  const sizes = { sm: 'h-8 w-8 text-[10px]', md: 'h-10 w-10 text-xs', lg: 'h-14 w-14 text-sm' };
  const tones = {
    green: 'bg-moss-100 text-moss-700 border-moss-100',
    gold: 'bg-gold-100 text-gold-600 border-gold-100',
    cream: 'bg-cream-200 text-forest-900 border-cream-300',
  };
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full border font-extrabold', sizes[size], tones[tone], className)}>
      {initials}
    </span>
  );
}
