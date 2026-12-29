// The Dota 2 sign: a block of red stone; the marks are cut into it when the music drops, then it moves with the beat
import { page, code } from "./quiet.mjs";
export default page("го катку", "дота", { wind: [.7, .25], sway: .30, turn: .9 }, `
const float DROP = 2.06, BEAT = .5565;                         // taken from the track
float slash(vec2 p) { return max(dot(p, vec2(0.5594, 0.8289)) - 0.2009, max(dot(p, vec2(-0.4267, 0.9044)) - 0.8394, max(dot(p, vec2(-0.7229, -0.6910)) - 0.1348, max(dot(p, vec2(0.0052, -1.0000)) - 0.6482, dot(p, vec2(0.9274, -0.3740)) - 0.8190)))); }
float upper(vec2 p) { return max(dot(p, vec2(0.5954, 0.8034)) - 0.8032, max(dot(p, vec2(-0.2594, 0.9658)) - 0.4751, max(dot(p, vec2(-0.6102, -0.7922)) - -0.5494, dot(p, vec2(0.9844, -0.1761)) - 0.5096))); }
float lower(vec2 p) { return max(dot(p, vec2(-0.9413, 0.3375)) - 0.4957, max(dot(p, vec2(-0.6540, -0.7565)) - 0.8568, max(dot(p, vec2(0.3525, -0.9358)) - 0.4558, dot(p, vec2(0.6925, 0.7214)) - -0.5713))); }
float beat() { float a = T - DROP; return a < 0. ? 0. : exp(-fract(a / BEAT) * 4.5) * (1. - smoothstep(9.8, 10.6, T)); }
float cut(float n) { return clamp((T - DROP - n * BEAT * .5) / .16, 0., 1.); }
vec3 hold(vec3 p) {
  float a = T - DROP, w = clamp((T - DROP - BEAT * 8.) / (BEAT * 2.), 0., 1.); w = w * w * (3. - 2. * w);      // one full turn in the pause of the track
  p.xz *= rot(w * 2. * PI); if (a > 0.) { p.xy *= rot(.10 * exp(-a * 3.5) * sin(a * 21.)); p.y -= .05 * exp(-a * 4.) * sin(a * 26.); }
  else p.xy *= rot(.012 * smoothstep(1., DROP, T) * sin(T * 40.));
  return p / (1. + .055 * beat()); }
float chips(float u, float k) { float c = floor(u * 6.5), f = fract(u * 6.5); return mix(hash(vec2(c, k)), hash(vec2(c + 1., k)), smoothstep(.25, .75, f)); }
float stone(vec3 p) {                                          // torn sides, worn edges
  vec2 q = abs(p.xy); bool side = q.x > q.y; float u = side ? p.y : p.x, k = side ? 3. + sign(p.x) : 8. + sign(p.y);
  float r = .955 - .085 * chips(u, k) + .012 * sin(u * 31. + k), z = abs(p.z) - .17 - .022 * sin(p.x * 7. + 1. + p.y * 2.) * sin(p.y * 6. - p.x);
  float d = max(q.x, q.y) - r; return max(max(d, z), (d + z) * .7071 + .055) * .8; }
float marks(vec2 p) {
  float s = max(slash(p), dot(p, vec2(.7071, -.7071)) + 1.05 - 2.2 * cut(0.));
  return min(s, min(upper(p) + .4 * (1. - cut(1.)), lower(p) + .4 * (1. - cut(2.)))); }
vec2 map(vec3 p) {
  vec3 b = hold(p); float s = stone(b), a = T - DROP; vec2 m = vec2(s, 1.);
  if (a > 0. && s < .3) { float c = max(marks(b.xy) - .10 * (abs(b.z) - .17), .045 - abs(b.z)) * .9; if (-c > s) m = vec2(-c, 2.); }
  if (a > 0. && a < 1.5) for (int i = 0; i < 9; i++) {          // splinters fly along the cut
    float n = float(i), h = hash(vec2(n, 4.)), v = (n - 4.) / 5.; vec3 c = vec3(v * .75 + (h - .35) * a * .9, -v * .75 + .9 * a * (.5 + h) - 1.5 * a * a, .22 + .35 * a);
    c = p - c; c.xy *= rot(a * 7. * (h - .5) + n); m = near(m, vec2(box(c, vec3(.05, .032, .03) * (1. - a / 1.5), .008) * .8, 3.)); }
  return m; }
vec3 paint(float m, vec3 p) { vec3 b = hold(p); float k = hash(floor(b.xy * 13.));
  if (m > 2.5) return vec3(.95, .34, .22);
  if (m > 1.5) { float hot = abs(b.z) > .06 ? 1. : .35; return mix(vec3(.10, .03, .03), vec3(1.5, .42, .16), hot * (beat() * .75 + .9 * exp(-max(T - DROP, 0.) * 2.))); }
  vec3 c = mix(vec3(1.22, .24, .15), vec3(.84, .13, .09), k * .8) * (.92 + .22 * beat());
  float e = min(abs(slash(b.xy)), min(abs(upper(b.xy)), abs(lower(b.xy)))), on = T < DROP ? smoothstep(.9, DROP, T) : .55 + .45 * beat();
  if (T < DROP) on *= step(hash(floor(b.xy * 9.) + 2.), on * 1.1);                  // cracks light up one by one before the drop
  return abs(b.z) > .1 && e < .024 ? mix(c, vec3(1.7, .80, .42), on) : c; }`,
  code(`DROP, BEAT = 2.06, .5565  # taken from the track

def scene(t):
    stone = Stone(color="radiant?", edges="torn")
    if t < DROP:
        return stone.tremble()
    stone.cut("slash", at=DROP)
    stone.cut("upper", at=DROP + BEAT / 2)
    stone.cut("lower", at=DROP + BEAT)
    # mid or feed
    return stone.pulse(every=BEAT)`, `not party.ready(5)`));
