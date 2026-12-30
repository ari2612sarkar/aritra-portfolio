import { Fragment } from 'react';

/** A statement whose words light up one after another as they are read past (motion/scenes.ts). */
export function Ignite({ text, className }: { text: string; className?: string }) {
  return (
    <p data-ignite className={className}>
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span data-word>{word}</span>
        </Fragment>
      ))}
    </p>
  );
}
