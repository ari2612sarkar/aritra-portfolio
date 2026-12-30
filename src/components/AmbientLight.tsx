/** Where the light sits for each section, in viewport units from the centre. */
const POSITIONS: Record<string, [x: number, y: number]> = {
  about: [38, -30],
  experience: [-40, -8],
  'btp-1': [36, -14],
  projects: [36, 18],
  expertise: [-34, 26],
  approach: [30, -26],
  github: [-38, -16],
  achievements: [34, 14],
  contact: [0, 46],
};

/**
 * One soft light behind the page that drifts as the visitor moves between
 * sections. It is a single composited layer: only transform and opacity change,
 * and nothing runs between moves. The hero has the field at full strength, so it stays dark there.
 */
export function AmbientLight({ section }: { section: string }) {
  const position = POSITIONS[section];
  const [x, y] = position ?? [0, -40];
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <div
        // Drawn small and enlarged: a gradient loses nothing, and the layer takes a sixteenth of the memory.
        className="absolute top-1/2 left-1/2 -mt-[12.5vmax] -ml-[12.5vmax] h-[25vmax] w-[25vmax] transition-[transform,opacity] duration-[1600ms] ease-out-expo"
        style={{
          transform: `translate3d(${x}vw, ${y}vh, 0) scale(4)`,
          opacity: position ? 1 : 0,
          background: 'radial-gradient(closest-side, var(--ambient), transparent)',
        }}
      />
    </div>
  );
}
