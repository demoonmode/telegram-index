// A black cat's paw drawn in ink: the soft pad is squeezed, the toes spread and the claws come out
import { page, code } from "./quiet.mjs";
export default page("дай лапку", "лапка", { wind: [.4, .5], sway: .13, turn: .6, soft: 2, heavy: true, calm: true, cell: [2.45, 3.70] }, `
const float FIRST = 2.4, EVERY = 2.2;                              // the first squeeze and the time between them, seconds
float S = -1., J; vec3 BASE[4], END[4], FWD[4]; float R_[4];
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
vec2 lay(vec3 p) { vec2 q = p.xy - vec2(-.30, -2.0); return vec2(atan(q.x, q.y) * 2., length(q)); }                  // hairs run from the arm to the toes
void pose() {
  float u = T < FIRST ? 0. : mod(T - FIRST, EVERY); S = smoothstep(0., .42, u) * (1. - smoothstep(1.10, 1.55, u)); J = S + (u > 1.45 ? -.07 * exp(-(u - 1.45) * 6.) * sin((u - 1.45) * 14.) : 0.);
  vec2 e[4] = vec2[4](vec2(-.360, .390), vec2(-.120, .540), vec2(.165, .500), vec2(.375, .300)), b[4] = vec2[4](vec2(-.215, .02), vec2(-.065, .10), vec2(.105, .07), vec2(.235, -.06)), f[4] = vec2[4](vec2(-.22, 1.), vec2(-.04, 1.), vec2(.14, 1.), vec2(.34, 1.));
  for (int i = 0; i < 4; i++) { R_[i] = i == 3 ? .152 : .165; BASE[i] = vec3(b[i], 0.); vec2 a = normalize(f[i]);
    END[i] = vec3(e[i], .04) + J * vec3(f[i].x * .17, -.050, .11); FWD[i] = normalize(vec3(a.x * (1. + .4 * J), a.y, .10 + .45 * J)); } }
vec3 place(vec3 p) { p = (p + vec3(-.01, -.01, 0.)) * .90; p.y += .025 * J; return p; }
float claw(vec3 p, int i) {                                         // long and thin, bent to the side like a hook
  float k = .22 + .78 * J; vec3 f = FWD[i], a = END[i] + f * .135, b = a + (f + vec3(.02, .06, .0)) * .085 * k, c = b + (f * .70 + vec3(.36, .10, .30)) * .075 * k, d = c + vec3(.62, -.10, .50) * .060 * k;
  return smin(smin(stick(p, a, b, .034, .028), stick(p, b, c, .028, .017), .012), stick(p, c, d, .017, .003), .008); }
float bean(vec3 p, int i) {
  vec3 f = FWD[i], z = normalize(vec3(0., 0., 1.) - f * f.z), x = cross(f, z), q = p - END[i] - z * (R_[i] - .045) + f * .025; vec3 l = vec3(dot(q, x), dot(q, f), dot(q, z));
  l.x *= 1. + 1.1 * l.y; return ball(l, vec3(.086 + .010 * J, .130 - .012 * J, .066)); }
float palm(vec3 p) {
  vec3 q = p - vec3(-.025, -.140, .205); q.xy *= rot(.10); q.xy /= vec2(1. + .10 * J, 1. - .05 * J); float x = abs(q.x);
  float d = smin(ball(q - vec3(0., .070, 0.), vec3(.175, .140, .105)), ball(vec3(x, q.yz) - vec3(.165, -.055, -.010), vec3(.125, .125, .095)), .09); d = smin(d, ball(q - vec3(0., -.075, .020), vec3(.130, .115, .100)), .07);
  vec3 h = (p - vec3(.0, -.13, .520 - .110 * J)) / vec3(1., 1.1, 1.); return -smin(-d, length(h) - .110, .12); }                       // it is pressed in the middle
float pads(vec3 p) {
  if (p.z < .02) return .10; float d = p.y < .26 ? palm(p) : 9.; if (p.y > .02) for (int i = 0; i < 4; i++) if (abs(p.x - END[i].x) < .26) d = min(d, bean(p, i));
  return d > .06 ? min(d, .20) - .01 : d + .014 * (vn(lay(p) * vec2(40., 12.)) - .40); }
vec2 map(vec3 p) {
  if (S < 0.) pose();
  p = place(p);
  float far = min(length(p - vec3(.03, .38, .08)) - .68, stick(p, vec3(-.22, -1.30, -.10), vec3(0., -.12, 0.), .36, .52)); if (far > .12) return vec2(far * 1.05, 1.);      // empty space costs nothing
  float d = ball(p - vec3(-.02, -.10, -.02), vec3(.42, .38, .22)); d = smin(d, stick(p, vec3(-.05, -.30, -.03), vec3(-.22, -1.30, -.10), .300, .285), .16);
  float t = 9., c = 9.; for (int i = 0; i < 4; i++) t = smin(t, stick(p, BASE[i], END[i], .165, R_[i]), .030);
  if (p.y > .30 && t < .32) for (int i = 0; i < 4; i++) if (length(p - END[i] - FWD[i] * .22) < .40) c = min(c, claw(p, i)); else c = min(c, .16); else if (p.y > .05) c = max(t - .10, .06);
  d = smin(d, t, .05);
  if (d > .22) return vec2(min(d - .12, c) / .90, 1.);                   // the pads are never further from the fur
  if (d < .06) { vec2 g = lay(p); float spike = vn(g * vec2(30., 6.)); d += .026 * (vn(g * vec2(52., 9.)) - .5) - .045 * smoothstep(.62, .95, spike) * smoothstep(.12, -.02, p.z); }     // tufts on the outline
  vec2 r = near(vec2(d * .78, 1.), vec2(pads(p) * .8, 2.)); return near(r, vec2(c, 3.)) / vec2(.90, 1.); }
vec3 paint(float m, vec3 w) {
  vec3 p = place(w), N = NORMAL, L = normalize(vec3(-.45, .65, .62)); float l = max(dot(N, L), 0.), v = max(N.z, 0.), side = 1. - v, fade = smoothstep(-1.00, -.60, p.y);
  float deep = clamp(.15 + .85 * smoothstep(-.02, .10, map(w + N * .11).x), 0., 1.); vec2 g = lay(p);
  if (m < 1.5) {                                                    // ink: black, white hairs only where the light catches the edge
    float hair = vn(g * vec2(70., 7.)), thin = vn(g * vec2(130., 12.)), s = hair * .6 + thin * .4, edge = smoothstep(.22, .85, side);
    float ink = smoothstep(.66 - .46 * edge, .84 - .40 * edge, s) * (.26 + .74 * edge) * (.55 + .45 * smoothstep(-.8, .6, N.y - N.x * .5));
    return fade * (vec3(.105, .105, .120) * (.6 + .8 * s) + vec3(.90, .92, .97) * ink * mix(deep, 1., edge)); }
  if (m < 2.5) { float hollow = smoothstep(.21, .06, length((p - vec3(.0, -.13, .25)).xy)) * J;
    return fade * vec3(.98, .97, .96) * (.60 + .46 * l - .30 * hollow) * mix(1., .34, smoothstep(.50, .92, side)) * mix(1., deep, .45); }
  return vec3(1., .99, .95) * (.78 + .36 * l) * mix(1., .55, smoothstep(.6, .95, side)); }`,
  code(`class Paw:
    fur, pads, claws = "black", "white", 4

    def squeeze(self, power):
        self.pad.press(power)
        for toe in self.toes:
            toe.spread(power)
            toe.claw.out(power)

def scene(t):
    paw = Paw()
    paw.squeeze(ease((t - 2.4) % 2.2))   # punyu
    return [paw]`, `cat.allows()`));
