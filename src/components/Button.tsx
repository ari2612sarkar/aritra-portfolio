import type { ReactNode } from 'react';
import { cx } from '@/lib/utils';

type Variant = 'primary' | 'secondary';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-small font-medium whitespace-nowrap transition-[translate,scale,background-color,border-color,color,filter] duration-300 ease-out-expo hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] active:duration-100';

const variants: Record<Variant, string> = {
  primary: 'accent-fill text-on-accent hover:brightness-110 active:brightness-95',
  secondary:
    'border border-hairline-strong text-primary hover:border-accent hover:text-accent active:bg-accent-soft',
};

/** Button styling, also used directly on router links. */
export function buttonClass(variant: Variant = 'primary', className?: string) {
  return cx(base, variants[variant], className);
}

export function ButtonLink({
  href,
  external,
  download,
  variant,
  className,
  children,
}: {
  href: string;
  external?: boolean;
  download?: boolean;
  variant?: Variant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      data-magnetic
      {...(download ? { download: '' } : {})}
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      className={buttonClass(variant, className)}
    >
      {children}
    </a>
  );
}
