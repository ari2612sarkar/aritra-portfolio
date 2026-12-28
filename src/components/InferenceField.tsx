import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type Node = { x: number; y: number; col: number; act: number };
type Edge = { a: number; b: number; w: number };
type Pulse = { edge: number; t: number; speed: number };

const LENS = 190;
const FLOW_LINES = 5;

/**
 * The hero's signal field, in three layers at different depths:
 *  1. long signal lines that drift slowly across the back, each carrying a packet;
 *  2. a feed-forward lattice, drawn once to an offscreen canvas and blitted;
 *  3. activity: pulses that cascade through the lattice column by column.
 *
 * Only the first and third are redrawn, which is what keeps the frame cheap.
 * A mouse shifts the layers against each other by a few pixels. The loop runs at
 * 30 fps on touch devices or when drawing is slow, stops when the field is off
 * screen or the tab is hidden, and never starts under reduced motion.
 */
export function InferenceField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const lattice = document.createElement('canvas');
    const latticeCtx = lattice.getContext('2d')!;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let cols = 0;
    let nodes: Node[] = [];
    let edges: Edge[] = [];
    let outgoing: number[][] = [];
    let inputs: number[] = [];
    let pulses: Pulse[] = [];
    let rgb = '45, 212, 191';

    const color = (alpha: number) => `rgba(${rgb}, ${alpha.toFixed(3)})`;

    function readAccent() {
      const hex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      const n = parseInt(hex.slice(1), 16);
      if (hex.length === 7 && !Number.isNaN(n)) rgb = `${n >> 16}, ${(n >> 8) & 255}, ${n & 255}`;
    }

    function drawLattice() {
      lattice.width = canvas!.width;
      lattice.height = canvas!.height;
      latticeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      latticeCtx.lineWidth = 0.6;
      for (const e of edges) {
        latticeCtx.strokeStyle = color(0.1 * e.w);
        latticeCtx.beginPath();
        latticeCtx.moveTo(nodes[e.a].x, nodes[e.a].y);
        latticeCtx.lineTo(nodes[e.b].x, nodes[e.b].y);
        latticeCtx.stroke();
      }
      latticeCtx.fillStyle = color(0.26);
      latticeCtx.beginPath();
      for (const n of nodes) {
        latticeCtx.moveTo(n.x + 1.1, n.y);
        latticeCtx.arc(n.x, n.y, 1.1, 0, Math.PI * 2);
      }
      latticeCtx.fill();
    }

    function layout() {
      const rect = canvas!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, finePointer ? 2 : 1.5);
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);

      cols = Math.max(5, Math.min(12, Math.round(w / 105)));
      const rows = Math.max(5, Math.min(12, Math.round(h / 84)));
      const padX = w * 0.05;
      const padY = h * 0.1;
      const stepX = (w - padX * 2) / (cols - 1);
      const stepY = (h - padY * 2) / (rows - 1);

      nodes = [];
      for (let c = 0; c < cols; c++) {
        // Alternate columns sit half a step down so this does not read as a grid.
        const shifted = c % 2 === 1;
        for (let r = 0; r < (shifted ? rows - 1 : rows); r++) {
          nodes.push({
            x: padX + c * stepX + (Math.random() - 0.5) * stepX * 0.22,
            y: padY + (r + (shifted ? 0.5 : 0)) * stepY + (Math.random() - 0.5) * stepY * 0.22,
            col: c,
            act: 0,
          });
        }
      }

      // Forward-only edges to the nearest two nodes in the next column.
      edges = [];
      outgoing = nodes.map(() => []);
      inputs = [];
      nodes.forEach((n, i) => {
        if (n.col === 0) inputs.push(i);
        nodes
          .map((other, j) => ({ j, col: other.col, d: Math.abs(other.y - n.y) }))
          .filter((o) => o.col === n.col + 1 && o.d <= stepY * 1.15)
          .sort((p, q) => p.d - q.d)
          .slice(0, 2)
          .forEach((o) => {
            outgoing[i].push(edges.length);
            edges.push({ a: i, b: o.j, w: 0.55 + Math.random() * 0.45 });
          });
      });
      pulses = [];
      drawLattice();
    }

    function fire(i: number) {
      nodes[i].act = 1;
      for (const edge of outgoing[i]) {
        // Not down every edge: a cascade should thin as it travels.
        if (nodes[i].col > 0 && Math.random() > 0.72) continue;
        pulses.push({ edge, t: 0, speed: 0.016 + Math.random() * 0.014 });
      }
    }
    const ignite = () => inputs.length && fire(inputs[(Math.random() * inputs.length) | 0]);

    const pointer = { x: -9999, y: -9999, px: 0, py: 0 };
    const eased = { x: 0, y: 0 };
    let time = 0;

    const flowY = (k: number, x: number) =>
      h * (0.16 + 0.17 * k) +
      Math.sin(x * 0.0042 + k * 1.7 + time * 0.11) * h * 0.045 +
      Math.sin(x * 0.0089 - k + time * 0.07) * h * 0.02;

    function traceFlow(k: number, from: number, to: number) {
      ctx!.beginPath();
      for (let x = from; x <= to; x += 26) {
        if (x === from) ctx!.moveTo(x, flowY(k, x));
        else ctx!.lineTo(x, flowY(k, x));
      }
      ctx!.stroke();
    }

    function draw() {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      // 1. Signal lines, furthest back
      ctx!.translate(eased.x * -6, eased.y * -4);
      ctx!.lineWidth = 1;
      for (let k = 0; k < FLOW_LINES; k++) {
        ctx!.strokeStyle = color(0.07);
        traceFlow(k, -40, w + 40);
        const head = ((time * (22 + k * 5) + k * 311) % (w + 400)) - 200;
        ctx!.strokeStyle = color(0.3);
        traceFlow(k, head, head + 130);
      }
      ctx!.translate(eased.x * 18, eased.y * 12);

      // 2. Lattice
      ctx!.drawImage(lattice, 0, 0, w, h);

      // 3. Activity
      for (const e of edges) {
        const a = nodes[e.a];
        const b = nodes[e.b];
        const flow = Math.max(a.act, b.act * 0.75);
        const d = Math.hypot((a.x + b.x) / 2 - pointer.x, (a.y + b.y) / 2 - pointer.y);
        const near = d < LENS ? (1 - d / LENS) ** 2 : 0;
        if (flow < 0.03 && near < 0.03) continue;
        ctx!.strokeStyle = color(flow * 0.42 + near * 0.3);
        ctx!.lineWidth = 0.5 + flow * 0.8 + near * 0.6;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
      }
      for (const p of pulses) {
        const a = nodes[edges[p.edge].a];
        const b = nodes[edges[p.edge].b];
        const t = p.t < 0.5 ? 2 * p.t * p.t : 1 - (-2 * p.t + 2) ** 2 / 2;
        ctx!.fillStyle = color(0.75 * Math.sin(p.t * Math.PI));
        ctx!.beginPath();
        ctx!.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 1.4, 0, Math.PI * 2);
        ctx!.fill();
      }
      for (const n of nodes) {
        if (n.act < 0.03) continue;
        ctx!.fillStyle = color(n.act * 0.1);
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, 1 + 7.3 * n.act, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.fillStyle = color(n.act * 0.9);
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, 1 + n.act * 1.8, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function advance(steps: number) {
      time += steps / 60;
      eased.x += (pointer.px - eased.x) * Math.min(1, 0.05 * steps);
      eased.y += (pointer.py - eased.y) * Math.min(1, 0.05 * steps);
      const decay = 0.955 ** steps;
      for (const n of nodes) n.act = n.act < 0.01 ? 0 : n.act * decay;
      const arrived: number[] = [];
      pulses = pulses.filter((p) => {
        p.t += p.speed * steps;
        if (p.t < 1) return true;
        arrived.push(edges[p.edge].b);
        return false;
      });
      arrived.forEach(fire);
      if (pulses.length < 70 && Math.random() < 0.12 * steps) ignite();
    }

    readAccent();
    layout();

    const themeObserver = new MutationObserver(() => {
      readAccent();
      drawLattice();
      if (reduced) draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let resizeTimer = 0;
    const composeStill = () => {
      // One composed frame: the structure mid-cascade, with no motion.
      for (const n of nodes) if (n.col < 3) n.act = 0.75 - n.col * 0.25;
      draw();
    };
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        // Mobile browsers fire resize when the address bar hides. Ignore those.
        const rect = canvas.getBoundingClientRect();
        if (Math.abs(rect.width - w) < 1 && Math.abs(rect.height - h) < 120) return;
        layout();
        if (reduced) composeStill();
      }, 180);
    };
    window.addEventListener('resize', onResize);

    if (reduced) {
      composeStill();
      return () => {
        window.clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        themeObserver.disconnect();
      };
    }

    let frame = 0;
    let last = 0;
    let onScreen = true;
    let interval = finePointer ? 0 : 1000 / 31;
    let cost = 0;

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const elapsed = now - last;
      if (elapsed < interval) return;
      last = now;
      advance(Math.min(3, elapsed / (1000 / 60)));
      const start = performance.now();
      draw();
      cost += (performance.now() - start - cost) * 0.05;
      if (cost > 5) interval = 1000 / 31;
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (onScreen && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0.12 },
    );
    io.observe(canvas);
    document.addEventListener('visibilitychange', sync);

    // On the window, so the field responds under the headline as well.
    const onMove = (e: PointerEvent) => {
      if (!onScreen || e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.px = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (finePointer) window.addEventListener('pointermove', onMove, { passive: true });

    for (let i = 0; i < 4; i++) ignite();
    sync();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(resizeTimer);
      io.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
