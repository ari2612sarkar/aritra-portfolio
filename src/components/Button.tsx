import type { ReactNode } from 'react';
import { cx } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost';

const base =
  'group relative inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary:
    'bg-[color:var(--accent)] text-[color:var(--surface)] hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0',
  secondary:
    'border border-hairline-strong text-primary hover:border-[color:var(--accent)] hover:text-accent hover:-translate-y-0.5 active:translate-y-0',
  ghost: 'text-secondary hover:text-primary',
};

/** Button styling for elements this file does not render, such as router links. */
export function buttonClass(variant: Variant = 'primary') {
  return cx(base, variants[variant]);
}

type CommonProps = { variant?: Variant; className?: string; children: ReactNode };

export function ButtonLink({
  href,
  external,
  variant = 'primary',
  className,
  children,
  download,
  ariaLabel,
}: CommonProps & { href: string; external?: boolean; download?: boolean; ariaLabel?: string }) {
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      {...(download ? { download: '' } : {})}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      className={cx(base, variants[variant], className)}
    >
      {children}
    </a>
  );
}

export function Button({
  onClick,
  variant = 'primary',
  className,
  children,
  ariaLabel,
}: CommonProps & { onClick?: () => void; ariaLabel?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={cx(base, variants[variant], className)}>
      {children}
    </button>
  );
}
