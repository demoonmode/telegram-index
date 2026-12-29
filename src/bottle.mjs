// A bottle of champagne: it trembles, the cork flies out, foam rises and runs down
import { page, code } from "./quiet.mjs";
export default page("за тебя", "до дна", { wind: [.1, .55], sway: .32, turn: .9 }, `
const float POP = 3.3, TILT = .13;
float tube(vec3 p, float r, float h, float e) { vec2 d = vec2(length(p.xz) - r, abs(p.y) - h) + e; return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - e; }
vec3 hold(vec3 p) { float k = smoothstep(1.3, POP, T) * step(T, POP), a = T - POP;       // leans, trembles before the cork flies, then settles
  p.xy -= vec2(-.02, .0); p.xy *= rot(TILT + .035 * k * sin(T * 34.) + (a > 0. ? .08 * exp(-a * 3.) * sin(a * 13.) : 0.) + .02 * sin(T * 1.3));
  p.y += a > 0. ? .07 * exp(-a * 4.) * cos(a * 16.) : 0.; return p; }
float glass(vec3 p) {
  float d = tube(p - vec3(0., -.52, 0.), .36, .42, .05);
  d = smin(d, stick(p, vec3(0., -.13, 0.), vec3(0., .20, 0.), .315, .10), .05); return smin(d, tube(p - vec3(0., .34, 0.), .118, .24, .02), .09); }
float foam(vec3 b, float a) {                                  // a cap on the neck, a jet that breaks into drops, two streams on the glass
  if (b.y < -.20) return -.10 - b.y;                          // no foam so low: saves work for phones
  float on = smoothstep(0., .22, a), jet = on * (1. - smoothstep(3.4, 5.4, a)), lump = .022 * sin(b.x * 21. + T * 9.) * sin(b.y * 19. - T * 17.) * sin(b.z * 18. + 1.);
  float f = ball(b - vec3(0., .60, 0.), vec3(.18, .11, .18) * (.3 + .7 * on)); vec2 g = vec2(-sin(TILT), -cos(TILT));
  if (jet > .02) {
    float up = (.22 + .03 * sin(T * 7.)) * jet; f = smin(f, stick(b, vec3(0., .58, 0.), vec3(0., .58 + up, 0.), .08, .13 * jet), .08);
    for (int i = 0; i < 10; i++) { float n = float(i), q = fract(a * .8 + n / 10.), w = n * 2.4, side = mod(n, 2.) * 2. - 1.; if (a * .8 < 1. - n / 10.) continue;       // drops fly out to both sides and fall
      vec3 c = vec3(side * (.50 + .28 * sin(n * 3.7)) * q, .74 + .62 * q, cos(w) * .25 * q); c.xy += g * 1.35 * q * q; f = smin(f, length(b - c) - (.040 + .034 * sin(q * 3.1)) * jet, .05); }
  }
  float run = clamp(a * .30, 0., 1.); f = smin(f, stick(b, vec3(.12, .56, .08), vec3(.15, .56 - .42 * run, .10), .055, .05 * on), .05);
  return (smin(f, stick(b, vec3(-.11, .56, .09), vec3(-.13, .56 - .26 * run, .10), .055, .045 * on), .05) + lump * on) * .75; }
vec2 map(vec3 p) {
  vec3 b = hold(p); float a = T - POP; vec2 m = vec2(glass(b), 1.);
  m = near(m, vec2(tube(b - vec3(0., .42, 0.), .140, .15, .02), 2.)); m = near(m, vec2(tube(b - vec3(0., .55, 0.), .165, .030, .02), 2.));
  m = near(m, vec2(max(tube(b - vec3(0., -.55, 0.), .373, .25, .01), -b.z - .02), 3.));
  vec3 c = b - vec3(0., .64, 0.); if (a > 0.) { c -= vec3(.25 * a, 3.2 * a, 0.); c.xy *= rot(a * 9.); }
  if (a < .8) m = near(m, vec2(min(tube(c, .092, .085, .02), ball(c - vec3(0., .10, 0.), vec3(.14, .085, .14))), 4.));
  if (a > 0.) m = near(m, vec2(foam(b, a), 5.));
  return m; }
vec3 paint(float m, vec3 p) { vec3 b = hold(p);
  if (m > 4.5) return vec3(1., .96, .88); if (m > 3.5) return vec3(.80, .58, .38);
  if (m > 2.5) { float y = b.y + .55; if (abs(abs(y) - .195) < .02) return vec3(.80, .54, .16); return abs(b.x) + abs(y) * .8 < .115 ? vec3(.74, .20, .22) : vec3(.93, .88, .76); }
  if (m > 1.5) return abs(b.y - .29) < .022 ? vec3(.60, .40, .12) : vec3(.92, .70, .28);
  float level = p.y - .012 * sin(p.x * 14. + T * 5.); return level < .10 - .28 * smoothstep(0., 4.5, T - POP) ? vec3(.22, .60, .34) : vec3(.13, .37, .25); }`,
  code(`POP = 3.3  # do not aim at people

def shake(t):
    return .035 * ease(t / POP) * wave(t * 34)

def scene(t):
    bottle = Bottle("brut", angle=shake(t))
    if t > POP:
        bottle.cork.fly(up=2.6, spin=7)
        bottle.foam.rise(t - POP)
        bottle.pour(for_=you)
    return bottle`, `glass.empty()`));
