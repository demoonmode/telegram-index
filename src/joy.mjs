// A round grey cat that laughs and rolls its head while hearts rise around it
import { page, code } from "./quiet.mjs";
export default page("люблю тебя", "мур", { wind: [.35, .5], sway: .06, turn: .7, soft: 2, heavy: true }, `
float PH() { return fract(T / 2.9 + .72) * 29.; }                                  // one round of the dance is 29 steps of 0.1 s
float bump(float c, float w) { float d = abs(PH() - c); d = min(d, 29. - d); return exp(-d * d / (w * w)); }
float open_() { return smoothstep(0., 1., bump(26.5, 6.2) * 1.5 - .35); }          // the mouth is open while it looks up
mat2 ROLL, NOD, YAW; vec2 MOVE; float LEAN, OPEN = -1.;                              // the pose of this moment, counted once for a ray
void pose() {
  float yaw = .62 * bump(6.3, 1.9) - .62 * bump(13., 1.9), down = .50 * bump(4.8, 1.7) + .52 * bump(11.4, 1.7) + .16 * bump(17., 1.8) - .52 * bump(25.5, 4.8) - .12 * bump(8.2, 1.2) - .12 * bump(14.8, 1.2);
  float roll = -.20 * bump(4., 1.9) + .18 * bump(10.8, 1.9) - .07 * bump(1.5, 1.6);
  MOVE.y = .08 - .09 * bump(5., 1.8) - .09 * bump(11.5, 1.8) + .05 * bump(26., 5.); MOVE.x = .05 * bump(7., 2.) - .05 * bump(13., 2.);
  LEAN = .10 * bump(6.3, 2.) - .10 * bump(13., 2.); ROLL = rot(roll); NOD = rot(-down); YAW = rot(yaw); OPEN = open_(); }
vec3 headAt(vec3 p) { p.xy += vec2(MOVE.x, -MOVE.y); p.xy *= ROLL; p.yz *= NOD; p.xz *= YAW; return p; }
float heart(vec3 p, float s) { p /= s; p.z *= .8; p.y -= .06; vec3 q = vec3(abs(p.x), p.yz); return stick(q, vec3(.0, -.74, 0.), vec3(.47, .22, 0.), .08, .50) * s * .8; }
vec2 hearts(vec3 p) {                                                                 // two wheels of four hearts: up in front of the face, down behind
  float d = 9.;
  for (float s = -1.; s < 2.; s += 2.) {
    float far = length(vec2(p.x - s * .66, length(p.yz + vec2(.03, 0.)) - .82)) - .36; if (far > .12) { d = min(d, far); continue; }    // not near this wheel
    float a0 = -T * 6.28318 / 2.9 + (s > 0. ? .95 : 0.), part = 6.28318 / 4., a = atan(p.y, p.z), k = floor((a + a0) / part + .5), b = k * part - a0;
    vec3 c = vec3(s * (.66 + .08 * sin(b + s * .6)), .80 * sin(b) - .03, .84 * cos(b)), q = p - c;
    q.xz *= rot(.30 * sin(b * 2. + s)); q.xy *= rot(-s * .16 + .16 * sin(k * 2. + T)); float e = heart(q, .02 + .215 * smoothstep(-.55, .10, cos(b))); d = min(d, e); }
  return vec2(d, 2.); }
float head(vec3 h) {                                                                  // a bun, wider below, with two short ears
  vec3 s = vec3(abs(h.x), h.yz); float low = smoothstep(.40, -.35, h.y), x = s.x / (.69 + .15 * low), y = h.y / .61, z = h.z / .55, k = pow(pow(x, 2.15) + pow(abs(y), 2.15) + pow(abs(z), 2.1), 1. / 2.14);
  float d = (k - 1.) * .50;
  vec3 e = s - vec3(.455, .50, -.10); e.xy *= rot(.30); float ear = max(max(e.y * .46 + abs(e.x) * .888 - .145, -e.y - .15), abs(e.z) - .06) - .045;
  return smin(d, ear, .03); }
vec2 map(vec3 p) {
  if (OPEN < 0.) pose();
  float away = length(p.xy * vec2(.86, 1.)) - .98; if (away > .1) return near(vec2(away, 1.), hearts(p));                // not near the cat
  vec2 r = vec2(head(headAt(p)), 1.);
  vec3 b = p; b.x += LEAN; b.x = abs(b.x);          // a small body in the shadow of the head
  r = near(r, vec2(smin(ball(b - vec3(0., -.52, -.16), vec3(.34, .18, .22)), stick(b, vec3(.22, -.58, -.12), vec3(.32, -.74, -.08), .12, .05), .06), 3.));
  return near(r, hearts(p)); }
float arc(vec2 p, vec2 c, float R, float w) { p -= c; float a = atan(p.x, p.y); a = clamp(a, -w, w); return length(p - R * vec2(sin(a), cos(a))); }
float line(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
vec3 paint(float m, vec3 p) {
  vec3 light = normalize(vec3(-.45, .55, .7)); float g = dot(NORMAL, light), v = NORMAL.z;
  if (m > 2.5) return vec3(.17);
  if (m > 1.5) { if (v < (p.z > .35 ? .52 : .20)) return vec3(.0); float back = p.z < -.1 ? .5 : 1.; return vec3(g > .95 ? 1.3 : mix(.46, .78, smoothstep(.2, .85, g)) * back); }
  vec3 h = headAt(p); vec2 f = h.xy, s = vec2(abs(f.x), f.y); float o = OPEN;
  if (v < .24) return vec3(.10);                                                            // the outline
  float fur = mix(.68, .94, smoothstep(-.42, .10, f.y)); fur += .14 * smoothstep(.86, .97, g) * step(.2, f.y); if (f.y < -.36) fur = .50;
  vec2 e = s - vec2(.455, .50); e *= rot(.30); if (e.y * .46 + abs(e.x) * .888 < .085 && e.y > -.04) return vec3(.46);       // inside of the ears
  if (h.z < -.02) return vec3(fur * .85);
  if (line(s, vec2(0., .53), vec2(0., .37)) < .030 || line(s, vec2(.125, .52), vec2(.115, .40)) < .027) return vec3(.10);            // forehead
  if (line(s, vec2(.60, -.13), vec2(.80, -.08)) < .036 || line(s, vec2(.57, -.27), vec2(.76, -.25)) < .036) return vec3(.10);        // cheeks
  if (arc(s, vec2(.355, -.04), .205, 1.10) < .038) return vec3(.0);                        // happy eyes
  vec2 q = f - vec2(0., -.01); float deep = .04 + .27 * o;                                  // the mouth
  if (length((q - vec2(0., .035)) * vec2(1., 1.5)) < .042) return vec3(.0);                 // nose
  if (arc(vec2(abs(q.x), -q.y), vec2(.088, .015), .082, 1.75) < .026) return vec3(.0);
  float my = -.075 - q.y, w = .165 * pow(max(1. - my / deep, 0.), .6);
  if (o > .08 && my > 0. && my < deep && abs(q.x) < w + .012) return my > deep * .55 && abs(q.x) < w - .015 ? vec3(.72) : vec3(.0);
  if (length((q - vec2(0., -.05 - .07 * o)) / vec2(.255, .15 + .15 * o)) < 1.) return vec3(1.15);
  return vec3(fur); }`,
  code(`def dance(cat, t):
    beat = t % 2.9
    cat.look(up=beat < 1, down=beat > 1.3)
    cat.roll(side=sin(beat * 4))
    if cat.sees(you):
        cat.mouth = "open"   # it laughs

def scene(t):
    cat = Cat(fur="grey", eyes="happy")
    dance(cat, t)
    hearts = [Heart(rise(t + i * .36))
              for i in range(8)]
    return [cat, *hearts]`, `cat.is_happy(with_=you)`));
