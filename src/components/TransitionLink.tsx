import type { ComponentProps, MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { withViewTransition } from '@/lib/viewTransition';

/**
 * A router link that changes page inside a view transition. If it sits in an
 * element marked `data-vt-scope`, that element's `data-vt-title` travels to the
 * next page's heading. Modified clicks still open tabs as usual.
 */
export function TransitionLink({ to, onClick, ...props }: ComponentProps<typeof Link>) {
  const navigate = useNavigate();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const title = e.currentTarget.closest('[data-vt-scope]')?.querySelector<HTMLElement>('[data-vt-title]');
    if (title) {
      // The name must be unique, so the current heading gives it up to the one being opened.
      document.querySelector<HTMLElement>('.vt-title')?.style.setProperty('view-transition-name', 'none');
      title.style.viewTransitionName = 'case-title';
    }
    withViewTransition('route', () => navigate(to));
  };

  return <Link to={to} onClick={handleClick} {...props} />;
}
