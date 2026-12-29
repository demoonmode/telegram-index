// A sleeping kitten: somebody covers it with a checkered blanket. Real frames (nap.webp) on a soft relief
import { page, code } from "./quiet.mjs";
export default page("спокойной ночи", "сладких снов", { wind: [.25, .5], sway: .16, turn: .6, soft: 2, heavy: true, calm: true, film: "nap.webp", cell: [2.75, 4.15], back: .36 }, `
const float COVER = 2.8, FRAMES = 20., TAIL = 10.;                                      // when the blanket comes, seconds; frames of the blanket, frames after it
float K = -1.; float BREATH;
void pose() { K = smoothstep(COVER, COVER + 1.5, T); BREATH = sin(T * 2.1); }
float hill(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return exp(-dot(q, q)); }
float high(vec2 p) {                                                                  // the head, the paws, then the blanket over the body
  float h = .40 * hill(p, vec2(-.10 + .10 * K, .34 - .04 * K), vec2(.50, .42)) + .10 * hill(p, vec2(-.10 + .10 * K, .16), vec2(.22, .18));
  return h + mix(.24 * hill(p, vec2(-.25, -.60), vec2(.42, .34)), (.34 + .02 * BREATH) * hill(p, vec2(.05, -.60), vec2(.75, .40)), K); }
vec2 map(vec3 p) {
  if (K < 0.) pose();
  vec2 q = abs(p.xy) - vec2(.70); float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .24;                                 // a rounded square
  return vec2(max(edge, abs(p.z + .12 - high(p.xy) * .5) - .5 * high(p.xy) - .03) * .7, 1.); }
vec3 frame(vec2 u, float n) { u = clamp(u, .006, .994); return texture(film, (vec2(mod(n, 6.), floor(n / 6.)) + u) / vec2(6., 5.)).rgb; }
vec3 paint(float m, vec3 p) {
  vec2 q = p.xy; vec2 c = vec2(.02, -.55); q = c + (q - c) * (1. - .014 * BREATH * hill(q, c, vec2(.7, .5)));                      // it breathes
  float n = K < 1. ? clamp((T - COVER) / 1.5, 0., 1.) * (FRAMES - 1.) : FRAMES - 1. + (TAIL * .5 - TAIL * .5 * cos((T - COVER - 1.5) * .75));
  vec2 u = vec2(q.x, -q.y) / 1.88 + .5; vec3 a = mix(frame(u, floor(n)), frame(u, min(floor(n) + 1., FRAMES + TAIL - 1.)), smoothstep(.0, 1., fract(n)));
  float light = .80 + .32 * max(dot(NORMAL, normalize(vec3(-.45, .55, .75))), 0.);
  return a * light * 1.42; }`,
  code(`def tuck_in(kitten, blanket, t):
    if t > 2.7:
        blanket.pull(up_to="nose")
    kitten.breathe(slow=True)
    # shhh... do not wake it up

def scene(t):
    kitten = Kitten(fur="tabby", eyes="closed")
    pillow = Pillow(pattern="check")
    blanket = Blanket(pattern="check")
    tuck_in(kitten, blanket, t)
    return [pillow, kitten, blanket]`, `kitten.is_sleeping()`));
