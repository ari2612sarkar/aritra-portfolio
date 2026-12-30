/**
 * The field's particles. Every shape is a formula of a particle's own random numbers and the time,
 * so nothing is stored or uploaded per frame: the page only says which two shapes to blend, and by
 * how much. All shapes fit a unit box and are placed, turned and scaled afterwards.
 */

export const vertex = /* glsl */ `#version 300 es
precision highp float;
#define TAU 6.2831853

layout(location = 0) in vec4 aSeed;
layout(location = 1) in vec3 aMore;

uniform float uTime, uAspect, uPixels, uDrift, uMix, uPaper, uFar;
uniform int uFrom, uTo;
uniform mat3 uTurnFrom, uTurnTo;
uniform vec4 uPlaceFrom, uPlaceTo; // x, y, scale, strength
uniform vec4 uDock[4];             // x, y, scale, strength
uniform vec3 uPointer;             // x, y, strength
uniform vec2 uSway;

out float vAlpha;
out float vHeat;
out float vSoft;

vec3 ball(vec2 r) {
  float z = r.x * 2.0 - 1.0, a = r.y * TAU, q = sqrt(1.0 - z * z);
  return vec3(q * cos(a), z, q * sin(a));
}
float ends(float p) { return smoothstep(0.0, 0.1, p) * smoothstep(1.0, 0.9, p); }
float wander(vec2 p) { return sin(p.x * 1.7 + p.y) * 0.5 + sin(p.x * 3.9 - p.y * 1.6) * 0.3 + sin(p.x * 8.3 + p.y * 2.7) * 0.2; }
vec3 bend(vec3 a, vec3 b, float p, float lift) { return mix(a, b, p) + vec3(0.0, lift * 4.0 * p * (1.0 - p), 0.0); }

/* A ring of helical lanes. Loose data is drawn through its centre and leaves in order. */
vec3 core(vec4 s, vec3 r, float t, out float heat, out float lit) {
  if (s.w < 0.2) {
    float p = fract(s.y + t * (0.03 + 0.025 * s.z));
    float x = mix(-2.5, 2.3, p);
    float order = smoothstep(-0.35, 0.4, x);
    float lane = floor(s.x * 9.0) - 4.0;
    vec2 wild = (r.xy - 0.5) * (0.5 + 1.1 * smoothstep(0.0, -2.0, x)) + 0.1 * vec2(sin(t * 0.7 + s.z * 40.0), cos(t * 0.6 + s.x * 40.0));
    heat = 0.25 + 0.75 * order;
    lit = ends(p) * 0.95;
    return vec3(mix(wild, vec2(lane * 0.055, cos(lane * 1.3) * 0.07), order), x);
  }
  float a = s.x * TAU + t * 0.05;
  float lane = floor(s.y * 30.0) / 30.0;
  float b = lane * TAU + a * 2.0 + t * 0.2;
  float stray = step(0.88, r.x);
  float tube = 0.27 + 0.04 * sin(a * 3.0 - t * 0.4) + (r.y - 0.5) * 0.016 + stray * r.z * r.z * 0.55;
  float wave = 0.5 + 0.5 * cos(a * 2.0 - t * 0.7 + lane * 2.0);
  heat = pow(wave, 5.0);
  lit = mix(0.5 + 0.5 * heat, 0.3, stray);
  return vec3((0.68 + tube * cos(b)) * cos(a), (0.68 + tube * cos(b)) * sin(a), tube * sin(b));
}

/* One orchestrator, seven agents, and the messages between them. */
vec3 agents(float q, vec4 s, vec3 r, float t, out float heat, out float lit) {
  float k = floor(s.y * 7.0);
  float a = k / 7.0 * TAU + t * 0.12;
  vec3 at = vec3(cos(a) * 0.98, sin(a) * 0.6, sin(a + 0.8) * 0.45);
  if (s.w < 0.2) { heat = 0.75; lit = 0.9; return ball(r.xy) * 0.2 * (0.9 + 0.1 * sin(t * 1.4)); }
  if (s.w < 0.36) { heat = 0.15; lit = 0.35; float o = q * TAU; return vec3(cos(o) * 0.98, sin(o) * 0.6, sin(o + 0.8) * 0.45); }
  if (s.w < 0.72) { heat = 0.2; lit = 0.85; return at + ball(r.xy) * 0.095; }
  float p = fract(s.z + t * 0.16);
  float packet = pow(0.5 + 0.5 * cos((p - t * 0.4 - k * 0.37) * TAU), 14.0);
  heat = packet; lit = 0.28 + packet;
  return bend(vec3(0.0), at, p, 0.1 * sin(k * 2.0));
}

/* A gateway, five services and three stores, with requests falling through them. */
vec3 backend(float q, vec4 s, vec3 r, float t, out float heat, out float lit) {
  float o = q * TAU + t * 0.1;
  float svc = floor(s.y * 5.0), db = floor(s.z * 3.0);
  vec3 top = vec3(0.0, 0.72, 0.0);
  vec3 mid = vec3((svc - 2.0) * 0.44, 0.06, 0.12 * cos(svc * 2.0));
  vec3 low = vec3((db - 1.0) * 0.66, -0.7, 0.0);
  if (s.w < 0.2) { heat = 0.5; lit = 0.8; float w = 1.0 - 0.22 * floor(r.x * 3.0); return top + vec3(cos(o) * 0.62 * w, 0.0, sin(o) * 0.24 * w); }
  if (s.w < 0.42) { heat = 0.3; lit = 0.85; return mid + vec3(cos(o) * 0.15, (floor(r.x * 3.0) - 1.0) * 0.05, sin(o) * 0.12); }
  if (s.w < 0.66) { heat = 0.1; lit = 0.8; return low + vec3(cos(o) * 0.22, (floor(r.x * 5.0) - 2.0) * 0.085, sin(o) * 0.15); }
  float p = fract(r.z + t * (0.18 + 0.05 * r.y));
  bool first = s.w < 0.83;
  heat = 0.35 + 0.65 * p; lit = ends(p) * 0.8;
  vec3 from = first ? top + vec3((svc - 2.0) * 0.22, 0.0, 0.0) : mid;
  vec3 to = first ? mid : low;
  vec3 at = mix(from, to, p);
  at.x = mix(from.x, to.x, smoothstep(0.0, 1.0, p));
  return at + (r - 0.5) * 0.016;
}

/* Loose records spiral down a funnel and settle into ordered storage. */
vec3 store(float q, vec4 s, vec3 r, float t, out float heat, out float lit) {
  if (s.w < 0.55) {
    float p = fract(s.y + t * 0.055);
    float wide = mix(1.05, 0.12, pow(p, 0.55));
    float arm = floor(s.z * 5.0) / 5.0 * TAU;
    float a = arm + p * 7.0 + t * 0.25 + (r.x - 0.5) * mix(1.1, 0.1, p);
    heat = p * p; lit = ends(p) * 0.8;
    return vec3(cos(a) * wide, mix(0.92, -0.22, p) + (r.y - 0.5) * 0.12 * (1.0 - p), sin(a) * wide * 0.55);
  }
  float disc = floor(s.y * 5.0);
  float ring = 0.2 + 0.38 * sqrt(floor(s.z * 5.0 + 1.0) / 5.0);
  float a = q * TAU + t * 0.12 * (mod(disc, 2.0) * 2.0 - 1.0);
  heat = smoothstep(0.93, 1.0, cos(a - t * 0.9 + disc)); lit = 0.55 + heat * 0.5;
  return vec3(cos(a) * ring, -0.32 - disc * 0.15, sin(a) * ring * 0.5);
}

/* Five layers of a network. Activations cross one layer at a time. */
vec3 nodeAt(float layer, float r) {
  float n = layer < 0.5 ? 4.0 : layer < 3.5 ? 6.0 : 3.0;
  float i = floor(r * n);
  return vec3((layer - 2.0) * 0.5, ((i + 0.5) / n - 0.5) * (n * 0.27 + 0.1), 0.22 * sin(i * 2.1 + layer * 1.3));
}
vec3 learning(float q, vec4 s, vec3 r, float t, out float heat, out float lit) {
  if (s.w < 0.42) {
    float layer = floor(s.y * 5.0);
    float on = pow(0.5 + 0.5 * cos((t * 0.3 - layer * 0.2) * TAU), 6.0);
    heat = on; lit = 0.6 + on * 0.6;
    return nodeAt(layer, s.z) + ball(r.xy) * 0.062;
  }
  float layer = floor(s.y * 4.0), p = r.z;
  float front = fract(t * 0.3 - layer * 0.2);
  float near = exp(-pow((p - front) * 5.0, 2.0));
  heat = near; lit = 0.2 + near * 0.9;
  return mix(nodeAt(layer, s.z), nodeAt(layer + 1.0, r.x), p);
}

/* Loose particles at every depth. The near ones pass faster than the far ones. */
vec3 dust(vec4 s, vec3 r, float t, out float heat, out float lit) {
  float z = mix(-2.6, 1.1, s.z);
  float reach = (3.17 - z) / 3.17;
  float y = fract(s.y + t * 0.004 + uDrift / (reach * 2.4)) * 2.0 - 1.0;
  heat = step(0.93, r.x) * 0.7;
  lit = 0.2 + 0.5 * r.y * r.y + heat * 0.3;
  return vec3((s.x * 2.0 - 1.0) * uAspect * reach * 1.05, y * reach * 1.1, z);
}

/* Free movement on one side, checked rows on the other. */
vec3 seam(vec4 s, vec3 r, float t, out float heat, out float lit) {
  float p = fract(s.y + t * 0.03);
  float x = mix(-1.15, 1.15, p);
  float order = smoothstep(-0.12, 0.1, x);
  float row = (floor(s.x * 13.0) - 6.0) * 0.105;
  float loose = wander(vec2(x * 2.2 + s.x * 9.0, t * 0.35 + s.z * 6.0)) * 0.72;
  heat = exp(-pow(x * 9.0, 2.0)) + 0.12;
  lit = ends(p) * (0.55 + heat * 0.6);
  return vec3(mix(x, x, order), mix(loose, row, order), mix((s.z - 0.5) * 1.2, 0.0, order));
}

/* Stacked traces, like a long recording read line by line. */
vec3 ridge(vec4 s, vec3 r, float t, out float heat, out float lit) {
  float row = floor(s.y * 22.0) / 21.0;
  float x = s.x * 2.0 - 1.0;
  float hill = exp(-pow(x * 2.0 + 0.35 * sin(row * 9.0), 2.0));
  float peak = pow(abs(wander(vec2(x * 3.4 + row * 13.0, t * 0.35 + row * 5.0))), 1.4) * hill;
  heat = smoothstep(0.12, 0.6, peak);
  lit = (0.42 + heat * 0.6) * smoothstep(1.0, 0.75, abs(x));
  return vec3(x * 1.15, mix(-0.62, 0.55, row) + peak * 0.5, (0.5 - row) * 0.7);
}

/* Seven groups of related points, with a few links between them. */
vec3 clusters(vec4 s, vec3 r, float t, out float heat, out float lit) {
  float k = floor(s.x * 7.0), next = mod(k + 1.0 + floor(s.z * 3.0), 7.0);
  vec3 at = vec3(cos(k * 0.9 + 0.3), sin(k * 1.9 + 0.6), cos(k * 2.7)) * vec3(0.95, 0.62, 0.55);
  vec3 to = vec3(cos(next * 0.9 + 0.3), sin(next * 1.9 + 0.6), cos(next * 2.7)) * vec3(0.95, 0.62, 0.55);
  if (s.w < 0.72) { heat = r.z * r.z * 0.6; lit = 0.7; return at + ball(r.xy) * (0.1 + 0.17 * pow(r.z, 1.6)) * (1.0 + 0.05 * sin(t + k)); }
  float p = fract(s.y + t * 0.06);
  heat = 0.4; lit = ends(p) * 0.4;
  return mix(at, to, p) + 0.07 * sin(p * 3.14159) * vec3(sin(k * 3.0), cos(k * 3.0), 0.0);
}

/* A measured surface: a regular mesh carrying one travelling wave. */
vec3 waves(vec4 s, vec3 r, float t, out float heat, out float lit) {
  float gx = floor(s.x * 78.0) / 77.0 * 2.0 - 1.0, gz = floor(s.y * 49.0) / 48.0 * 2.0 - 1.0;
  float d = length(vec2(gx * 1.4, gz));
  float h = sin(d * 7.0 - t * 1.1) * exp(-d * 1.2) * 0.3;
  heat = smoothstep(0.06, 0.24, h);
  lit = (0.4 + heat * 0.8) * smoothstep(1.25, 0.6, d);
  return vec3(gx * 1.35, h, gz * 1.2);
}

/* A history: one trunk, branches that leave it and come back, and commits along the way. */
vec3 branches(vec4 s, vec3 r, float t, out float heat, out float lit) {
  float k = floor(s.x * 8.0) - 1.0;
  float p = fract(s.y + t * 0.015);
  bool commit = s.w < 0.34;
  if (commit) p = (floor(s.y * 9.0) + 0.5) / 9.0;
  float y = mix(-1.0, 1.0, p);
  float x = 0.0;
  if (k >= 1.0) {
    float start = fract(k * 0.37) * 0.5, span = 0.34 + 0.2 * fract(k * 0.71);
    float inside = smoothstep(start, start + 0.12, p) * smoothstep(start + span, start + span - 0.12, p);
    x = inside * (0.17 + 0.17 * floor((k + 1.0) * 0.5)) * (mod(k, 2.0) * 2.0 - 1.0);
  }
  heat = commit ? 0.7 : 0.1;
  lit = (commit ? 0.9 : 0.5) * smoothstep(1.0, 0.8, abs(y));
  return vec3(x, y, 0.12 * sin(k * 2.0)) + (commit ? ball(r.xy) * 0.03 : (r - 0.5) * 0.008);
}

/* The mark in the header, drawn together from everything that came before it. */
vec3 slash(vec4 s, vec3 r, float t, out float heat, out float lit) {
  float y = s.y * 2.0 - 1.0;
  float edge = step(0.6, s.w);
  float side = edge > 0.5 ? sign(s.x - 0.5) * 0.105 : (s.x - 0.5) * 0.2;
  float run = pow(0.5 + 0.5 * cos((s.y - t * 0.14) * TAU), 10.0);
  float loose = step(0.93, r.x);
  heat = 0.15 + run * 0.85; lit = mix(0.45 + 0.35 * edge + run * 0.4, 0.3, loose);
  return vec3(y * 0.36 + side, y * 0.95, (r.y - 0.5) * 0.12) + loose * ball(r.yz) * 0.6 * r.z;
}

vec3 shape(int form, vec4 s, vec3 r, float t, mat3 turn, vec4 place, out float heat, out float lit) {
  vec3 p;
  if (form == 1) {
    float g = min(floor(s.x * 4.0), 3.0), q = fract(s.x * 4.0);
    vec4 dock = uDock[int(g)];
    if (g < 0.5) p = agents(q, s, r, t, heat, lit);
    else if (g < 1.5) p = backend(q, s, r, t, heat, lit);
    else if (g < 2.5) p = store(q, s, r, t, heat, lit);
    else p = learning(q, s, r, t, heat, lit);
    float yaw = sin(t * 0.21 + g) * 0.3 + uSway.x * 0.5, tip = 0.22 + uSway.y * 0.3;
    p.xz = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)) * p.xz;
    p.yz = mat2(cos(tip), sin(tip), -sin(tip), cos(tip)) * p.yz;
    lit *= dock.w;
    return p * dock.z + vec3(dock.xy, 0.0);
  }
  if (form == 0) p = core(s, r, t, heat, lit);
  else if (form == 2) p = dust(s, r, t, heat, lit);
  else if (form == 3) p = seam(s, r, t, heat, lit);
  else if (form == 4) p = ridge(s, r, t, heat, lit);
  else if (form == 5) p = clusters(s, r, t, heat, lit);
  else if (form == 6) p = waves(s, r, t, heat, lit);
  else if (form == 7) p = branches(s, r, t, heat, lit);
  else p = slash(s, r, t, heat, lit);
  lit *= place.w;
  return turn * p * place.z + vec3(place.xy, 0.0);
}

void main() {
  float heatA, litA, heatB, litB;
  // Particles leave one shape and reach the next in their own time, so a change travels through the field.
  float mixed = smoothstep(0.0, 1.0, clamp(uMix * 1.55 - aMore.x * 0.55, 0.0, 1.0));
  vec3 p = shape(uFrom, aSeed, aMore, uTime, uTurnFrom, uPlaceFrom, heatA, litA);
  if (mixed > 0.0) {
    vec3 to = shape(uTo, aSeed, aMore, uTime, uTurnTo, uPlaceTo, heatB, litB);
    float free = sin(mixed * 3.14159);
    p = mix(p, to, mixed);
    p += free * 0.16 * vec3(sin(p.y * 3.1 + uTime * 0.6 + aSeed.z * 5.0), cos(p.x * 2.7 - uTime * 0.5 + aSeed.x * 5.0), sin(p.x * 2.1 + aSeed.y * 6.0) * 1.6);
    vHeat = mix(heatA, heatB, mixed) + free * 0.2;
    vAlpha = mix(litA, litB, mixed);
  } else {
    vHeat = heatA;
    vAlpha = litA;
  }

  vec2 away = p.xy - uPointer.xy;
  float push = exp(-dot(away, away) * 16.0) * uPointer.z;
  p.xy += (normalize(away + 1e-4) * 0.075 + vec2(-away.y, away.x) * 0.5) * push;
  vHeat += push * 0.55;

  float depth = uFar - p.z;
  // Out of focus: larger and fainter by the same measure.
  float blur = abs(p.z) * 1.15 + max(0.0, p.z - 0.4) * 3.0;
  float size = (1.45 + aMore.y * 1.0 + vHeat * 0.9) * uPixels;
  float spread = 1.0 + blur;
  gl_Position = vec4(p.xy * uFar / uAspect * vec2(1.0, uAspect), 0.0, depth);
  gl_PointSize = max(1.0, size * spread * uFar / max(depth, 0.4));
  vAlpha *= (1.0 / (1.0 + blur * blur * 1.6 + blur)) * mix(1.0, 0.92, uPaper);
  vSoft = clamp(0.55 - blur * 0.3, 0.0, 0.55);
  if (vAlpha < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const fragment = /* glsl */ `#version 300 es
precision highp float;
in float vAlpha;
in float vHeat;
in float vSoft;
uniform vec3 uCool, uWarm, uHot;
uniform float uPaper;
out vec4 colour;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, vSoft, d) * min(vAlpha, 1.0);
  vec3 c = mix(mix(uCool, uWarm, smoothstep(0.0, 0.6, vHeat)), uHot, smoothstep(0.65, 1.3, vHeat));
  // On black the field is light and adds up; its brightness doubles as its cover. On paper it is ink.
  colour = vec4(c, mix(max(c.r, max(c.g, c.b)), 1.0, uPaper)) * a;
}`;
