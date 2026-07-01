import { Atom } from 'lucide-react';
import clsx from 'clsx';

export function Logo({ size = 'md', withText = true }: { size?: 'sm' | 'md' | 'lg'; withText?: boolean }) {
  const box = { sm: 'w-7 h-7', md: 'w-8 h-8', lg: 'w-11 h-11' }[size];
  const icon = { sm: 'w-3.5 h-3.5', md: 'w-4 h-4', lg: 'w-6 h-6' }[size];
  const text = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl' }[size];

  return (
    <span className="flex items-center gap-2.5">
      <span
        className={clsx(
          box,
          'relative rounded-xl bg-gradient-to-br from-brand-400 via-brand-500 to-purple-600 flex items-center justify-center shadow-lg shadow-brand-500/25'
        )}
      >
        <Atom className={clsx(icon, 'text-white')} />
      </span>
      {withText && (
        <span className={clsx(text, 'font-bold tracking-tight leading-none')}>
          <span className="gradient-text">Auto</span>
          <span className="text-white">Research</span>
        </span>
      )}
    </span>
  );
}
