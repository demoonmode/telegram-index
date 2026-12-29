// A chocolate bar: the wrapper is torn off, the bar breaks in two and shows the cream
import { page, code } from "./quiet.mjs";
export default page("угощайся", "буэно", { wind: [.3, .5], sway: .2, turn: .8 }, `
const float TEAR = 2.5, SNAP = 5.4;
float bar(vec3 p) {                                            // four humps on a flat bottom
  float c = (clamp(floor(p.x / .44), -2., 1.) + .5) * .44; vec3 q = p - vec3(c, .02, 0.); q.x *= 1. + .28 * max(q.y, 0.);
  return smin(box(q, vec3(.115, .165, .135), .10), box(p - vec3(0., -.14, 0.), vec3(.855, .10, .235), .035), .10); }
float apart() { float k = clamp((T - SNAP) / 1.1, 0., 1.); return 1. - (1. - k) * (1. - k) * (1. - k); }
vec3 look(vec3 p) { p.yz *= rot(-.38 * (smoothstep(TEAR, TEAR + 1.6, T) - .55 * apart())); return p; }       // seen a little from above when it is unwrapped
vec3 piece(vec3 p, float side) {                               // one half of the bar, its broken end turned to us
  float k = apart(); p.xy -= vec2(side * .04, side * -.30 - .02 * sin(T * 1.6 + side)) * k; p = look(p);
  p.x -= side * .44; p.xz *= rot(side * .55 * k); p.xy *= rot(-.06 * k); p.x += side * .44; return p; }
float tearAt() { return mix(1.25, -1.15, smoothstep(TEAR, TEAR + 1.7, T)); }
float edge(vec3 p) { return p.x - tearAt() - .12 * abs(fract(p.y * 2.7 + .2) - .5) - .06 * abs(fract(p.y * 6.1) - .5); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
// Letters as lines: k i n d e r b u o = 0..8, a small letter is 1 high
float letter(int c, vec2 p) {
  float ring = abs(length(p - vec2(.5)) - .42), l = seg(p, vec2(.08, .04), vec2(.08, .96)), tall = seg(p, vec2(.08, .04), vec2(.08, 1.55)), rt = seg(p, vec2(.92, .04), vec2(.92, .96));
  if (c == 0) return min(tall, min(seg(p, vec2(.12, .48), vec2(.80, 1.)), seg(p, vec2(.30, .60), vec2(.86, .04))));
  if (c == 1) return min(seg(p, vec2(.3, .04), vec2(.3, .92)), length(p - vec2(.3, 1.42)) - .06);
  if (c == 2) return min(l, min(p.y > .5 ? ring : 9., seg(p, vec2(.92, .04), vec2(.92, .5))));
  if (c == 3) return min(ring, seg(p, vec2(.92, .04), vec2(.92, 1.55)));
  if (c == 4) return min(p.x > .55 && p.y < .46 && p.y > .16 ? 9. : ring, seg(p, vec2(.1, .5), vec2(.9, .5)));
  if (c == 5) return min(l, p.y > .55 && p.x < .82 ? ring : 9.);
  if (c == 6) return min(ring, tall);
  if (c == 7) return min(rt, min(p.y < .5 ? ring : 9., seg(p, vec2(.08, .5), vec2(.08, .96))));
  return ring; }
float kinder(vec2 p) { float d = 9.; int w[6] = int[6](0, 1, 2, 3, 4, 5); float x = 0.; for (int i = 0; i < 6; i++) { d = min(d, letter(w[i], p - vec2(x, 0.))); x += i == 1 ? .82 : 1.32; } return d; }
float bueno(vec2 p) { float d = 9.; int w[5] = int[5](6, 7, 4, 2, 8); for (int i = 0; i < 5; i++) d = min(d, letter(w[i], p - vec2(float(i) * 1.36, 0.))); return d; }
vec2 map(vec3 p) {
  vec2 m = vec2(9., 0.);
  if (T > TEAR - .1) {
    if (T < SNAP) { float d = bar(look(p)); if (T < TEAR + 1.75) d = max(d, (tearAt() - p.x) * .7); m = vec2(d, 1.); }
    else for (float s = -1.; s < 2.; s += 2.) { vec3 q = piece(p, s); float d = bar(q), cut = -s * q.x + .014 * sin(q.y * 34.) * sin(q.z * 29. + s); m = near(m, cut > d && d < -.034 ? vec2(cut, 2.) : vec2(max(d, cut), 1.)); }
    float a = T - SNAP; if (a > 0. && a < 1.6) for (int i = 0; i < 6; i++) { float n = float(i); m = near(m, vec2(length(p - vec3(sin(n * 2.4) * .5 * a, .7 * a * (.6 + .4 * sin(n * 5.)) - 1.3 * a * a, .30 + .1 * cos(n * 3.))) - .026, n < 3.5 ? 2. : 1.)); }
  }
  if (T < TEAR + 1.75) {                          // a pillow: round in the middle, pinched and flat at the ends
    float x = abs(p.x), e = smoothstep(.62, .84, x), h = .37 - .07 * smoothstep(.55, .82, x) + .05 * smoothstep(.84, .90, x), folds = .016 * e * sin(p.y * 38. + 3. * sin(p.x * 9.));
    float puff = .29 * sqrt(max(1. - pow(min(abs(p.y) / h, 1.), 2.6), 0.)) * (1. - e) + .025;
    float d = max(max(abs(p.z) - puff - folds, abs(p.y) - h), x - .95 - .022 * abs(fract(p.y * 12.) - .5)) * .55;
    d = max(d, edge(p) * .7); float a = tearAt();              // and the torn part rolls up
    m = near(m, vec2(d, 3.)); if (a < .9 && a > -.98) m = near(m, vec2((max(length(p.xz - vec2(a + .05, .27)) - .075 - .012 * sin(p.y * 31.), abs(p.y) - .36)) * .7, 4.)); }
  return m; }
vec3 paint(float m, vec3 p) {
  if (m > 3.5) return vec3(1., 1.07, 1.18);
  if (m > 2.5) {
    if (edge(p) > -.045 && T > TEAR) return vec3(.80, .86, .95);
    if (abs(p.x) > .85) return vec3(.90, .08, .08);
    vec2 b = (p.xy - vec2(-.66 + .20 * (p.y + .17), -.17)) / .196, k = (p.xy - vec2(-.31, .185)) / .083;
    if (bueno(b) < .165) return vec3(1.25, .50, .06);
    if (kinder(k) < .20) return vec3(1.35, .10, .07);
    return vec3(1.12, 1.09, 1.05); }
  if (m > 1.5) return hash(floor(p.xy * 60.)) < .16 ? vec3(1.1, .78, .45) : vec3(1.7, 1.42, 1.02);
  vec3 q = look(p); if (T > SNAP) { vec3 a = piece(p, -1.), b = piece(p, 1.); q = max(bar(a), a.x) < max(bar(b), -b.x) ? a : b; }
  float u = q.x + .16 * q.y + .02 * sin(q.x * 9.); u = mod(u, .44); return q.y > -.13 && min(abs(u - .15), abs(u - .27)) < .017 ? vec3(.34, .14, .08) : vec3(.80, .43, .25); }`,
  code(`def unwrap(pack, t):
    pack.tear(ease((t - 2.5) / 1.7))
    return Bar(humps=4, drizzle="dark")

def scene(t):
    bar = unwrap(Pack("bueno"), t)
    if t < 5.4:
        return bar
    yours, mine = bar.snap(at=.5)
    # look, there is cream inside
    return [yours, mine]`, `hungry(you)`));
