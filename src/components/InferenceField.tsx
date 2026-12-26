import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Hero visualisation: a layered feed-forward field.
 *
 * Deliberately NOT a random particle constellation. Nodes sit in columns, edges
 * only ever run forward to the next column, and activity enters at the left and
 * cascades rightward — the shape of an inference pass or a staged pipeline,
 * which is what the work on this site actually is.
 *
 * Behaviour
 *  - A firing at column 0 propagates forward; each activated node re-fires a
 *    subset of its forward edges, so cascades fan out and die naturally.
 *  - Edge brightness tracks the activation of its endpoints, so you see the
 *    wavefront move rather than isolated dots.
 *  - The pointer acts as a local attention lens: nearby nodes and edges gain
 *    weight, falling off smoothly with distance.
 *
 * Performance
 *  - DPR capped at 2; column/row counts scale with viewport and are hard-capped.
 *  - Edges are precomputed once per layout, never searched per frame.
 *  - rAF pauses when scrolled out of view or the tab is hidden.
 *  - prefers-reduced-motion renders one composed static frame and stops.
 */

type Node = {
  x: number;
  y: number;
  bx: number;
  by: number;
  col: number;
  act: number;
  phase: number;
};

type Edge = { a: number; b: number; w: number };
type Pulse = { e: number; t: number; speed: number };

export function InferenceField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let nodes: Node[] = [];
    let edges: Edge[] = [];
    let pulses: Pulse[] = [];
    let cols = 0;
    let raf = 0;
    let running = true;
    let t = 0;

    const ptr = { x: -9999, y: -9999, on: false };
    const LENS = 190;

    const readAccent = () =>
      getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#2dd4bf';
    let accent = readAccent();
    let rgb: [number, number, number] = [45, 212, 191];

    const parse = (hex: string): [number, number, number] => {
      const s = hex.replace('#', '');
      const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const col = (a: number) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;

    function layout() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas!.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(5, Math.min(12, Math.round(w / 105)));
      const rows = Math.max(5, Math.min(12, Math.round(h / 84)));

      nodes = [];
      // Inset the field so nodes never sit hard against the edges.
      const padX = w * 0.05;
      const padY = h * 0.1;
      const stepX = (w - padX * 2) / (cols - 1);
      const stepY = (h - padY * 2) / Math.max(1, rows - 1);

      for (let c = 0; c < cols; c++) {
        // Stagger alternate columns so the lattice does not read as a plain grid.
        const offset = c % 2 === 0 ? 0 : stepY * 0.5;
        const n = c % 2 === 0 ? rows : rows - 1;
        for (let r2 = 0; r2 < n; r2++) {
          const jx = (Math.random() - 0.5) * stepX * 0.22;
          const jy = (Math.random() - 0.5) * stepY * 0.22;
          const x = padX + c * stepX + jx;
          const y = padY + r2 * stepY + offset + jy;
          nodes.push({ x, y, bx: x, by: y, col: c, act: 0, phase: Math.random() * Math.PI * 2 });
        }
      }

      // Forward-only edges: each node links to its nearest few in the next column.
      edges = [];
      const reach = stepY * 1.15; // keep connections local; no long diagonals
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].col >= cols - 1) continue;
        const nxt = nodes
          .map((n, j) => ({ j, n }))
          .filter((o) => o.n.col === nodes[i].col + 1 && Math.abs(o.n.by - nodes[i].by) <= reach)
          .sort((p, q) => Math.abs(p.n.by - nodes[i].by) - Math.abs(q.n.by - nodes[i].by))
          .slice(0, 2);
        for (const o of nxt) edges.push({ a: i, b: o.j, w: 0.55 + Math.random() * 0.45 });
      }
      pulses = [];
    }

    const outgoing = (i: number) => {
      const out: number[] = [];
      for (let e = 0; e < edges.length; e++) if (edges[e].a === i) out.push(e);
      return out;
    };

    function fire(i: number, depth = 0) {
      nodes[i].act = 1;
      if (depth > cols) return;
      for (const e of outgoing(i)) {
        // Fan out, but not down every edge — cascades should thin as they travel.
        if (depth > 0 && Math.random() > 0.72) continue;
        pulses.push({ e, t: 0, speed: 0.016 + Math.random() * 0.014 });
      }
    }

    function ignite() {
      const inputs: number[] = [];
      for (let i = 0; i < nodes.length; i++) if (nodes[i].col === 0) inputs.push(i);
      if (inputs.length) fire(inputs[(Math.random() * inputs.length) | 0]);
    }

    function lens(x: number, y: number) {
      if (!ptr.on) return 0;
      const dx = x - ptr.x;
      const dy = y - ptr.y;
      const d = Math.hypot(dx, dy);
      if (d > LENS) return 0;
      const k = 1 - d / LENS;
      return k * k; // smooth falloff
    }

    function render(step: boolean) {
      ctx!.clearRect(0, 0, w, h);

      // Edges
      for (const e of edges) {
        const a = nodes[e.a];
        const b = nodes[e.b];
        const flow = Math.max(a.act, b.act * 0.75);
        const near = Math.max(lens((a.x + b.x) / 2, (a.y + b.y) / 2), 0);
        const alpha = 0.085 * e.w + flow * 0.42 + near * 0.3;
        if (alpha < 0.012) continue;
        ctx!.strokeStyle = col(alpha);
        ctx!.lineWidth = 0.5 + flow * 0.8 + near * 0.6;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
      }

      // Pulses
      for (const p of pulses) {
        const e = edges[p.e];
        const a = nodes[e.a];
        const b = nodes[e.b];
        // Ease so a pulse accelerates out and settles in.
        const tt = p.t < 0.5 ? 2 * p.t * p.t : 1 - (-2 * p.t + 2) ** 2 / 2;
        const x = a.x + (b.x - a.x) * tt;
        const y = a.y + (b.y - a.y) * tt;
        const fade = Math.sin(p.t * Math.PI);
        ctx!.fillStyle = col(0.75 * fade);
        ctx!.beginPath();
        ctx!.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = col(0.1 * fade);
        ctx!.beginPath();
        ctx!.arc(x, y, 5, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Nodes
      for (const n of nodes) {
        const near = lens(n.x, n.y);
        const a = 0.22 + n.act * 0.72 + near * 0.5;
        const r = 1.0 + n.act * 1.8 + near * 1.3;
        if (n.act > 0.08) {
          ctx!.fillStyle = col(n.act * 0.1);
          ctx!.beginPath();
          ctx!.arc(n.x, n.y, r + 5.5 * n.act, 0, Math.PI * 2);
          ctx!.fill();
        }
        ctx!.fillStyle = col(a);
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx!.fill();
      }

      if (!step) return;

      t += 0.0055;
      for (const n of nodes) {
        // Very slow breathing drift, anchored to the layout position.
        n.x = n.bx + Math.sin(t + n.phase) * 2.4;
        n.y = n.by + Math.cos(t * 0.82 + n.phase) * 2.4;
        n.act *= 0.955;
        if (n.act < 0.004) n.act = 0;
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].t += pulses[i].speed;
        if (pulses[i].t >= 1) {
          fire(edges[pulses[i].e].b, nodes[edges[pulses[i].e].b].col);
          pulses.splice(i, 1);
        }
      }
      if (pulses.length < 70 && Math.random() < 0.12) ignite();
    }

    function loop() {
      if (!running) return;
      render(true);
      raf = requestAnimationFrame(loop);
    }

    rgb = parse(accent);
    layout();

    if (reduced) {
      // One composed frame: the structure, mid-cascade, with no motion.
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].col < 3) nodes[i].act = Math.max(0, 0.75 - nodes[i].col * 0.25);
      }
      render(false);
      return;
    }

    for (let i = 0; i < 5; i++) ignite();

    const io = new IntersectionObserver(
      ([en]) => {
        const vis = en.isIntersecting && !document.hidden;
        if (vis && !running) {
          running = true;
          loop();
        } else if (!vis) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        loop();
      }
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.on = true;
    };
    const onLeave = () => {
      ptr.on = false;
    };
    const onDown = (e: PointerEvent) => {
      // Tapping injects a cascade from the nearest input node.
      const r = canvas.getBoundingClientRect();
      const py = e.clientY - r.top;
      let best = -1;
      let bd = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        if (nodes[i].col !== 0) continue;
        const d = Math.abs(nodes[i].y - py);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      if (best >= 0) fire(best);
    };

    let rt = 0;
    const onResize = () => {
      window.clearTimeout(rt);
      rt = window.setTimeout(layout, 180);
    };
    const themeObs = new MutationObserver(() => {
      accent = readAccent();
      rgb = parse(accent);
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    document.addEventListener('visibilitychange', onVis);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('resize', onResize);
    loop();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(rt);
      io.disconnect();
      themeObs.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
