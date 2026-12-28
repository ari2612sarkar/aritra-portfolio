/**
 * The light a card catches along its edges. Four strips one pixel thick, in the order top,
 * right, bottom, left, each with a gradient that slides along it; `inside` adds a wide,
 * faint one behind the content. A single sheet behind the card would look the same and
 * cost a card's worth of drawing on every frame.
 */
export function Edge({ inside }: { inside?: boolean }) {
  return (
    <span className="edge" aria-hidden>
      {inside && <em />}
      <b><i /></b>
      <b><i /></b>
      <b><i /></b>
      <b><i /></b>
    </span>
  );
}
