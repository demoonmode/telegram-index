// Flowers, firs and christmas balls as meshes. Every shape is built three times, for q = 0 (a bud), .5 and 1 (open);
// the graphics card moves the points between the three. Tone: 0 dark, 1 the usual color, 2 white.
// Hue: 0 petals or needles, 1 stem and leaves (or wood), 2 star, stamens, lights, 3 bow, toys, gifts, 4 snow and glass.
// Group: 0 usual, 1 swings and spins like a ball on a thread, 2 snow, 3 a falling petal, 4 twinkles, 5 swings but stays turned to the viewer, 6 the same and twinkles
const BLOOM = (() => {
const { sin, cos, PI, abs, min, max, sqrt, pow, exp, atan2, hypot, floor } = Math, TAU = PI * 2;
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + (b - a) * rnd();
const mix = (a, b, k) => a + (b - a) * k, sat = x => min(1, max(0, x)), step = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp3 = (a, b, k) => add(a, sub(b, a), k);
class Mesh {
  constructor(q) { this.q = q; this.v = []; this.i = []; this.h = 0; this.g = 0; this.d = 0; this.move = null; }
  as(h, f) { const was = this.h; this.h = h; f(); this.h = was; }
  group(g, f) { const was = this.g; this.g = g; f(); this.g = was; }
  still(f) { this.group(5, f); }
  // Grows out of the point c; d is the delay, 0..1
  pop(c, d, f) { const was = [this.move, this.d], k = max(.001, this.q); this.move = p => lerp3(c, p, k); this.d = d; f(); [this.move, this.d] = was; }
  // A sheet of points f(u, v) with tone(u, v); glass > .5 shows only the edge
  sheet(nu, nv, f, tone, glass = 0, dull = 0) {
    const n1 = nv + 1, count = (nu + 1) * n1, P = new Float64Array(count * 3), base = this.v.length / 11, last = this.q === 1, fixed = typeof tone === "number", { v: V, i: I, move, g, d } = this, kind = dull + 2 * this.h;
    for (let i = 0, o = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, o += 3) { const p = f(i / nu, j / nv); P[o] = p[0]; P[o + 1] = p[1]; P[o + 2] = p[2]; }
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const o = (i * n1 + j) * 3, l = (j ? o - 3 : o), r = (j < nv ? o + 3 : o); let x = 0, y = 0, z = 0;
      if (this.q !== .5) {                                   // the normal of the middle state is not used
        for (let a = i, k = 0; k < 2; k++, a = i ? i - 1 : 1) {   // at a pole the row next to it helps
          const u = (min(nu, a + 1) * n1 + j) * 3, w = (max(0, a - 1) * n1 + j) * 3, s = (a - i) * n1 * 3, L = l + s, R = r + s;
          const ax = P[u] - P[w], ay = P[u + 1] - P[w + 1], az = P[u + 2] - P[w + 2], bx = P[R] - P[L], by = P[R + 1] - P[L + 1], bz = P[R + 2] - P[L + 2];
          x = ay * bz - az * by; y = az * bx - ax * bz; z = ax * by - ay * bx; const m = sqrt(x * x + y * y + z * z);
          if (m > 1e-13) { x /= m; y /= m; z /= m; break; }
        }
      }
      let a = P[o], b = P[o + 1], c = P[o + 2]; if (move) [a, b, c] = move([a, b, c]);
      V.push(a, b, c, x, y, z, !last ? 0 : fixed ? tone : tone(i / nu, j / nv), glass, kind, g, d);
      if (last && i < nu && j < nv) { const a = base + i * n1 + j, b = a + n1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    }
  }
  // A tube along f(u); radius and tone may change along it
  tube(f, r, tone, nu = 24, nv = 7, dull = 0) {
    const R = typeof r === "function" ? r : () => r, C = []; let side = null;
    for (let i = 0; i <= nu; i++) { const u = i / nu, e = 1e-3, d = norm(sub(f(min(1, u + e)), f(max(0, u - e)))); side = side ? norm(sub(side, d.map(x => x * dot(side, d)))) : norm(cross(d, abs(d[2]) < .9 ? [0, 0, 1] : [0, 1, 0])); C.push([f(u), side, cross(d, side)]); }
    this.sheet(nu, nv, (u, v) => { const [p, a, b] = C[Math.round(u * nu)], w = v * TAU, k = R(u); return add(add(p, a, cos(w) * k), b, sin(w) * k); }, tone, 0, dull);
  }
  ball(c, r, tone, n = 12) { const q = Array.isArray(r) ? r : [r, r, r]; this.sheet(n, n * 2, (u, v) => { const a = u * PI, b = v * TAU; return [c[0] + q[0] * sin(a) * cos(b), c[1] + q[1] * cos(a), c[2] + q[2] * sin(a) * sin(b)]; }, tone); }
  star(c, r, tone, inner = .42) { this.as(2, () => this.sheet(2, 40, (u, v) => { const a = v * 10, i = floor(a), f = a - i, p = k => [sin(k * PI / 5) * (k % 2 ? inner : 1) * r, cos(k * PI / 5) * (k % 2 ? inner : 1) * r], q = p(i), w = p(i + 1), z = 1 - u * 2, e = 1 - abs(z); return [c[0] + mix(q[0], w[0], f) * e, c[1] + mix(q[1], w[1], f) * e, c[2] + z * r * .22]; }, tone)); }
  // Something that flies by itself: a place, three numbers for the shader and the points around the place
  flying(g, place, numbers, f) { const from = this.v.length, q = this.q; this.q = q; f(); if (q !== 1) for (let i = from; i < this.v.length; i += 11) for (let k = 0; k < 3; k++) this.v[i + k] = q ? numbers[k] : place[k]; for (let i = from; i < this.v.length; i += 11) this.v[i + 9] = g; }
}
// Local space of a flower: z looks along dir
const frame = (o, dir, roll = 0, s = 1) => { const z = norm(dir), x0 = norm(cross(abs(z[1]) > .99 ? [0, 0, -1] : [0, 1, 0], z)), y0 = cross(z, x0), c = cos(roll), d = sin(roll), x = add(x0.map(q => q * c), y0, d), y = add(y0.map(q => q * c), x0, -d); return p => add(add(add(o, x, p[0] * s), y, p[1] * s), z, p[2] * s); };
// Middle line of a petal: th(u) is the angle from the axis of the flower
function spine(th, len, r0 = 0, z0 = 0, n = 80) { const S = [[r0, z0, th(0)]]; for (let i = 1; i <= n; i++) { const a = th((i - .5) / n), p = S[i - 1]; S.push([p[0] + sin(a) * len / n, p[1] + cos(a) * len / n, th(i / n)]); } return u => { const x = sat(u) * n, i = min(n - 1, floor(x)), f = x - i; return [0, 1, 2].map(k => mix(S[i][k], S[i + 1][k], f)); }; }
const bez = (a, b, c, d) => u => { const v = 1 - u; return [0, 1, 2].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]); };
const lanceo = (u, a = .8, b = .95) => pow(u, a) * pow(1 - u, b) / (pow(a / (a + b), a) * pow(b / (a + b), b));

// ---------- lily ----------
function petal(o) {        // phi, len, width, th, cup, wave, k, r0 -> point of the petal in the flower space
  const S = spine(o.th, o.len, o.r0 ?? .03, o.z0 ?? 0), W = o.w || (u => .1 + .9 * lanceo(u));
  return (u, v) => { const [r, z, a] = S(u), x = v * W(u) * o.width * (u >= 1 ? 0 : 1), lift = (o.cup ?? .3) * v * v * W(u) * o.width + (o.wave ?? .03) * v * v * sin(u * (o.k ?? 14) + (v > 0 ? 0 : 1.7) + o.phi * 3) * step(.1, .4, u) - (o.groove ?? .02) * exp(-v * v * 30) * W(u), R = r - cos(a) * lift, Z = z + sin(a) * lift; return [R * cos(o.phi) - x * sin(o.phi), R * sin(o.phi) + x * cos(o.phi), Z]; };
}
const spots = Array.from({ length: 15 }, () => [rr(.16, .44), rr(-.5, .5)]);
const lilyTone = (o = {}) => (u, v) => {
  v = v * 2 - 1; let t = mix(.4, 1.12, step(.02, .3, u)); t = mix(t, o.edge ?? 2.25, step(.7, .97, abs(v))); t = mix(t, 1.9, step(.72, 1, u) * .7);
  t += .32 * pow(abs(sin(v * 9)), 6) * step(.1, .3, u) * (1 - step(.6, .9, u)) * (o.vein ?? 1); t = mix(t, o.mid ?? .5, exp(-v * v * 90) * (1 - step(.7, 1, u)));
  if (o.spots !== 0) for (const [a, b] of spots) { const d = hypot((u - a) * 2.6, (v - b * (1 - a * .3)) * .9); if (d < .05) t = .1; }
  return t; };
function lily(m, at, o = {}) {
  const Q = m.q, len = (o.len ?? 1) * mix(.8, 1, Q), d0 = m.d;
  for (let i = 0; i < 6; i++) {
    const inner = i % 2, phi = i * TAU / 6 + .1 + rr(-.05, .05), bend = rr(-.12, .12), curl = o.curl ?? .7, long = rr(.97, 1.03); m.d = d0 + (inner ? .1 : 0) + i * .012;
    const open = u => mix(.22, 1.12 + bend * .6, step(0, .45, u)) + curl * step(.45, 1, u) * (inner ? 1 : 1.1), shut = u => .44 - .74 * step(.05, .95, u);
    const f = petal({ phi, len: len * (inner ? 1 : .97) * long, width: (inner ? .25 : .19) * len * mix(.72, 1, Q), r0: .035 * len, z0: inner ? .012 : -.012, th: u => mix(shut(u), open(u), Q), cup: mix(1.1, inner ? .22 : .3, Q), wave: (inner ? .03 : .014) * len * Q, k: 13, groove: .04 * len * Q });
    m.sheet(60, 30, (u, v) => at(f(u, v * 2 - 1)), lilyTone(o));
  }
  m.d = d0 + .12; const L = len * mix(.72, 1, Q);
  for (let i = 0; i < 6; i++) { const phi = i * TAU / 6 + .6, S = spine(u => (.12 + .75 * u + .15 * sin(i * 2.3)) * mix(.12, 1, Q), .62 * L, .03 * L), f = u => { const [r, z] = S(u); return [r * cos(phi), r * sin(phi), z]; }, e = f(1); m.tube(u => at(f(u)), .02 * L, 2.5, 16, 6);
    const a = phi + PI / 2 + .3 * sin(i * 5), t = [cos(a) * .9, sin(a) * .9, .25]; m.as(2, () => m.tube(u => at(add(e, t, (u - .5) * .2 * L * mix(.4, 1, Q))), u => .042 * L * sqrt(max(0, 1 - pow(u * 2 - 1, 2))) + .001, 3, 10, 8)); }
  const S = spine(u => (.1 + .35 * u) * Q, .74 * L, 0), p = u => { const [r, z] = S(u); return [r * cos(4), r * sin(4), z]; }, e = p(1); m.tube(u => at(p(u)), .024 * L, 2.4, 16, 6); m.ball(at(e), .055 * L, 2.9, 8); m.d = d0;
}
function bud(m, from, dir, len) { const at = frame(from, dir); for (let i = 0; i < 3; i++) { const phi = i * TAU / 3 + .4; m.sheet(30, 14, (u, v) => { const a = phi + (v - .5) * TAU / 3 * 1.06, r = len * (.03 + .15 * pow(sin(pow(u, .8) * PI), .8) * (1 - .35 * u)) * (1 + .12 * cos((v - .5) * PI)); return at([r * cos(a), r * sin(a), u * len]); }, (u, v) => mix(.8, 1.8, pow(abs(v * 2 - 1), 3))); } }
function leaf(m, a, dir, len, width, bend, tone = .62, nor = [0, 0, 1], jag = 0) { const was_ = m.h; m.h = 1;
  const d = norm(dir), s = norm(cross(nor, d)), n = cross(d, s);
  m.sheet(50, 16, (u, v) => { v = v * 2 - 1; const w = width * lanceo(u, .55, .75) * (u >= 1 ? 0 : 1) * (1 + jag * abs(((u * 11) % 1) - .5)); let p = add(a, d, len * u); p = add(p, bend, u * u * len); p = add(p, s, v * w); return add(p, n, .5 * v * v * w + .012 * sin(u * 9 + v * 2)); },
    (u, v) => { v = v * 2 - 1; const side = pow(abs(sin((u * 9 - abs(v) * 1.3) * PI)), 8); return mix(mix(tone, tone * 1.6, side * .5), tone * 2.1, max(exp(-v * v * 160), step(.86, 1, abs(v)) * .7)); });
 m.h = was_; }
const stroke = (m, f, r, tone, n = 40) => m.tube(f, u => r * pow(sin(PI * mix(.04, .97, u)), .7) + .0008, tone, n, 6, 1);
const sepals = (m, at, r, len) => { const was_ = m.h; m.h = 1; for (let i = 0; i < 5; i++) { const f = petal({ phi: i * TAU / 5, len, width: len * .2, r0: .02, z0: -r, th: u => 1.5 - .5 * step(0, .4, u) + 1.5 * step(.4, 1, u), cup: .2, wave: 0 }); m.sheet(24, 8, (u, v) => at(f(u, v * 2 - 1)), (u, v) => .55 + .5 * pow(abs(v * 2 - 1), 3)); }  m.h = was_; };
const stalk = (m, f, r, n = 40, sides = 8) => m.as(1, () => m.tube(f, r, .69, n, sides));

// ---------- rose ----------
// Petals sit on a golden spiral: the inner ones stand and wrap the middle, the outer ones open and roll their edge back
function rose(m, at, o = {}) {
  const Q = m.q, s = (o.size ?? 1) * mix(.86, 1, Q), N = o.n ?? 26, full = o.open ?? 1, open = mix(.12, full, Q), d0 = m.d;
  m.sheet(8, 70, (u, v) => { const a = v * TAU * 2.1, r = .02 + .05 * v, z = .5 + .1 * u * (1 - .2 * v); return at([r * cos(a) * s, r * sin(a) * s, mix(.2, z, u) * s]); }, u => mix(.5, 1.9, step(.6, 1, u)));
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), phi = i * 2.39996 + rr(-.12, .12), h = mix(.42, .72, pow(k, .8)), R0 = mix(.075, .16, k), lean = mix(-.08, 1.12, pow(k, 1.25)) * open, roll = mix(.15, 1.5, pow(k, .9)) * (open * .7 + .3 * mix(.2, 1, Q)), wide = mix(1.25, .78, pow(k, .5)), wob = rr(0, 6), top = mix(.6, .56, k);
    m.d = d0 + (1 - k) * .3;
    const S = spine(u => mix(1.25, lean * .55, step(0, .3, u)) + lean * .45 * step(.3, .75, u) + roll * step(.74, 1, u), h, R0 * .25, mix(.14, -.05, k) + (top - .5) * .3);
    const f = (u, v) => { const q = u * (1 - .2 * pow(abs(v), 2.6) - .02 * exp(-v * v * 40) * k * step(.5, .8, open)), [r, z, a] = S(q), sp = wide * pow(sin(PI * min(.5, .1 + q * .62)), .7), an = phi + v * sp, back = .1 * k * pow(abs(v), 4) * step(.4, 1, u) * mix(.2, 1, Q), rad = r + .022 * v + back * cos(a) + .012 * k * open * sin(v * 5 + wob) * step(.5, 1, u); return [rad * cos(an) * s, rad * sin(an) * s, (z - back * sin(a) + .02 * k * open * sin(v * 6 + wob) * step(.5, 1, u)) * s]; };
    m.sheet(30, 22, (u, v) => at(f(u, v * 2 - 1)), (u, v) => { v = abs(v * 2 - 1); let t = mix(.3, 1.12, step(.15, .75, u)); t = mix(t, 2.3, max(step(.87, .98, u), step(.92, 1, v) * step(.45, .8, u))); return t + .12 * pow(abs(sin(v * 11 + i)), 6) * step(.5, .8, u); });
  }
  m.d = d0;
}
function roseLeaf(m, a, dir, len, bend, tone = .62) { leaf(m, a, dir, len, len * .3, bend, tone, [0, .25, 1], .35); }
const thorn = (m, p, d, l) => m.as(1, () => m.tube(u => add(add(p, d, l * u), [0, -.25 * l * u * u, 0]), u => l * .3 * (1 - u) + .001, .9, 6, 6));

// ---------- fir: boughs are bent sheets on a golden spiral, like the petals of the rose ----------
// A bough is described on a flat sheet: x goes from the trunk to the tip, z to the side; put moves the sheet into space
function boughs(m, o) {
  const { n, y0 = -.74, y1 = 1.02, R = .92, droop = .4, lift = .3 } = o, B = [], Q = m.q;
  for (let i = 0; i < n; i++) {
    const k = pow((i + .5) / n, 1.18), a = i * 2.39996 + rr(-.1, .1), L = (R * pow(1 - k, .92) + .06) * rr(.93, 1.05), l = L * mix(.3, 1, Q), y = mix(y0, y1, k), d = droop * (1 - .75 * k), up = lift * (1 - .3 * k), c = cos(a), s = sin(a), fold = 1.05 * (1 - Q);
    const cf = cos(fold), sf = sin(fold), side = x => { const u = x / l; return x * (1 - .06 * u * u); }, rise = x => { const u = x / l; return l * (.34 * k * u - d * sin(min(1.35, u) * PI * .62) + (u > 0 ? up * pow(u, 3.2) : 0)); };
    const at = x => { const r = side(x), h = rise(x); return [r * cf - h * sf, y + r * sf + h * cf]; };
    const e = at(l); B.push({ i, k, l, L, tip: [e[0] * c, e[1], e[0] * s], put: (x, z, h = 0) => { const r0 = side(x), h0 = rise(x), r1 = side(x + .01) - r0, h1 = rise(x + .01) - h0, m = sqrt(r1 * r1 + h1 * h1), t0 = (r1 * cf - h1 * sf) / m, t1 = (r1 * sf + h1 * cf) / m, H = h - 1.1 * z * z / (l * .5), r = r0 * cf - h0 * sf - t1 * H; return [r * c - z * s, y + r0 * sf + h0 * cf + t0 * H, r * s + z * c]; } });
  }
  return B;
}
// A twig with needles: a narrow leaf with a comb on both edges; full is its length when the bough is open
function twig(m, b, x, z, turn, len, wide, tone, h, step_ = .021) {
  const c = cos(turn), s = sin(turn), N = max(4, Math.round(len * b.L / b.l / step_)), W = Array.from({ length: N * 2 + 1 }, (_, i) => i === N * 2 ? 0 : wide * pow(sin(PI * mix(.16, .985, i / N / 2)), .6) * (1 - i % 2 * .42));
  m.sheet(N * 2, 2, (u, v) => { v = v * 2 - 1; const w = W[Math.round(u * N * 2)], X = u * len + abs(v) * w * .55, Z = v * w; return b.put(x + X * c - Z * s, z + X * s + Z * c, h + .35 * w * (1 - v * v)); }, (u, v) => tone * mix(.62, 1.25, u) * mix(.8, 1.45, abs(v * 2 - 1)));
}
function firBough(m, b, tone, wide = .4, comb) {
  const l = b.l, P = max(3, Math.round(b.L * 8)), was = m.d; m.d = was || .35 * (b.k ?? .3); twig(m, b, 0, 0, 0, l, .034 + .02 * l, tone * 1.12, .012, comb);
  for (let i = 0; i < P; i++) { const u = (i + .6) / (P + .4), L = l * wide * pow(sin(PI * mix(.22, .95, u)), .8) * 1.15; for (const s of [-1, 1]) twig(m, b, u * l * .93, 0, s * mix(1.0, .62, u), L * rr(.92, 1.08), .026 + .014 * l, tone * rr(.9, 1.1), 0, comb); }
  m.d = was;
}
const trunk = (m, y0, y1, r) => m.as(1, () => m.tube(u => [0, mix(y0, y1, u), 0], u => r * (1.12 - u) + .03 * exp(-u * 30), .7, 14, 14));
const crown = (m, y, r = .19) => m.pop([0, y, .03], .9, () => m.group(6, () => { m.star([0, y, .03], r, 2.8); m.as(2, () => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39, q = r * 1.25; if (sin(a) > -.5) m.tube(u => [q * (1 + u * .45) * cos(a), y + q * (1 + u * .45) * sin(a), 0], u => .011 * (1 - u) + .002, 2.4, 4, 4); } }); }));
const hang = (m, b, r, tone) => { const p = b.tip; m.pop(p, .35 * b.k + .25, () => { m.as(3, () => m.ball([p[0], p[1] - r * 1.35, p[2]], r, tone, 10)); m.as(2, () => m.tube(u => [p[0], p[1] - r * .55 + r * .5 * u, p[2]], r * .25, 2, 2, 6)); }); };
const lights = (m, n, turns, y0, y1, R, r) => m.as(2, () => { const g = mix(.25, 1, m.q), f = u => { const y = mix(y0, y1, u), q = (R * pow(1 - u, .92) + .04) * g, a = pow(u, .8) * turns * TAU; return [q * cos(a), y - .035 * abs(sin(u * n * PI / 3)), q * sin(a)]; }; m.d = .3; m.tube(f, .0065, 1.5, 400, 4); m.group(4, () => { for (let i = 0; i < n; i++) m.ball(f(pow((i + .5) / n, 1.15)), r, 3, 6); }); m.d = 0; });
const mound = (m, y, R) => m.as(4, () => m.sheet(16, 90, (u, v) => { const a = v * TAU, r = u * R; return [r * cos(a), y + .1 * sqrt(max(0, 1 - u * u)) + .012 * sin(a * 5) * u, r * sin(a) * .75]; }, u => mix(2, 1.3, u)));
function gift(m, c, w, h, d, tone, turn) { m.pop([c[0], c[1] - h, c[2]], .85, () => { m.h = 3; const X = [cos(turn), 0, sin(turn)], Z = [-sin(turn), 0, cos(turn)], P = (x, y, z) => add(add(add(c, X, x), [0, 1, 0], y), Z, z); const face = (o, a, b, na, nb) => m.sheet(na, nb, (u, v) => P(...add(add(o, a, u), b, v)), (u, v) => abs(v - .5) < .1 ? 2.2 : tone);
  face([-w, -h, d], [0, 2 * h, 0], [2 * w, 0, 0], 2, 40); face([-w, -h, -d], [0, 2 * h, 0], [0, 0, 2 * d], 2, 40); face([w, -h, -d], [0, 2 * h, 0], [0, 0, 2 * d], 2, 40); face([-w, h, -d], [0, 0, 2 * d], [2 * w, 0, 0], 2, 40);
  for (const k of [-1, 1]) m.tube(u => { const a = u * TAU; return P(k * .5 * w * (1 - cos(a)) * .9, h + .02 + .55 * w * abs(sin(a * .5)) * (.4 + .6 * sin(a * .5)) + .1 * w * sin(a), 0); }, w * .13, 2.1, 20, 6);  m.h = 0; }); }
const speck = (m, r, tone = 2.5) => m.as(4, () => m.ball([0, 0, 0], r, tone, 3));
// Snow in the open air and inside a ball; the shader lets it fall
const snowfall = (m, n, X, Y) => { for (let i = 0; i < n; i++) m.flying(2, [rr(-X, X), rr(-Y, Y), rr(-.6, .7)], [rnd(), rnd(), rnd()], () => speck(m, rr(.011, .021))); };
const snowIn = (m, R, n) => { for (let i = 0; i < n; i++) { const a = rr(0, TAU), r = R * .9 * sqrt(rnd()); m.flying(2, [r * cos(a), 0, r * sin(a)], [rnd(), rnd(), rnd()], () => speck(m, R * rr(.013, .023))); } };

// ---------- christmas balls ----------
const onBall = (c, R) => (lon, lat, h = 0) => [c[0] + (R + h) * cos(lat) * sin(lon), c[1] + (R + h) * sin(lat), c[2] + (R + h) * cos(lat) * cos(lon)];
function orb(m, c, R, hue, tone = 1.1) {
  m.as(hue, () => m.sheet(50, 100, (u, v) => onBall(c, R)(v * TAU, (.5 - u) * PI), tone));
  m.still(() => m.as(4, () => { const S = onBall(c, R); m.sheet(16, 10, (u, v) => { const a = mix(-.95, -.6, u) - .1 * sin(u * PI), b = mix(.12, .8, u), w = .085 * pow(sin(PI * mix(.04, .96, u)), .6); return S(a + (v - .5) * 2 * w, b, .012); }, 2.7); stroke(m, u => S(mix(.75, 1.25, u), mix(-.75, -.2, u), .012), R * .018, 1.7, 30); }));
}
function cap(m, c, R, up = .5) { m.as(2, () => { const y = c[1] + R * .97, r = R * .2; m.sheet(6, 60, (u, v) => { const a = v * TAU, q = [[0, .2], [.9, .2], [1, .15], [1.06, -.06], [1.12, -.1], [1, -.12], [.9, -.12]][Math.round(u * 6)]; const w = 1 + .05 * cos(a * 14); return [c[0] + r * q[0] * w * cos(a), y + R * q[1], c[2] + r * q[0] * w * sin(a)]; }, (u, v) => 1.2 + .8 * pow(abs(sin(v * TAU * 7)), 3)); m.tube(u => { const a = u * TAU; return [c[0] + R * .1 * sin(a), y + R * .3 - R * .1 * cos(a), c[2]]; }, R * .022, 2.2, 30, 8); if (up) m.tube(u => [c[0], y + R * .4 + up * u, c[2]], .007, 1.6, 10, 5); }); }
function bow(m, c, s, hue = 3) { m.pop(c, .45, () => m.as(hue, () => {
  const fold = (u, v) => mix(.75, 1.15, u) + .9 * pow(abs(sin(v * PI * 3 + .4)), 10) * (1 - .55 * u) + 1.0 * step(.9, 1, abs(v * 2 - 1));
  for (const k of [-1, 1]) m.sheet(34, 14, (u, v) => { v = v * 2 - 1; const cut = u > .97 ? -.1 * (1 - abs(v)) : 0, x = k * (.12 + .5 * u + .06 * sin(u * 7)), y = -.08 - 1.05 * u + cut * -1.6, w = .1 + .1 * u; return [c[0] + s * (x + v * w * .85), c[1] + s * (y + k * v * w * .4), c[2] + s * (.04 * sin(u * 8 + v) - .06)]; }, fold);
  for (const k of [-1, 1]) { const f = (z, q) => (u, v) => { v = v * 2 - 1; const h = q * (.07 + .33 * pow(sin(PI * mix(.02, .8, u)), 1.1)) * (1 - .15 * u); return [c[0] + s * k * (.05 + .72 * u * (1 - .1 * v * v)), c[1] + s * (.16 * sin(u * 2.4) + v * h), c[2] + s * (z * sqrt(max(0, 1 - v * v)) * sin(PI * mix(.08, .97, u)))]; }; m.sheet(30, 26, f(.24, 1), fold);
    m.sheet(14, 14, (u, v) => { const a = v * TAU, p = f(.24, 1)(.86, .5); return [p[0] + s * k * (.045 * cos(a) * u), p[1] + s * .2 * sin(a) * u, p[2] + s * (.035 - .02 * u)]; }, u => mix(.12, .5, u)); }
  m.ball([c[0], c[1], c[2] + s * .1], [s * .105, s * .125, s * .1], 1.4, 14); })); }
const branch = (m, o, dir, L) => { const l = L * mix(.12, 1, m.q), nor = [0, 0, 1], sag = .12; const d = norm(dir), z = norm(cross(nor, d)), n = cross(d, z); firBough(m, { l, L, i: 0, put: (x, q, h = 0) => add(add(add(add(o, d, x), z, q), n, h + .1 * sin(x / l * 3) * l * .3), [0, -1, 0], sag * x * x / l) }, 1.05, .46); };
function flake(m, S, lon, lat, r, hue = 4, t = 2.4, thick = .1) { m.pop(S(lon, lat), .55, () => m.as(hue, () => { const P = (a, q) => S(lon + q * cos(a) / max(.3, cos(lat)), lat + q * sin(a), .008), L = (a0, q0, a1, q1, w) => m.tube(u => { const x = mix(q0 * cos(a0), q1 * cos(a1), u), y = mix(q0 * sin(a0), q1 * sin(a1), u); return P(atan2(y, x), hypot(x, y)); }, r * w, t, 8, 5, 1);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; L(a, 0, a, r, thick); for (const q of [.45, .72]) for (const k of [-1, 1]) { const x = q * r * cos(a) + r * .27 * cos(a + k), y = q * r * sin(a) + r * .27 * sin(a + k); L(a, q * r, atan2(y, x), hypot(x, y), thick * .8); } } })); }
function glassBall(m, c, R) { m.as(4, () => { m.sheet(70, 120, (u, v) => onBall(c, R)(v * TAU, (.5 - u) * PI), 1.8, .5 + .26); m.still(() => { const S = onBall(c, R * .93); m.tube(u => S(mix(-.95, -.75, u), mix(-.1, .85, u)), u => R * .03 * pow(sin(PI * mix(.05, .95, u)), .6), 2.9, 40, 7); m.tube(u => S(mix(-.62, -.45, u), mix(.75, .95, u)), u => R * .022 * pow(sin(PI * mix(.05, .95, u)), .6), 2.9, 20, 7); stroke(m, u => S(mix(.7, 1.15, u), mix(-.85, -.35, u)), R * .018, 1.9, 30); }); }); }
const floorIn = (m, c, R, y) => m.as(4, () => { const q = sqrt(1 - y * y) * .97; m.sheet(16, 90, (u, v) => { const a = v * TAU, r = u * q; return [c[0] + R * r * cos(a), c[1] + R * (y + .1 * (1 - u * u) + .02 * sin(a * 3) * u), c[2] + R * r * sin(a)]; }, 1.9); m.sheet(12, 90, (u, v) => { const a = v * TAU, b = mix(-PI / 2, Math.asin(y), u); return [c[0] + R * .97 * cos(b) * cos(a), c[1] + R * .97 * sin(b), c[2] + R * .97 * cos(b) * sin(a)]; }, 1.35); });
function snowman(m, p, s) { m.pop(p, .6, () => { const at = (x, y, z) => [p[0] + s * x, p[1] + s * y, p[2] + s * z]; m.as(4, () => { m.ball(at(0, .3, 0), s * .34, 1.7, 16); m.ball(at(0, .78, 0), s * .25, 1.7, 16); m.ball(at(0, 1.14, 0), s * .19, 1.8, 16); }); m.as(3, () => { m.tube(u => { const a = u * TAU; return at(.2 * cos(a), .98, .2 * sin(a)); }, s * .06, 1.3, 30, 8); m.tube(u => at(.1 + .06 * u, .96 - .3 * u, .2), s * .055, 1.2, 8, 7); m.tube(u => at(0, 1.28 + .2 * u, 0), u => s * .16 * (1 - .15 * u), 1, 6, 16); m.tube(u => at(0, 1.27 + .02 * u, 0), s * .26, .9, 2, 20); }); m.as(2, () => m.tube(u => at(.01, 1.13, .17 + .2 * u), u => s * .045 * (1 - u) + .001, 1.8, 6, 7));
  for (const [x, y, z] of [[-.07, 1.19, .175], [.07, 1.19, .175], [0, .86, .24], [0, .72, .25]]) m.ball(at(x, y, z), s * .028, .02, 6); m.as(1, () => { for (const k of [-1, 1]) m.tube(u => at(k * (.2 + .34 * u), .82 + .2 * u, .05), s * .02, 1, 6, 5); }); }); }
// A small fir with toys, moved and scaled
function miniFir(m, c, at) { const S = new Mesh(m.q); trunk(S, -1.4, .95, .08); for (const b of boughs(S, { n: 62, y0: -.92, droop: .38, lift: .34 })) { firBough(S, b, 1.15, .42, .034); if (b.i % 4 === 1 && b.k < .85) hang(S, b, mix(.085, .055, b.k), 1.7); } lights(S, 34, 4, -.98, .9, .94, .032); S.pop([0, 1.22, .03], .9, () => S.group(4, () => S.star([0, 1.22, .03], .22, 2.8)));
  const base = m.v.length / 11; for (let i = 0; i < S.v.length; i++) { const k = i % 11; m.v.push(k < 3 ? S.v[i] * c + at[k] : S.v[i]); } for (const i of S.i) m.i.push(i + base); }

// ---------- red spider lily (lycoris) ----------
// One floret: six narrow wavy petals that roll back, six very long stamens and a pistil that arch up like spider legs.
// o0, dir: where it sits and looks when open; the bud stands upright and close to the middle.
function floret(m, hub, dir, size, k) {
  const Q = m.q, up = norm([dir[0] * .5, 1, dir[2] * .5]), D = norm(lerp3(up, dir, Q)), o = add(hub, D, size * mix(.16, .24, Q)), L = size * mix(.62, 1, Q), at = frame(o, D, k * 1.3 + .3), d0 = m.d;
  stalk(m, bez(hub, add(hub, up, size * .08), add(o, D, -size * .08), o), size * .036, 12, 7);
  for (let i = 0; i < 6; i++) {
    const inner = i % 2, phi = i * TAU / 6 + rr(-.1, .1), roll = rr(2.2, 3.0), long = rr(.93, 1.07), wob = rr(0, 6); m.d = d0 + i * .014;
    const open = u => .32 + .5 * step(0, .3, u) + roll * pow(sat((u - .14) / .86), 1.45), shut = u => .3 - .42 * step(.05, .8, u);
    const f = petal({ phi, len: L * 1.42 * long, width: L * mix(.05, inner ? .125 : .108, Q), r0: .02 * L, z0: 0, th: u => mix(shut(u), open(u), Q), cup: mix(.8, .5, Q), wave: 0, groove: .1 * L * .09 * Q, w: u => .12 + .88 * lanceo(u, .55, .6) });
    m.sheet(64, 10, (u, v) => { v = v * 2 - 1; const p = f(u, v), w = Q * .034 * L * v * v * sin(u * 30 + wob + (v > 0 ? 0 : 2)) * step(.12, .4, u); return at([p[0] + w * cos(phi) * .6, p[1] + w * sin(phi) * .6, p[2] + w]); },
      (u, v) => { v = abs(v * 2 - 1); let t = mix(.7, 1.45, step(.02, .4, u)); t = mix(t, 2.25, step(.5, .95, v)); return mix(t, .62, exp(-v * v * 26) * (1 - step(.75, 1, u))); });
  }
  // the stamens leave the flower along its axis, spread and bend up
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 7 + .4 + k, s = i === 6 ? 1.12 : rr(.92, 1.1), fan = rr(.26, .42) * Q, len = size * 1.5 * s * mix(.26, 1, Q), side = p => sub(at(p), at([0, 0, 0])), q = side([cos(a), sin(a), 0]), lift = [0, 1, 0]; m.d = d0 + .05 + i * .012;
    const f = bez(o, add(o, D, len * .36), add(add(o, D, len * .78), q, len * fan * .8), add(add(add(o, D, len * .86), q, len * fan * 1.25), lift, len * .44 * Q));
    m.tube(f, u => size * mix(.0145, .0105, u), u => mix(1.2, 1.9, u), 26, 5);
    const e = f(1), t = norm(add(q, D, .4)); m.as(2, () => m.tube(u => add(e, t, (u - .5) * size * .115 * mix(.4, 1, Q)), u => size * .026 * sqrt(max(0, 1 - pow(u * 2 - 1, 2))) + .001, 2.1, 8, 6));
  }
  m.d = d0;
}

// ---------- lily of the valley ----------
// A bell hangs from its top point: a round cup with six teeth that roll outwards
function bell(m, top, down, s, roll, nu = 26, nv = 72) {
  const Q = m.q, S0 = s * mix(.6, 1, Q), at = frame(top, down, roll), d0 = m.d;
  const open = u => 1.54 - .80 * step(0, .30, u) - .90 * step(.26, .60, u) + 1.70 * step(.62, 1, u), shut = u => 1.5 - 1.5 * step(0, .4, u) - 1.25 * step(.5, 1, u);
  const S = spine(u => mix(shut(u), open(u), Q), 1.06 * S0, .012 * s, 0, 60);
  m.sheet(nu, nv, (u, v) => { const a = v * TAU, tooth = .5 + .5 * cos(a * 6), e = u * mix(1, mix(.72, 1, pow(tooth, .36)), step(.2, 1, Q)), [r, z] = S(e), q = r * (1 + .055 * Q * cos(a * 6) * step(.15, .6, u)); return at([q * cos(a), q * sin(a), z]); },
    (u, v) => { const c = .5 + .5 * cos(v * TAU * 6), seam = pow(1 - c, 5) * step(.35, .8, u); return mix(mix(1.35, 2.0, step(0, .3, u)), 2.5, step(.74, .95, u) * .9) - 1.05 * seam; });
  m.d = d0 + .1; m.as(2, () => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3, f = u => at([cos(a) * .12 * s, sin(a) * .12 * s, mix(.3, .62, u) * S0]); m.tube(f, .028 * s, 1.4, 5, 5); } }); m.d = d0;
}
// One stem with bells. B: place on the stem, side, how far, size, towards the viewer
function sprig(m, stem, B, o = {}) {
  const Q = m.q, k = o.size ?? 1, d0 = m.d, g = mix(.55, 1, Q);
  m.as(3, () => m.tube(stem, u => mix(o.thick ?? .036, .017 * k, u), .95, o.nu ? 36 : 60, o.nu ? 6 : 8));
  B.forEach(([at, side, far, s, z], i) => {
    const p = stem(at), last = i === B.length - 1, e = add(p, [side * far * g, (.02 - .05 * last) * g * k, z * g]), down = norm([side * mix(.5, .10, Q), -1, mix(.1, .16, Q)]), rise = mix(.34, .21, at) * g * k; m.d = d0 + (o.late ?? .62) * i / (B.length - 1);
    m.as(3, () => { m.tube(bez(p, add(p, [side * far * .35, rise, z * .35]), add(e, [-side * .01, rise * .95, 0]), e), .0135 * mix(.8, 1, k), 1.05, 22, 6); m.tube(u => add(p, [side * .10 * k * u, (.055 * u - .05 * u * u) * k, .05 * k * u]), u => .022 * k * (1 - u) + .002, 1.3, 8, 6); });
    bell(m, e, down, s, i * .37 + (o.turn ?? 0), o.nu, o.nv);
  });
  m.d = d0;
}
function valley(m) {
  sprig(m, bez([.34, -1.66, .05], [.30, -.70, .05], [.34, .95, .05], [-.44, 1.40, .12]), [[.19, -1, .42, .62, .26], [.34, 1, .40, .59, .18], [.46, -1, .50, .57, .28], [.60, 1, .42, .54, .20], [.715, -1, .47, .50, .24], [.85, 1, .40, .45, .16], [1, -1, .12, .41, .16]], { thick: .042 });
}
// A small bunch: five stems lean apart over a bow
function valleybunch(m) {
  // tip, two middle points, bells, delay. The outer stems bend over and hang down
  // tip, two middle points, bells, delay. The outer stems bend over and hang down
  const knot = [0, -.84, 0], S = [
    [[-.14, 1.46, -.1], [.02, 0, -.1], [.22, 1.05, -.12], [[.56, 1, .22, .46, .10], [.76, -1, .26, .42, .16], [1, 1, .16, .36, .16]], 0],
    [[-.78, .92, .0], [-.10, 0, 0], [-.26, .90, 0], [[.62, -1, .06, .46, .26], [1, -1, .06, .38, .14]], .12],
    [[.84, .86, .0], [.10, 0, 0], [.32, .86, 0], [[.62, 1, .22, .44, .22], [1, 1, .05, .38, .14]], .18],
    [[-.84, .10, .2], [-.16, -.3, .1], [-.44, .36, .2], [[.55, -1, .04, .46, .32], [1, -1, .07, .39, .16]], .24],
    [[.72, .02, .2], [.16, -.3, .1], [.44, .30, .2], [[.55, 1, .03, .46, .32], [1, 1, .07, .39, .16]], .3]];
  S.forEach(([tip, a, b, bells, late], i) => { m.d = late; const from = add(knot, [tip[0] * .08, 0, tip[2] * .3]); sprig(m, bez(from, a, b, tip), bells, { size: .7, thick: .030, late: .4, turn: i, nu: 16, nv: 36 }); });
  m.d = 0;
  for (const x of [-.24, -.13, -.03, .08, .18, .27]) m.as(3, () => m.tube(u => add(knot, [x * u * 1.1, -.72 * u, .05 * cos(x * 20)]), .023, .95, 10, 7));
  bow(m, add(knot, [0, 0, .15]), .56, 4);
}

// ---------- crocuses ----------
// One flower: three outer and three inner petals make a goblet, orange stamens inside. o.open: how far it opens, 0..1
function crocus(m, foot, top, dir, size, o = {}) {
  const Q = m.q, up = mix(.30, 1, Q), head = [mix(foot[0], top[0], up), mix(foot[1], top[1], up), mix(foot[2], top[2], up)], D = norm(lerp3([dir[0] * .4, 1, dir[2] * .3], dir, Q)), s = size * mix(.42, 1, Q), at = frame(head, D, o.roll ?? 0, s), d0 = m.d, full = (o.open ?? 1) * Q;
  // the pale tube the flower stands on
  m.as(3, () => m.tube(bez(foot, lerp3(foot, head, .4), add(head, D, -.34 * s), add(head, D, .05 * s)), u => size * mix(.036, .085, pow(u, 6)) * mix(.7, 1, Q), u => mix(1.5, .95, u), 28, 8));
  for (let i = 0; i < 6; i++) {
    const inner = i % 2, phi = i * TAU / 6 + rr(-.05, .05), long = rr(.97, 1.04) * (inner ? .93 : 1), tip = rr(-.06, .1); m.d = d0 + (inner ? .10 : 0) + i * .01;
    const shut = u => .62 - .62 * step(0, .30, u) - .34 * step(.45, 1, u), wide = u => 1.10 - .74 * step(0, .36, u) + (.52 + tip) * step(.46, 1, u);
    const f = petal({ phi, len: long, width: (inner ? .235 : .27) * mix(.62, 1, Q), r0: .03, z0: inner ? .02 : 0, th: u => mix(shut(u), wide(u), full) - (inner ? .05 : 0) * full, cup: mix(1.05, .62, full), wave: .012 * Q, k: 9, groove: .035, w: u => .10 * (1 - u) + lanceo(u, .95, .66) });
    m.sheet(34, 26, (u, v) => at(f(u, v * 2 - 1)), (u, v) => {
      v = v * 2 - 1; const a = abs(v), vein = pow(abs(cos(v * 6.3)), 5) * step(.06, .2, u) * (1 - step(.62, .98, u + a * .25));   // dark lines run from the throat
      let t = mix(.55, 1.45, step(.02, .34, u)); t = mix(t, 1.9, step(.6, .98, u) * .8); t *= 1 - (inner ? .5 : .66) * vein; return mix(t, 2.6, step(.80, .93, a) * step(.06, .25, u) * (inner ? .7 : 1)); });
  }
  m.d = d0 + .16; m.as(2, () => {
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, g = mix(.4, 1, full), f = u => at([cos(a) * (.03 + .15 * u * u * g), sin(a) * (.03 + .15 * u * u * g), .12 + .50 * u * mix(.6, 1, Q)]); m.tube(f, u => s * mix(.022, .062, pow(u, 3)), u => mix(1.3, 2.1, u), 20, 8);
      const b = a + PI / 3, h = u => at([cos(b) * (.05 + .13 * u * g), sin(b) * (.05 + .13 * u * g), .16 + .32 * u * mix(.6, 1, Q)]); m.tube(h, u => s * .034 * pow(sin(PI * mix(.12, .94, u)), .6), 1.9, 14, 7); } });
  m.d = d0;
}
// A narrow leaf with a light line in the middle; it stands up and bends to its side
function grass(m, a, side, len, wide, z, late = 0) { const d0 = m.d; m.d = late; m.as(1, () => {
  const Q = m.q, L = len * mix(.35, 1, Q), f = bez(a, add(a, [side * .05 * L, L * .5, z * .3]), add(a, [side * .22 * L, L * .95, z * .7]), add(a, [side * .62 * L, L * .98, z])), W = wide * mix(.6, 1, Q);
  m.sheet(44, 10, (u, v) => { v = v * 2 - 1; const p = f(u), q = f(min(1, u + .01)), d = norm(sub(q, f(max(0, u - .01)))), s = norm(cross(d, [side * .25, 0, 1])), w = W * pow(1 - u * .999, .45) * (.75 + .25 * step(0, .3, u)); return add(add(p, s, v * w), [0, 0, 1], .5 * w * v * v); }, (u, v) => { v = abs(v * 2 - 1); return mix(mix(.62, 1.15, u), 2.0, exp(-v * v * 26)) + .35 * step(.8, 1, v); }); }); m.d = d0; }
function crocuses(m) {
  const g = -1.30;
  // snow with a soft edge; the flowers have pushed through it
  m.as(4, () => m.sheet(18, 72, (u, v) => { const a = v * TAU, r = u * (.92 + .05 * sin(a * 3 + 1) + .03 * sin(a * 7)); return [r * cos(a), g - .10 + .20 * sqrt(max(0, 1 - u * u)) + .022 * sin(a * 4 + u * 5) * u * (1 - u) * 4, r * sin(a) * .72]; }, u => mix(1.75, 1.2, u * u)));
  for (const [x, z, r] of [[-.52, .30, .13], [.48, .34, .12], [.02, .46, .15], [-.16, .1, .12], [.70, .12, .08], [-.72, .16, .09]]) m.as(4, () => m.ball([x, g + .06, z], [r * 1.35, r * .62, r], 1.75, 10));
  crocus(m, [.02, g, -.10], [-.02, .12, -.10], [.03, .92, .52], 1.24, { roll: .52 });
  m.d = .14; crocus(m, [-.24, g, .20], [-.39, -.42, .30], [-.30, .85, .70], .80, { roll: .15 });
  m.d = .24; crocus(m, [.28, g, .16], [.44, -.26, .22], [.32, .92, .52], .76, { roll: .7, open: .8 });
  m.d = .34; crocus(m, [.10, g, .46], [.10, -.86, .56], [.05, 1, .22], .46, { roll: .5, open: .10 });
  m.d = 0;
  for (const [x, z, side, len, w, zz, l] of [[-.12, .02, -1, 1.02, .042, .10, .05], [.16, .0, 1, 1.10, .042, .08, .1], [-.36, .22, -1, .74, .038, .22, .15], [.42, .2, 1, .74, .038, .2, .2], [-.18, .30, -.6, .62, .036, .3, .25], [.06, .34, .35, .56, .036, .3, .3]]) grass(m, [x, g, z], side, len, w, zz, l);
}

// ---------- sakura ----------
// One flower: five petals with a notch at the tip, thin stamens. o.open: how far it opens, 0..1
function cherry(m, o, dir, size, p = {}) {
  const Q = m.q, full = (p.open ?? 1) * Q, D = norm(dir), s = size * mix(.40, 1, Q), at = frame(o, D, p.roll ?? 0, s), d0 = m.d;
  m.as(3, () => m.tube(u => add(o, D, mix(-.30, .03, u) * s), u => s * mix(.055, .10, step(.1, .8, u)), u => mix(.8, 1.2, u), 12, 9));   // the cup under the petals
  for (let i = 0; i < 5; i++) {
    const phi = i * TAU / 5 + rr(-.05, .05), long = rr(.95, 1.04), curl = rr(-.08, .10), low = (i % 2) * .035; m.d = d0 + i * .012;
    const f = petal({ phi, len: long, width: .365 * mix(.62, 1, full), r0: .05, z0: low, th: u => mix(.62 - .95 * u, 1.02 + .42 * step(0, .5, u) + curl * u - .16 * step(.7, 1, u), full), cup: mix(1.0, .24, full), wave: .022 * Q, k: 8, groove: .03, w: u => .12 + .88 * pow(sin(PI / 2 * sat(u / .72)), 1.5) });
    m.sheet(34, 28, (u, v) => { v = v * 2 - 1; const end = 1 - .30 * pow(abs(v), 2.8) - .24 * exp(-v * v * 22); return at(f(u * end * .999, v)); }, (u, v) => {
      v = v * 2 - 1; const a = abs(v), vein = pow(abs(cos(v * 7.5)), 6) * step(.12, .3, u) * (1 - step(.6, .95, u));
      let t = mix(1.2, 2.0, step(.06, .36, u)); t = mix(t, 2.35, step(.40, 1, u) * .9) - .10 * vein; return mix(t, .62, step(.88, .99, a) * step(.1, .3, u) * .75); }, 0, 1);
  }
  m.d = d0 + .10; m.as(3, () => m.sheet(8, 20, (u, v) => { const w = v * TAU, r = (.02 + .19 * u) * mix(.4, 1, full) * (1 + .16 * cos(5 * w)); return at([r * cos(w), r * sin(w), .045 + .10 * u * u]); }, u => mix(1.25, .75, u), 0, 1));   // the deep pink heart of the flower
  m.d = d0 + .12; m.as(2, () => { for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9 + rr(-.12, .12), r = rr(.20, .36), h = rr(.24, .36), f = u => at([cos(a) * (.02 + r * u * mix(.3, 1, full)), sin(a) * (.02 + r * u * mix(.3, 1, full)), .03 + h * pow(u, .8)]);
    m.tube(f, s * .022, 1.7, 9, 5); m.ball(f(1), s * .055, 2.3, 5); } });
  m.d = d0;
}
// A closed bud on a thin stalk that hangs from the point a
function cherryBud(m, a, b, size) {
  const Q = m.q, s = size * mix(.72, 1, Q), d = norm(add(sub(b, a), [0, .1, .06])), at = frame(b, d, 1, s), body = u => .5 * pow(sin(PI * mix(.10, .985, u)), .72) * (1 - .22 * u);
  m.as(4, () => m.tube(bez(a, lerp3(a, add(b, [0, .08, 0]), .4), add(b, d, -.25), b), .013, 1.0, 14, 6));
  m.as(3, () => m.sheet(20, 26, (u, v) => { const w = v * TAU, r = body(u) * (1 + .09 * cos(3 * w + u * 5)); return at([r * cos(w), r * sin(w), u * 1.35]); }, (u, v) => .85 + .75 * u + .35 * pow(abs(sin(1.5 * (v * TAU) + u * 2.5)), 8)));
  m.as(4, () => m.sheet(10, 20, (u, v) => { const w = v * TAU, r = body(u * .42) * 1.13, k = .30 + .14 * pow(abs(cos(2.5 * w)), 2); return at([r * cos(w), r * sin(w), u * k * 1.35 - .03]); }, 1.05));
}
// Bark: a crooked tube with light rings
const bark = (m, f, r0, r1, n = 60) => m.as(1, () => m.tube(u => { const p = f(u); return [p[0] + .020 * sin(u * 23), p[1] + .012 * sin(u * 31 + 1), p[2]]; }, u => mix(r0, r1, pow(u, .8)) * (1 + .13 * sin(u * 34) + .10 * sin(u * 57 + 2)), u => 1.25 + .5 * pow(abs(sin(u * 41)), 10), n, 10));
function sakura(m) {
  const main = bez([-.92, -1.52, -.30], [-.66, -.55, -.34], [.10, -.25, -.34], [.52, 1.42, -.24]), right = bez(main(.40), [-.02, -.52, -.28], [.40, -.72, -.10], [.96, -.66, .0]), left = bez(main(.66), [-.10, .42, -.30], [-.42, .62, -.16], [-.80, 1.20, -.10]);
  bark(m, main, .105, .045, 80); bark(m, right, .062, .032, 44); bark(m, left, .058, .030, 44);
  const F = [   // place, where it looks, size, turn, how far it opens, delay
    [[-.20, -.02, .30], [-.06, .10, 1], .80, .30, 1, 0], [[.60, .84, .14], [.34, .16, 1], .58, .9, 1, .16], [[-.60, 1.02, .04], [-.34, .26, 1], .47, .1, .94, .32], [[.60, -.88, .20], [.28, -.20, 1], .58, .6, 1, .10]];
  for (const [o, d, s, roll, open, late] of F) { m.d = late; cherry(m, o, d, s, { roll, open }); m.d = 0; const w = add(o, norm(d), -.3 * s); let k = main(0), best = 9; for (const b of [main, right, left]) for (let u = 0; u <= 1; u += .05) { const q = b(u), l = hypot(...sub(q, w)); if (l < best) { best = l; k = q; } } m.as(4, () => m.tube(bez(k, lerp3(k, w, .4), add(w, norm(d), -.08), w), .017, .95, 12, 6)); }
  for (const [a, b, s] of [[right(.98), [1.00, -1.42, .10], .20], [left(.97), [-.98, 1.42, .0], .19], [main(.97), [.30, 1.46, -.05], .20], [main(.22), [-.40, -1.22, .06], .20], [main(.30), [-.90, -.86, .06], .18]]) cherryBud(m, a, b, s);
  // petals carried by the wind
  for (let i = 0; i < 11; i++) { const a = rr(0, TAU), z = rr(.65, 1); m.flying(2, [rr(-1.05, 1.05), 0, rr(.0, .6)], [rnd(), rr(.1, .8), rnd()], () => { const f = frame([0, 0, 0], [sin(a) * .7, cos(a) * .5, .75], a * 2, .24 * z); m.sheet(12, 12, (u, v) => { v = v * 2 - 1; const e = 1 - .30 * pow(abs(v), 3.2) - .24 * exp(-v * v * 22), w = .40 * (.15 + .85 * sin(PI / 2 * sat(u / .66))); return f([v * w, u * e - .5, .35 * v * v * w + .3 * (u - .5) * (u - .5)]); }, (u, v) => mix(1.3, 2.1, u)); }); }
}

// ---------- gypsophila ----------
// One small double flower: a soft white dome with a deeply frilled edge; petals are only drawn by light, so the letters stay bright
function puff(m, o, dir, size, roll = 0, bright = 1, n = 6) {
  const Q = m.q, s = size * mix(.32, 1, Q), at = frame(o, norm(dir), roll, s), k = rr(0, 6);
  m.sheet(12, 48, (u, v) => { const w = v * TAU, lobe = pow(abs(cos(w * n / 2)), .55), edge = 1 + Q * (.26 * lobe - .17 + .05 * sin(w * 2 + k)), r = sin(u * PI * .54) * mix(1, edge, u * u), z = cos(u * PI * .54) * .5 + .08 * Q * lobe * u * u; return at([r * cos(w), r * sin(w), z]); },
    (u, v) => { const w = v * TAU, line = pow(abs(sin(w * n / 2)), 10) * step(.45, .8, u), heart = exp(-u * u * 40); return bright * (mix(2.2, 2.8, step(.1, .5, u)) - .8 * line - .55 * step(.9, 1, u) - .5 * heart); }, 0, 1);
}
// Pleated paper round the stems, open in front like a collar, with a short skirt under the ribbon
function wrap(m, knot) {
  const Q = m.q, N = 8, fold = w => pow(.5 + .5 * cos(w * N + .5), .8);
  m.as(4, () => {
    m.sheet(26, 128, (u, v) => { const w = (v - .5) * TAU, front = pow(sat(cos(w)), 1.4), side = abs(sin(w)), top = .90 - .24 * front + .06 * side + .05 * cos(w * N + .5), r = mix(.15, .76 + .04 * side, pow(u, .9)) * (1 + .07 * fold(w) * u) * mix(.86, 1, Q); return [knot[0] + r * sin(w), knot[1] + top * u, knot[2] + r * cos(w) * .78]; },
      (u, v) => { const w = (v - .5) * TAU; return mix(1.45, 2.30, fold(w)) + .45 * step(.90, 1, u) - .4 * step(.20, 0, u) - (cos(w) < 0 ? .7 : 0); }, 0, 1);
    m.sheet(14, 112, (u, v) => { const w = v * TAU, r = mix(.15, .42, pow(u, .8)) * (1 + .14 * fold(w) * u); return [knot[0] + r * sin(w), knot[1] - (.42 + .06 * cos(w * N + .5)) * u, knot[2] + r * cos(w) * .7]; }, (u, v) => mix(1.35, 2.15, fold(v * TAU)) + .45 * step(.88, 1, u), 0, 1);
  });
}
// A satin bow: two full loops with a dark hollow, two tails with a cut end
function satin(m, c, s) { m.pop(c, .40, () => m.as(3, () => {
  const shine = (u, v) => 1.70 + .75 * pow(abs(sin(v * PI * 2 + .9)), 5) * (1 - .4 * u) + .55 * step(.86, 1, abs(v * 2 - 1));
  for (const k of [-1, 1]) {
    m.sheet(30, 14, (u, v) => { v = v * 2 - 1; const w = .10 + .11 * u, cut = u > .96 ? .16 * (1 - abs(v)) : 0; return [c[0] + s * (k * (.10 + .56 * u + .05 * sin(u * 7)) + v * w), c[1] + s * (-.08 - 1.02 * u + cut + k * v * w * .35), c[2] + s * (.03 * sin(u * 8 + v) - .02)]; }, shine);
    const f = (u, v) => { v = v * 2 - 1; const h = .08 + .36 * pow(sin(PI * mix(.02, .80, u)), 1.1); return [c[0] + s * k * (.05 + .86 * u * (1 - .10 * v * v)), c[1] + s * (.20 * sin(u * 2.4) + v * h), c[2] + s * (.06 + .26 * sqrt(max(0, 1 - v * v)) * sin(PI * mix(.08, .97, u)))]; };
    m.sheet(30, 26, f, shine); const p = f(.80, .5); m.sheet(12, 14, (u, v) => { const a = v * TAU; return [p[0] + s * k * .05 * cos(a) * u, p[1] + s * .19 * sin(a) * u, p[2] + s * (.05 - .02 * u)]; }, .35);
  }
  m.ball([c[0], c[1], c[2] + s * .14], [s * .13, s * .16, s * .12], 1.9, 14); })); }
function gypsophila(m) {
  const knot = [.0, -1.02, 0], F = [], C = [0, .56], RX = .98, RY = .84;
  const inside = (x, y) => y > -.20 + .26 * x * x;           // not under the paper
  for (let i = 0; i < 40; i++) { let best = null, far = -1; for (let k = 0; k < 110; k++) { const a = rnd() * TAU, r = sqrt(rnd()), x = C[0] + RX * r * cos(a), y = C[1] + RY * r * sin(a); if (!inside(x, y)) continue; let d = 9; for (const f of F) d = min(d, hypot(f[0] - x, f[1] - y) - (f[3] ? 0 : .05)); if (d > far) { far = d; best = [x, y, r, i > 27]; } } F.push(best); }
  const main = [-.62, -.40, -.2, 0, .2, .40, .62].map(a => bez(knot, add(knot, [a * .25, .5, 0]), [a * .85, .05, .02], [a * 1.25, .95 - .5 * a * a, .02])), green = (f, r, n = 18) => m.as(1, () => m.tube(f, r, u => mix(1.7, 1.4, u), n, 5));
  for (const b of main) green(b, u => mix(.020, .010, u), 26);
  for (const [x, y, r, small] of F) {
    const z = .50 * sqrt(max(0, 1 - r * r)) + rr(-.05, .05) - (small ? .26 : 0), o = [x, y, z], d = [x * .7, (y - C[1]) * .7 + .12, 1], size = small ? rr(.074, .092) : mix(.144, .124, r) * rr(.90, 1.10);
    let from = main[3](.3), near = 9; for (const b of main) for (let u = .3; u < .8; u += .05) { const q = b(u), l = hypot(q[0] - x, q[1] - y + .30); if (l < near) { near = l; from = q; } }
    m.d = .05 + .42 * r * rr(.7, 1) + (small ? .06 : 0); puff(m, o, d, size, rnd() * 6, small ? .80 : 1, small ? 5 : 5 + floor(rnd() * 3)); m.d = 0;
    green(bez(from, lerp3(from, o, .35), add(o, [-x * .10, -.16, -.10]), add(o, norm(d), -.02)), .011, 14);
  }
  for (let i = 0; i < 15; i++) { const a = .02 + (PI - .04) * (i + rr(.2, .8)) / 15, k = rr(1.06, 1.15), p = [C[0] + RX * k * cos(a), C[1] + RY * k * sin(a), rr(-.1, .2)], q = [C[0] + RX * .72 * cos(a), C[1] + RY * .72 * sin(a), .0]; green(bez(q, lerp3(q, p, .4), add(p, [0, -.08, 0]), p), .011, 10); m.as(2, () => m.ball(p, [.044, .054, .044], 2.2, 8)); }
  wrap(m, knot); satin(m, add(knot, [0, .02, .24]), .60);
  // a few tiny petals in the air
  for (let i = 0; i < 9; i++) { const a = rr(0, TAU); m.flying(2, [rr(-1.05, 1.05), 0, rr(.1, .6)], [rnd(), rr(.1, .6), rnd()], () => { const f = frame([0, 0, 0], [sin(a) * .6, cos(a) * .4, .8], a * 2, .085); m.sheet(6, 8, (u, v) => { v = v * 2 - 1; return f([v * .42 * sin(PI * mix(.12, .85, u)), u - .5, .25 * v * v]); }, 2.2, 0, 1); }); }
}

// ---------- the shapes ----------
const build = f => () => { const out = [0, .5, 1].map(q => { seed = 7; const m = new Mesh(q); f(m); return m; }); if (out.some(m => m.v.length !== out[2].v.length)) throw new Error("the three states differ"); return { shut: out[0].v, half: out[1].v, open: out[2].v, i: out[2].i }; };
return {
  // one big bloom looking at you
  lily: { family: "lily", scale: 1.02, letter: [2.2, 3.35], sway: .34, turn: .75, build: build(m => lily(m, frame([0, 0, -.1], [.1, .16, 1], 0, 1.18), { curl: .55 })) },
  // a lily on a stem with leaves and two buds
  lilystem: { family: "lily", tall: 1.55, letter: [2.1, 3.2], sway: .5, turn: .7, build: build(m => {
    const c = [-.1, .62, .1], d = norm([-.3, .3, 1]), stem = bez([.12, -1.62, -.1], [.02, -.9, -.15], [.14, -.1, -.35], add(c, d, -.3)); stalk(m, stem, .032);
    lily(m, frame(add(c, d, -.26), d, .3, .86), { curl: .8 }); const b = bez(stem(.62), [.3, .0, -.1], [.6, .12, .05], [.66, .42, .1]); stalk(m, b, .02, 24, 7); bud(m, b(1), [.25, 1, .15], .5 * mix(.7, 1, m.q));
    const e = bez(stem(.5), [-.2, -.25, 0], [-.5, -.3, .1], [-.62, -.12, .12]); stalk(m, e, .016, 24, 7); bud(m, e(1), [-.45, 1, .2], .36 * mix(.7, 1, m.q));
    const g = mix(.55, 1, m.q); leaf(m, stem(.12), [.75, .8, .3], .95 * g, .1 * g, [.3, -.35, 0]); leaf(m, stem(.2), [-.8, .7, .35], .98 * g, .1 * g, [-.25, -.45, 0]); leaf(m, stem(.32), [.9, .5, .2], .72 * g, .08 * g, [.1, -.5, .1]); leaf(m, stem(.4), [-.95, .45, .2], .55 * g, .07 * g, [0, -.5, .1]); }) },
  // three lilies tied with a bow; they open one after another
  lilybunch: { family: "lily", tall: 1.55, letter: [1.9, 2.9], sway: .45, turn: .7, build: build(m => {
    const F = [[[-.42, .28, .25], [-.45, .1, 1], .72, .2], [[.45, .42, .1], [.55, .35, 1], .7, .5], [[.0, .98, -.15], [-.1, .75, 1], .66, .9]], knot = [.02, -1.0, 0], g = mix(.6, 1, m.q);
    F.forEach(([c, d, s, r], i) => { const o = add(c, norm(d), -.2); m.d = i * .22; lily(m, frame(o, d, r, s), { curl: .6, spots: 0 }); m.d = 0; stalk(m, bez(add(knot, [c[0] * .1, 0, 0]), [c[0] * .3, -.5, -.1], add(o, norm(d), -.5), o), .024, 30, 7); });
    for (const x of [-.22, -.1, .02, .13, .24]) stalk(m, u => add(knot, [x * u, -.6 * u, .04 * cos(x * 20)]), .024, 8, 7);
    for (const [x, y, l] of [[-1, .35, .85], [1, .3, .9], [-.6, .9, .95], [.75, .85, 1.0], [-1, -.05, .6], [1, -.1, .6]]) leaf(m, add(knot, [x * .05, .12, -.1]), [x, y + .25, .2], l * g, .1 * g, [x * .1, -.25, 0]);
    bud(m, [-.72, .9, -.1], [-.5, 1, .1], .42); stalk(m, bez(knot, [-.2, -.3, -.3], [-.55, .4, -.2], [-.72, .9, -.1]), .017, 24, 6); bow(m, add(knot, [0, 0, .16]), .5); }) },
  // a red spider lily: eight flowers on one stem open slowly, one after another
  higan: { family: "higan", tall: 1.5, letter: [1.75, 2.7], sway: .55, turn: .55, pitch: .06, white: .05, scale: .95, bloom: [1.5, 9.8], build: build(m => {
  const hub = [.02, .12, 0], stem = bez([-.14, -1.62, 0], [.1, -1.0, 0], [-.06, -.4, 0], hub); m.as(1, () => m.tube(stem, u => .036 + .012 * exp(-pow((u - 1) * 14, 2)), .95, 50, 9));
  // two dry bracts under the flowers
  for (const s of [-1, 1]) { const f = petal({ phi: s > 0 ? .3 : PI + .3, len: .3, width: .05, r0: .02, z0: 0, th: u => .7 + 1.5 * u * m.q, cup: .4, wave: 0 }), at = frame(add(hub, [0, -.02, 0]), [0, 1, 0]); m.as(1, () => m.sheet(18, 6, (u, v) => at(f(u, v * 2 - 1)), .8)); }
  const N = 7; for (let i = 0; i < N; i++) { const a = i * TAU / N + .22, e = [.16, .5, .24, .56, .12, .44, .34][i]; m.d = [.3, .1, .42, .2, .5, 0, .36][i]; floret(m, hub, [cos(a) * cos(e), sin(e), sin(a) * cos(e)], .66 * [1, .95, 1, .92, 1, .96, 1][i], i); }
  m.d = .25; floret(m, hub, norm([.12, 1, .35]), .52, 9); m.d = 0; }) },
  // lily of the valley: bells on a bent stem open from below. Hue 3 is its stem, hue 4 the bow
  valley: { family: "valley", tall: 1.58, letter: [3.0, 4.6], sway: .34, turn: .6, pitch: .03, white: .15, body: .5, bloom: [1.3, 7.6], build: build(valley) },
  // five stems of it tied with a bow
  valleybunch: { family: "valley", tall: 1.55, scale: .96, letter: [2.9, 4.45], sway: .36, turn: .6, pitch: .03, white: .15, body: .5, bloom: [1.3, 7.2], build: build(valleybunch) },
  // crocuses push through the snow and open one after another. Hue 3 is the pale tube under a flower, hue 4 the snow
  crocus: { family: "crocus", tall: 1.5, letter: [2.8, 4.3], sway: .30, turn: .55, pitch: .14, white: .8, body: .6, bloom: [1.2, 7.4], build: build(crocuses) },
  // a branch of sakura: the buds open one after another, petals fall. Hue 3 is the buds, hue 4 the stalks
  sakura: { family: "sakura", tall: 1.55, scale: .97, letter: [4.7, 7.2], sway: .28, turn: .55, pitch: .03, white: .80, body: .28, snow: [1, 1.05, 1.6, 0], bloom: [1.2, 7.0], build: build(sakura) },
  // a cloud of gypsophila in paper with a satin bow; the flowers open from the middle to the edge. Hue 2 is the middle of a flower, hue 3 the bow, hue 4 the paper
  gypso: { family: "gypso", tall: 1.55, scale: .94, snow: [1, 1.05, 1.6, 0], letter: [4.6, 7.0], sway: .34, turn: .6, pitch: .04, white: .35, body: .24, bloom: [1.2, 6.6], build: build(gypsophila) },
  // the classic long rose
  rose: { family: "rose", tall: 1.6, letter: [2.1, 3.2], sway: .5, turn: .7, build: build(m => {
    const c = [0, .66, -.1], d = norm([.05, .62, .8]), stem = bez([-.12, -1.65, 0], [.16, -.9, 0], [-.12, -.1, -.1], add(c, d, .02)), g = mix(.55, 1, m.q); stalk(m, stem, .03, 50); const at = frame(c, d, .3, 1.42); rose(m, at, { n: 24, open: .78 }); sepals(m, at, .03, .5);
    const b = (k, x, y, l) => { const p = stem(k), e = add(p, [x * .22, .1, .05]); stalk(m, u => lerp3(p, e, u), .013, 6, 6); roseLeaf(m, e, [x, y, .25], l * g, [0, -.25, .1]); roseLeaf(m, lerp3(p, e, .55), [x * .5, y + .9, .3], l * .7 * g, [x * .2, -.2, 0]); roseLeaf(m, lerp3(p, e, .55), [x * .7, y - 1, .3], l * .65 * g, [x * .2, 0, 0]); }; b(.34, 1, .45, .58); b(.5, -1, .45, .55); b(.18, -1, .3, .42);
    thorn(m, stem(.26), [1, .1, .2], .09); thorn(m, stem(.42), [1, .1, .3], .08); thorn(m, stem(.62), [-1, .1, .3], .08); thorn(m, stem(.1), [1, .1, .3], .09); }) },
  // a bud that begins to open
  rosebud: { family: "rose", tall: 1.6, letter: [2.1, 3.2], sway: .6, turn: .7, build: build(m => {
    const c = [.1, .55, 0], d = norm([.12, 1, .5]), stem = bez([-.2, -1.65, 0], [-.05, -1, .1], [.1, -.4, -.1], add(c, d, .02)), g = mix(.55, 1, m.q); stalk(m, stem, .034, 50); const at = frame(c, d, 0, 1.45); rose(m, at, { n: 17, open: .46 }); sepals(m, at, .02, .42);
    const b = (k, x, l) => { const p = stem(k), e = add(p, [x * .25, .16, .05]); stalk(m, u => lerp3(p, e, u), .014, 6, 6); roseLeaf(m, e, [x, .7, .25], l * g, [0, -.3, .1]); roseLeaf(m, lerp3(p, e, .5), [x * .3, 1, .3], l * .7 * g, [x * .25, -.1, 0]); roseLeaf(m, lerp3(p, e, .5), [x, -.4, .3], l * .7 * g, [0, -.1, 0]); }; b(.42, -1, .62); b(.28, 1, .66);
    for (const [k, x] of [[.2, -1], [.36, 1], [.55, -1], [.65, 1], [.1, 1]]) thorn(m, stem(k), [x, .1, .3], .09); }) },
  // under a glass dome; petals fall one by one
  rosedome: { family: "rose", tall: 1.5, letter: [2.1, 3.2], sway: .45, turn: .7, build: build(m => {
    const c = [.02, .42, 0], d = norm([.08, .7, .75]), stem = bez([0, -1.02, 0], [.1, -.6, 0], [-.12, -.1, 0], add(c, d, .02)); stalk(m, stem, .022); const at = frame(c, d, .2, .92); rose(m, at, { n: 22, open: .85 }); sepals(m, at, .03, .4);
    for (const [k, x, l] of [[.45, 1, .36], [.6, -1, .34], [.25, -1, .28]]) roseLeaf(m, stem(k), [x, .5, .3], l * mix(.6, 1, m.q), [0, -.2, .1]);
    const prof = u => u < .55 ? [.8, mix(-1.02, .55, u / .55)] : [.8 * cos((u - .55) / .45 * PI / 2), .55 + .82 * sin((u - .55) / .45 * PI / 2)];
    m.as(4, () => { m.sheet(50, 80, (u, v) => { const [r, y] = prof(u), a = v * TAU; return [r * cos(a), y, r * sin(a)]; }, 1.7, .5 + .2); m.ball([0, 1.43, 0], .06, 2.2, 10); m.still(() => { stroke(m, u => { const [r, y] = prof(mix(.12, .85, u)); return [-r * .86, y, r * .5]; }, .013, 2.4, 40); stroke(m, u => { const [r, y] = prof(mix(.5, .8, u)); return [-r * .7, y, r * .7]; }, .009, 2, 30); }); });
    m.as(3, () => { for (const [y, r, h, t] of [[-1.07, .9, .05, 1.1], [-1.19, .98, .07, .75]]) m.sheet(6, 80, (u, v) => { const a = v * TAU, q = [[0, h], [r - .02, h], [r, h - .02], [r, -h + .02], [r - .02, -h], [0, -h]][min(5, Math.round(u * 6))]; return [q[0] * cos(a), y + q[1], q[0] * sin(a)]; }, u => u > .3 && u < .4 ? 2 : t); });
    // place on the wood, the moment it leaves the rose, its turn
    [[-.42, .4, .4, 4.6], [.36, .5, 2.2, 6.3], [-.12, .6, 3.4, 7.6], [.52, .12, 1, 5.5], [-.55, -.1, 5, 8.4]].forEach(([x, z, a, t]) => m.flying(3, [x, -.985, z], [t, a, .4], () => { const f = frame([0, 0, 0], [sin(a) * .4, .95, .5], a, .2); m.sheet(16, 14, (u, v) => { v = v * 2 - 1; const w = .55 * pow(sin(PI * mix(.08, .9, u)), .7); return f([v * w, u - .5, .5 * v * v * w + .35 * (u - .5) * (u - .5)]); }, (u, v) => 1 + .9 * max(step(.8, 1, u), pow(abs(v * 2 - 1), 5))); })); }) },
  // a fir with needles, toys, lights and gifts; it turns around
  fir: { family: "tree", tall: 1.57, letter: [1.9, 2.9], pitch: .1, spin: .42, build: build(m => { trunk(m, -1.42, .95, .085); const B = boughs(m, { n: 104, droop: .36 }); for (const b of B) firBough(m, b, 1.05); for (const b of B) if (rnd() < .3 && b.k < .88) hang(m, b, mix(.06, .036, b.k), b.i % 8 === 1 ? 2.1 : 1.4); lights(m, 60, 5, -.9, .94, .93, .026); crown(m, 1.23);
    for (const [x, z, w, h, t, a] of [[-.42, .45, .15, .12, 1, .3], [.4, .5, .17, .11, 1.3, -.25], [.02, .75, .1, .09, .9, .1], [.3, -.55, .16, .12, 1.1, .5], [-.4, -.5, .14, .13, .9, -.4]]) gift(m, [x, -1.42 + h, z], w, h, w * .85, t, a); }) },
  // the same fir in the snow
  firsnow: { family: "tree", tall: 1.55, letter: [1.9, 2.9], pitch: .2, spin: .35, snow: [1, 1.05, 1.5, 0], build: build(m => { trunk(m, -1.36, .95, .085); const B = boughs(m, { n: 100, droop: .46, lift: .26 });
    for (const b of B) { firBough(m, b, .95); const W = b.l * .17 * mix(.05, 1, m.q); m.d = .35 * b.k + .3; m.as(4, () => m.sheet(18, 8, (u, v) => { v = v * 2 - 1; const x = mix(.22, .9, u) * b.l, w = W * pow(sin(PI * mix(.12, .97, u)), .7) * (1 + .22 * sin(u * 19 + b.i) * abs(v)); return b.put(x, v * w, .022 * m.q + .075 * b.l * m.q * sqrt(max(0, 1 - v * v)) * sin(PI * mix(.1, .95, u))); }, 2.1)); m.d = 0; }
    mound(m, -1.42, .85); crown(m, 1.23); snowfall(m, 90, 1.05, 1.5); }) },
  // a glossy ball with snowflakes; it swings and turns on a branch
  ball: { family: "ball", tall: 1.4, letter: [2, 3.05], sway: .12, turn: .6, swing: [0, .84, .075, .55], build: build(m => { const c = [0, -.36, 0], R = .82, S = onBall(c, R); m.group(1, () => { orb(m, c, R, 3); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; flake(m, S, .12 + a, -.08, .36); flake(m, S, .95 + a, .32, .2); flake(m, S, 1.38 + a, -.5, .22); flake(m, S, .72 + a, -.66, .16); flake(m, S, .3 + a, .64, .16); flake(m, S, 1.55 + a, .05, .13); } cap(m, c, R, .2); });
    for (const [x, y, l] of [[-1, .32, .85], [1, .36, .85], [-.75, .9, .62], [.8, .95, .62], [-.9, -.12, .6], [.95, -.1, .6]]) branch(m, [x * .08, .84, -.22], [x, y, .1], l); bow(m, [0, .82, .1], .62); }) },
  // a snow globe: shake it
  globe: { family: "ball", tall: 1.35, letter: [1.9, 2.9], pitch: .1, sway: .5, turn: .6, snow: [2, .95, .22, -.3], build: build(m => { const c = [0, .22, 0], R = .98; glassBall(m, c, R); floorIn(m, c, R, -.56); miniFir(m, .5, [.16, .27, -.12]); snowman(m, [-.4, -.3, .32], .4); gift(m, [.32, -.24, .5], .085, .07, .08, 1.1, -.3); gift(m, [.52, -.24, .36], .07, .06, .07, 1.3, .3); snowIn(m, .92, 90);
    m.as(1, () => { for (const [y, r1, r2, h, t] of [[-.72, .7, .74, .055, 1], [-.9, .74, .86, .12, .8], [-1.07, .92, .95, .06, 1]]) m.sheet(5, 90, (u, v) => { const a = v * TAU, q = [[0, h], [r1 - .02, h], [r1, h - .015], [r2, -h + .015], [r2 - .02, -h], [0, -h]][Math.round(u * 5)]; return [q[0] * cos(a), y + q[1], q[0] * sin(a)]; }, u => u > .3 && u < .5 ? t + .5 : t); }); m.star([0, -.98, .85], .085, 2.8); }) },
};
})();
