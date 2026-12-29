// A black sport motorcycle in studio light: the engine starts, it goes, rears up on the back wheel, lands and rides on
import { page, code } from "./quiet.mjs";
export default page("погнали", "вжух", { wind: [-.9, .15], sway: .34, turn: .8, soft: 0, heavy: 1 }, `
const float GO = 2.2, SIZE = .98; const vec2 BACK = vec2(-.71, -.39), FRONT = vec2(.71, -.39);
float side(vec2 p) { return max(dot(p, vec2(-0.5812, -0.8137)) - 0.4510, max(dot(p, vec2(0.1047, -0.9945)) - 0.5349, max(dot(p, vec2(0.9445, -0.3285)) - 0.5043, max(dot(p, vec2(0.7593, 0.6508)) - 0.3688, max(dot(p, vec2(-0.0587, 0.9983)) - 0.0763, max(dot(p, vec2(-0.8575, 0.5145)) - -0.0103, dot(p, vec2(-0.9545, 0.2983)) - 0.0215)))))); }
float wing(vec2 p) { return max(dot(p, vec2(-0.3363, -0.9417)) - 0.0081, max(dot(p, vec2(-0.0995, -0.9950)) - 0.0955, max(dot(p, vec2(0.7474, -0.6644)) - 0.5033, max(dot(p, vec2(0.5900, 0.8074)) - 0.4372, max(dot(p, vec2(-0.1909, 0.9816)) - 0.1320, dot(p, vec2(-0.9939, 0.1104)) - -0.0629))))); }
float tank(vec2 p) { return max(dot(p, vec2(-0.3881, -0.9216)) - 0.0010, max(dot(p, vec2(0.1075, -0.9942)) - -0.0253, max(dot(p, vec2(0.9785, -0.2060)) - 0.3008, max(dot(p, vec2(0.5300, 0.8480)) - 0.4028, max(dot(p, vec2(-0.0400, 0.9992)) - 0.3417, max(dot(p, vec2(-0.5039, 0.8638)) - 0.3189, dot(p, vec2(-0.9247, 0.3807)) - 0.2600)))))); }
float tail(vec2 p) { return max(dot(p, vec2(-0.8944, -0.4472)) - 0.7200, max(dot(p, vec2(-0.5463, -0.8376)) - 0.2760, max(dot(p, vec2(-0.0384, -0.9993)) - -0.1122, max(dot(p, vec2(0.7593, 0.6508)) - -0.2647, max(dot(p, vec2(0.2631, 0.9648)) - 0.1079, dot(p, vec2(0.1104, 0.9939)) - 0.2396))))); }
float pane(vec2 p) { return max(dot(p, vec2(-0.9989, -0.0476)) - -0.3520, max(dot(p, vec2(-0.3511, -0.9363)) - -0.3628, max(dot(p, vec2(0.0905, -0.9959)) - -0.1539, max(dot(p, vec2(0.7474, 0.6644)) - 0.6843, max(dot(p, vec2(0.5547, 0.8321)) - 0.6435, dot(p, vec2(-0.3511, 0.9363)) - 0.3242))))); }
float way() { float k = max(T - GO, 0.); return k < 2. ? k * k * 1.1 : 4.4 * (k - 1.); }        // how far it has gone
float rear() { return .40 * smoothstep(2.9, 3.9, T) * (1. - smoothstep(5.5, 6.15, T)) * (1. + .07 * sin(T * 7.)); }
float land() { float a = T - 6.1; return a < 0. ? 0. : exp(-a * 4.) * sin(a * 17.); }
bool ready = false; mat2 VIEW_X, VIEW_Y, LEAN, SPIN; float SHAKE;      // counted once for a point of the screen
void prepare() { ready = true; VIEW_X = rot(-.13); VIEW_Y = rot(-.54); LEAN = rot(-rear()); SPIN = rot(way() / .31); SHAKE = .005 * smoothstep(.7, 1., T) * sin(T * 52.) + .035 * land(); }
vec3 view(vec3 p) { p /= SIZE; p.y -= .06; p.xy /= 1. + .04 * p.z; p.yz *= VIEW_X; p.xz *= VIEW_Y; return p; }
vec3 bike(vec3 p) { p.xy -= BACK; p.xy *= LEAN; p.xy += BACK; p.y += SHAKE * step(-.34, p.y); return p; }      // the whole motorcycle turns around the back axle
float puff(float d, float z, float w, float r) { vec2 q = vec2(d, abs(z) - w) + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }        // a flat outline blown up like a pillow
vec2 wheel(vec2 m, vec3 p, vec2 at, float fat, float disc) {
  p.xy -= at; float l = length(p.xy), z = abs(p.z), k = .070 / fat, far = max(l - .315, z - .13); if (far > m.x) return m; if (far > .12) return vec2(far, 1.);
  m = near(m, vec2(max((length(vec2(l - .242, z * k)) - .070) / max(k, 1.), .170 - l), 1.)); m = near(m, vec2(length(vec2(l - .178, z - fat * .62)) - .013, 2.));
  if (l > .20) return m;
  vec2 q = p.xy * SPIN; float s = PI * .4, a = atan(q.y, q.x); a = mod(a + s * .5, s) - s * .5; q = l * vec2(cos(a), sin(a));
  m = near(m, vec2(min(max(max(abs(q.y) - .020, z - .030 - l * .10), l - .18), puff(l - .040, z, .10, .015)), 3.));
  return near(m, vec2(puff(abs(l - disc) - .026, z - .078, .006, .004), 4.)); }
float crate(vec3 p, vec3 a, vec3 b) { vec3 q = max(a - p, p - b); return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }       // a group of parts; what is farther than the nearest part so far is skipped
const float FAR = .06;
vec2 front(vec2 m, vec3 p, vec3 s) {                            // nose, upper panel, windscreen, handles, mirrors
  float hole = length(p.xy - FRONT) - .350, d = smin(stick(s, vec3(.80, .065, 0.), vec3(.46, .17, .05), .040, .125), ball(p - vec3(.46, .17, 0.), vec3(.27, .155, .175)), .07);
  d = smin(d, puff(wing(p.xy), p.z, .215 - .16 * smoothstep(.40, .74, p.x), .055), .035); m = near(m, vec2(max(d, -hole) * .85, 5.));       // the panel stands out over the lower one
  if (p.y > .10) { m = near(m, vec2(puff(pane(p.xy), p.z, .150 - .07 * smoothstep(.45, .74, p.x) - .30 * max(p.y - .32, 0.), .075) * .85, 8.));
    d = min(stick(s, vec3(.42, .27, .11), vec3(.31, .235, .30), .017, .024), stick(s, vec3(.60, .27, .10), vec3(.585, .355, .27), .014, .014)); m = near(m, vec2(min(d, ball(s - vec3(.575, .375, .325), vec3(.034, .038, .072))) * .9, 9.)); }
  else m = near(m, vec2(box(s - vec3(.68, .035, .165), vec3(.075, .006, .075), .010), 5.));
  return m; }
vec2 top(vec2 m, vec3 p) {                                     // tank (narrow at the knees), seat, tail
  m = near(m, vec2(puff(tank(p.xy), p.z, .175 - .085 * smoothstep(.10, -.22, p.x), .105) * .9, 6.));
  if (p.x > -.05) return m;
  m = near(m, vec2(smin(ball(p - vec3(-.36, .125, 0.), vec3(.22, .045, .125)), ball(p - vec3(-.62, .285, 0.), vec3(.13, .030, .085)), .02) * .8, 7.));
  if (p.x > -.36) return m;
  m = near(m, vec2(puff(tail(p.xy), p.z, .115 - .085 * smoothstep(-.55, -1., p.x), .050) * .9, 6.)); m = near(m, vec2(stick(p, vec3(-.84, .22, 0.), vec3(-1.03, .02, 0.), .024, .030), 9.));
  return near(m, vec2(ball(p - vec3(-.965, .315, 0.), vec3(.03, .024, .05)), 14.)); }
vec2 low(vec2 m, vec3 p, vec3 s) {                              // lower fairing, frame, engine, exhaust
  float e = max(puff(side(p.xy), p.z, .185 - .10 * smoothstep(-.20, -.56, p.y), .085), -(length(vec3(p.xy, s.z) - vec3(.12, -.13, .24)) - .10)); m = near(m, vec2(max(e, .350 - length(p.xy - FRONT)) * .85, 5.));
  float d = min(stick(s, vec3(BACK, .120), vec3(-.20, -.24, .105), .034, .055), stick(s, vec3(.20, .08, .150), vec3(-.20, -.18, .135), .036, .050));
  d = min(min(d, stick(s, vec3(-.22, .02, .07), vec3(-.70, .16, .06), .034, .022)), box(p - vec3(-.08, -.22, 0.), vec3(.13, .14, .12), .03)); m = near(m, vec2(d, 9.));
  m = near(m, vec2(puff(length(p.xy - vec2(-.165, -.265)) - .092, p.z, .215, .035), 17.));                               // round engine cover
  return near(m, vec2(min(stick(s, vec3(.16, -.555, .045), vec3(-.18, -.545, .05), .036, .042), stick(p, vec3(-.18, -.545, .06), vec3(-.36, -.50, .165), .050, .044)), 12.)); }
const vec3 UP = vec3(.47, .22, .105), AXLE = vec3(FRONT, .100), MID = mix(AXLE, UP, .45);
vec2 fork(vec2 m, vec3 p, vec3 s) {                             // front fork, mudguard, turn signals
  m = near(m, vec2(min(stick(s, AXLE, MID, .030, .026), box(s - vec3(.625, -.335, .115), vec3(.030, .050, .018), .012)), 10.)); m = near(m, vec2(stick(s, MID, UP, .037, .037), 11.));
  vec2 g = p.xy - FRONT; float l = length(g); m = near(m, vec2(max(length(vec2(l - .310, p.z * .62)) - .052, max(.292 - l, .10 - dot(g, vec2(-.30, .954)))) * .8, 5.));
  return near(m, vec2(ball(s - vec3(.60, -.14, .165), vec3(.030)), 13.)); }
vec2 map(vec3 w) {
  if (!ready) prepare();
  w = view(w); vec2 m = vec2(box(w - vec3(0., -.722, 0.), vec3(1.12, .010, .27), .006), 15.); vec3 p = bike(w);             // road
  float far = crate(p, vec3(-1.08, -.73, -.41), vec3(1.07, .53, .41)); if (far < m.x) { if (far > .25) m = vec2(far, 5.); else {
    vec3 s = vec3(p.xy, abs(p.z)); float d;
    m = wheel(m, p, FRONT, .064, .125); m = wheel(m, p, BACK, .092, .085);
    d = crate(s, vec3(-.77, -.61, 0.), vec3(.55, .19, .22)); if (d < m.x) { if (d > FAR) m = vec2(d, 5.); else m = low(m, p, s); }
    d = crate(s, vec3(.04, -.17, 0.), vec3(.86, .51, .41)); if (d < m.x) { if (d > FAR) m = vec2(d, 5.); else m = front(m, p, s); }
    d = crate(s, vec3(-1.07, -.02, 0.), vec3(.38, .37, .19)); if (d < m.x) { if (d > FAR) m = vec2(d, 5.); else m = top(m, p); }
    d = crate(s, vec3(.36, -.45, 0.), vec3(1.06, .27, .20)); if (d < m.x) { if (d > FAR) m = vec2(d, 5.); else m = fork(m, p, s); } } }
  float on = smoothstep(.8, 1.1, T) * (1. - smoothstep(9.6, 10.4, T));
  if (on > .01 && crate(p, vec3(-1.16, -.53, .17), vec3(-.44, -.28, .39)) < min(m.x, .10)) for (int i = 0; i < 4; i++) { float n = float(i), k = fract(T * 1.1 + n * .25), r = (.024 + .050 * k) * on * (1. - k * k); if (r > .008) m = near(m, vec2(length(p - vec3(-.50 - .60 * k, -.44 + .10 * k + .03 * sin(n * 9. + T), .23 + .1 * k)) - r, 16.)); }
  return vec2(m.x * SIZE * 1.12, m.y); }
vec3 color(float m, vec3 w, out float shine) { w = view(w); vec3 p = bike(w); vec2 q = p.xy; float z = abs(p.z); shine = 0.;
  if (m > 16.5) { float l = length(q - vec2(-.165, -.265)); shine = .5; return abs(l - .060) < .010 ? vec3(1.1) : vec3(.40, .42, .48); }
  if (m > 15.5) return vec3(.62, .64, .70);
  if (m > 14.5) return abs(w.z) < .035 && fract((w.x + way()) * 2.) < .55 ? vec3(.95, .88, .62) : abs(z * 0. + abs(w.z) - .265) < .022 ? vec3(.55) : vec3(.24, .245, .30);
  if (m > 13.5) { shine = -1.; return vec3(1.5, .12, .10); } if (m > 12.5) { shine = -1.; return vec3(1.3, .55, .10); } if (m > 11.5) { shine = .8; return vec3(1.0, .90, .78); }
  if (m > 10.5) { shine = .5; return vec3(1.9, 1.15, .18); } if (m > 9.5) { shine = .7; return vec3(1.1, 1.14, 1.2); } if (m > 8.5) { shine = .35; return vec3(.38, .39, .45); }
  if (m > 7.5) { shine = 1.; return vec3(.62, .76, .90); } if (m > 6.5) return vec3(.30, .29, .32);
  if (m > 5.5) { shine = 1.; return vec3(.13, .14, .17); }
  if (m > 4.5) { shine = 1.; if (q.x > .54 && q.x < .77 && abs(q.y - .105 - .45 * (.70 - q.x)) < .022) { shine = -1.; return T > .8 ? vec3(3.2, 3.2, 3.) : vec3(.7); }
    float seam = abs(wing(q) + .030); if (seam < .011 && q.x < .56) return vec3(.95, 1., 1.12); if (seam < .034 && q.x < .56) shine = .3; return vec3(.13, .14, .17); }
  if (m > 3.5) { vec2 c = q.x > 0. ? q - FRONT : q - BACK; shine = .4; return vec3(1.25, 1.3, 1.38) * (fract(atan(c.y, c.x) * 2.546 - way() * 8.2) < .25 ? .35 : 1.); }
  if (m > 2.5) { shine = .5; return vec3(.52, .54, .62); } if (m > 1.5) { shine = .6; return vec3(.80, .84, .95); }
  return vec3(.21, .21, .26); }
vec3 paint(float m, vec3 w) {                                  // black gloss is seen only by what it reflects: a lamp above, a tall lamp on the left, a cold edge
  float shine; vec3 c = color(m, w, shine), n = NORMAL, E = vec3(0., 0., 1.), L = vec3(-.4499, .5849, .6749), r = reflect(-E, n);
  float d = max(dot(n, L), 0.), v = max(dot(n, E), 0.), rim = pow(1. - v, 2.), up = r.y, side_ = r.x;
  float top = smoothstep(.46, .60, up), tall = smoothstep(.30, .42, -side_) * (1. - smoothstep(.62, .78, -side_)) * smoothstep(-.5, .0, up), edge = pow(1. - v, 3.);
  vec3 lit = c * (.16 + 1.25 * d * d) + shine * (vec3(.80, .84, .92) * top * .85 + vec3(.52, .56, .66) * tall * .55) + vec3(.40, .48, .64) * edge * (.45 + .75 * shine) + shine * vec3(.20, .22, .27) * smoothstep(-.10, .38, up) * (1. - .6 * smoothstep(.35, .42, up));
  lit = shine < 0. || (m > 14.5 && m < 15.5) ? c : lit * 1.5 * (1. - exp(-2.1 * max(lit.r, max(lit.g, lit.b)))) / max(max(lit.r, max(lit.g, lit.b)), .001); return lit / (.13 + .95 * d + .22 * rim); }`,
  code(`class R9(Bike):
    color, gears = "black", 6

    def ride(self, t):
        gas = ease((t - 2.2) / 2)
        self.wheels.spin(gas * 12)
        if 2.9 < t < 6.1:
            self.rear_up(.40)   # mom is not watching
        return self

def scene(t):
    bike = R9().ride(t)
    return [bike, Road(speed=bike.speed)]`, `tank.empty()`));
