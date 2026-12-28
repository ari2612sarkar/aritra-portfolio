import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cx } from '@/lib/utils';

/** Copies text and says so, both visibly and to screen readers. */
export function CopyButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const t = window.setTimeout(() => setState('idle'), 2000);
    return () => window.clearTimeout(t);
  }, [state]);

  const copy = () => {
    // `clipboard` is undefined on insecure origins.
    if (!navigator.clipboard) return setState('failed');
    navigator.clipboard.writeText(text).then(
      () => setState('copied'),
      () => setState('failed'),
    );
  };

  const copied = state === 'copied';
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label}
      className={cx(
        'inline-flex min-h-9 items-center gap-2 rounded-full border border-hairline-strong px-3.5 font-mono text-meta transition-[color,border-color,transform] duration-300 active:scale-95',
        copied ? 'border-accent text-accent' : 'text-secondary hover:border-accent hover:text-accent',
        className,
      )}
    >
      {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      <span aria-live="polite">{copied ? 'Copied' : state === 'failed' ? 'Select to copy' : 'Copy'}</span>
    </button>
  );
}
