// The PUBG sign: a steel frame falls down, four letters are shot into it one by one, then light runs over the metal
import { page, code } from "./quiet.mjs";
export default page("го в пабг", "пабг", { wind: [.7, .25], sway: .34, turn: .9, soft: 2, cell: [2.10, 3.18] }, `
const float LAND = .75, SHOT = 1.25, STEP = .34;                   // seconds: the frame is down, the first letter, the time between letters
float rect(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
float chop(vec2 p, vec2 b, float c, float left) { float d = rect(p, b); return p.x < 0. && left < .5 ? d : max(d, (abs(p.x) + abs(p.y) - b.x - b.y + c) * .7071); }      // a box with cut corners
float thick(float d, float z, float h) { vec2 q = vec2(d, abs(z) - h); return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .012; }
float P_(vec2 p) { float d = max(chop(p - vec2(0., .155), vec2(.160, .235), .085, 0.), -rect(p - vec2(-.002, .155), vec2(.044, .135))); return min(min(d, rect(p - vec2(-.100, -.10), vec2(.060, .29))), rect(p - vec2(-.165, -.03), vec2(.022, .055))); }
float U_(vec2 p) { float d = p.y > 0. ? rect(p, vec2(.165, .39)) : chop(p, vec2(.165, .39), .085, 1.); return max(d, -rect(p - vec2(0., .10), vec2(.046, .37))); }
float B_(vec2 p) { float d = chop(p, vec2(.155, .39), .080, 0.), y = abs(p.y - .01); d = max(d, (.7071 * (p.x - y) - .7071 * .115)); d = max(d, -rect(vec2(p.x + .002, y - .165), vec2(.038, .105))); return min(d, rect(p - vec2(-.160, -.03), vec2(.022, .055))); }
float G_(vec2 p) { float d = max(chop(p, vec2(.165, .39), .085, 1.), -rect(p, vec2(.046, .275))); d = max(d, -rect(p - vec2(.12, .075), vec2(.080, .050))); return min(d, rect(p - vec2(.090, -.025), vec2(.075, .050))); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
float since(float n) { return T - SHOT - n * STEP; }
vec3 hold(vec3 p) {                                                // the fall, the bounce and the kick of every shot
  float a = T - LAND; p.y -= a < 0. ? 2.4 * a * a / (LAND * LAND) : .16 * abs(sin(a * 9.)) * exp(-a * 6.);
  if (a > 0.) p.xy *= rot(.09 * exp(-a * 4.) * sin(a * 17.));
  for (int i = 0; i < 4; i++) { float b = since(float(i)); if (b > 0.) { float k = exp(-b * 7.) * sin(b * 22.); p.xz *= rot(k * .20 * (float(i) - 1.5)); p.yz *= rot(k * .10); p.z += .10 * k; } }
  return p * 1.10; }
vec2 map(vec3 p) {
  p = hold(p); float far = box(p - vec3(0., 0., .55), vec3(1.10, .66, .80), 0.); if (far > .25) return vec2(far, 1.);
  vec2 a = abs(p.xy); float f = max(rect(p.xy, vec2(.985, .615)) - .015, -rect(p.xy, vec2(.880, .510)));
  vec2 r = vec2(thick(min(f, rect(a - vec2(1.045, .337), vec2(.045, .056))), p.z, .085), 1.);
  r = near(r, vec2(box(p - vec3(0., 0., -.055), vec3(.90, .53, .012), .004), 2.));
  for (int i = 0; i < 4; i++) { float b = since(float(i)); if (b < -.16) break; float z = 1.25 * clamp(-b / .16, 0., 1.);
    vec2 q = p.xy - vec2(i == 0 ? -.572 : i == 1 ? -.182 : i == 2 ? .203 : .582, 0.); if (abs(q.x) > .30) continue; q.x *= 1.09;                      // a little narrower: a gap between the letters
    float d = i == 0 ? P_(q) : i == 1 ? U_(q) : i == 2 ? B_(q) : G_(q); r = near(r, vec2(thick(d, p.z - .01 - z, .055), 3.)); }
  return r * vec2(.85, 1.); }
vec3 paint(float m, vec3 w) {
  vec3 p = hold(w), N = NORMAL, L = normalize(vec3(-.45, .70, .60)); float l = max(dot(N, L), 0.), front = smoothstep(.55, .85, N.z);
  float worn = smoothstep(.62, .86, vn(p.xy * vec2(9., 13.)) * .6 + vn(p.xy * vec2(31., 27.) + 7.) * .4), hot = 0.;
  for (int i = 0; i < 4; i++) { float b = since(float(i)); if (b > 0.) hot += exp(-b * 5.) * smoothstep(.34, .0, abs(p.x - (float(i) - 1.5) * .385)); }
  float t = T - 3.2, x = p.x + p.y * .55 + 1.7 - fract(t / 3.4) * 3.4 * 1.9, shine = t > 0. ? exp(-x * x * 34.) * front : 0.;
  if (m > 1.5 && m < 2.5) return vec3(.075, .080, .090) * (.7 + .8 * l) + vec3(.9, .45, .08) * hot * .30;
  vec3 c = m < 1.5 ? vec3(.90, .88, .83) : vec3(1., .76, .10);
  c *= mix(1., .70, worn * front) * mix(.22 + .30 * l, .92 + .20 * l, front);
  return mix(c, vec3(1., .96, .84), clamp(shine * .85 + hot * .60 * front, 0., 1.)); }`,
  code(`class Sign:
    frame, letters = "steel", "PUBG"

    def shoot(self, n):
        self.letters[n].hit(self.frame)
        self.kick(0.1)

def scene(t):
    sign = Sign().drop()
    for n in range(4):
        if t > 1.25 + n * 0.34:
            sign.shoot(n)
    return [sign]`, `squad.alive()`));
