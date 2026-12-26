import { motion } from 'framer-motion';
import { easeOutExpo, viewportOnce } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Word-level masked reveal. Each word rises out of its own clipping box, so the
 * line assembles rather than fading in as one block.
 *
 * Under reduced motion the text renders plainly with no wrappers, which also
 * keeps it as a single uninterrupted string for screen readers and selection.
 */
export function SplitText({
  text,
  className,
  delay = 0,
  stagger = 0.035,
  as: Tag = 'span',
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
}) {
  const reduced = useReducedMotion();
  if (reduced) return <Tag className={className}>{text}</Tag>;

  const words = text.split(' ');

  return (
    <Tag className={className}>
      <motion.span
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        variants={{ visible: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
        aria-label={text}
        className="inline"
      >
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom pb-[0.12em]"
          >
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: '105%' },
                visible: { y: '0%', transition: { duration: 0.8, ease: easeOutExpo } },
              }}
            >
              {word}
              {i < words.length - 1 ? '\u00A0' : ''}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
