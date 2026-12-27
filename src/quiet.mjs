// Quiet pages: muted colors and flat relief, like the first flower. See shapes.mjs for the fields.
const HEART = `
float flat2(vec2 p) { p.x = abs(p.x); if (p.x + p.y > 1.) return length(p - vec2(.25, .75)) - .35355;
  vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
float heart(vec3 p, float s, float thin) { p /= s; p.y += .56; return (length(vec2(max(flat2(p.xy) + .3, 0.), p.z * thin)) - .3) * s / max(thin, 1.); }
`;
export const page = (title, word, move, glsl, code) => ({ title, word, wind: [.6, -.3], burst: 0, sway: .3, turn: 1, soft: 1, ...move, glsl, code });
export const code = (body, loop) => `from screen import Screen, ease

WORD = %WORD%

${body}

def render(screen, t):
    for x, y, light in scene(t).project(screen):
        ch = WORD[(x + y * 3) % len(WORD)]
        screen.put(x, y, ch, soft(light))

def main():
    screen = Screen(title=%TITLE%)
    while ${loop}:
        t = screen.time % 15
        render(screen, t) if t < 10.6 else screen.dissolve()
        screen.flip(fps=60)

if __name__ == "__main__":
    main()`;
export default {
  letter: page("тебе письмо", "ты мне нравишься", { wind: [0, -1] }, HEART + `
vec2 map(vec3 p) {
  p.y += .16; float open = smoothstep(2.2, 3.2, T), up = smoothstep(3., 4.4, T);
  vec2 r = vec2(box(p - vec3(0., -.2, 0.), vec3(.8, .48, .06), .06), 1.);
  float h = cos(PI * open), H = max(abs(h) * .62, .04), q = (.32 - p.y) * (h > 0. ? 1. : -1.);
  float tri = max((abs(p.x) / .84 + q / H - 1.) * .84 * H / length(vec2(.84, H)), -q), z = mix(.15, -.12, open);
  r = near(r, vec2(length(max(vec2(tri, abs(p.z - z) - .015), 0.)) + min(max(tri, abs(p.z - z) - .015), 0.) - .012, 2.));
  r = near(r, vec2(heart(p - vec3(0., -.24, .2), .3 * (1. - open) + .001, 2.), 3.));
  float beat = 1. + .06 * sin(T * 6.) * up;
  return near(r, vec2(heart(p - vec3(0., -.2 + .86 * up, -.02), .66 * beat, 3.4), 3.)); }
vec3 paint(float m, vec3 p) { if (m > 2.5) return vec3(.95, .12, .38); if (m > 1.5) return vec3(.8, .5, .62);
  float y = p.y + .16, l = abs(y - (-.12 - .56 * abs(p.x) / .84)); return p.z > .05 && l < .022 ? vec3(.3, .1, .2) : vec3(.9, .66, .75); }`,
    code(`def confess(t):
    if t < 2.2:
        return Envelope(closed=True)  # still scared
    letter = Envelope(flap=ease(t - 2.2))
    letter.heart.rise(ease((t - 3) / 1.4))
    return letter

def scene(t):
    return confess(t)

def answer():
    return input("да / да: ")`, `not answer()`)),
  bear: page("скучаю", "обними меня", { wind: [0, -.9], sway: .35 }, HEART + `
vec2 map(vec3 p) {
  p.xy *= rot(.07 * sin(T * 1.8)); p /= 1.02; vec3 s = vec3(abs(p.x), p.yz);
  float d = ball(p - vec3(0., .4, 0.), vec3(.5, .44, .38)), hug = .5 + .5 * sin(T * 1.8);
  d = smin(d, ball(s - vec3(.4, .76, -.02), vec3(.18, .18, .1)), .05);
  d = min(d, ball(p - vec3(0., -.42, -.04), vec3(.5, .5, .36)));
  d = min(d, stick(s, vec3(.44, -.12, .1), vec3(.27 - .03 * hug, -.46, .42), .15, .13));
  d = min(d, ball(s - vec3(.38, -.84, .2), vec3(.22, .19, .2)));
  vec2 r = vec2(d, 1.);
  r = near(r, vec2(ball(p - vec3(0., .26, .33), vec3(.24, .17, .14)), 2.)); r = near(r, vec2(ball(p - vec3(0., .33, .45), vec3(.095, .065, .05)), 3.));
  r = near(r, vec2(ball(s - vec3(.2, .48, .34), vec3(.075, .085, .05)), 3.));
  r = near(r, vec2(ball(s - vec3(.38, -.84, .38), vec3(.12, .1, .05)), 2.));
  return near(r, vec2(heart(p - vec3(0., -.38, .44), .56 + .03 * hug, 1.6), 4.)); }
vec3 paint(float m, vec3 p) { if (m > 3.5) return vec3(.92, .1, .34); if (m > 2.5) return vec3(.12, .06, .08); if (m > 1.5) return vec3(.88, .68, .58);
  return length(vec2(abs(p.x), p.y) - vec2(.41, .79)) < .1 && p.z > .0 ? vec3(.85, .48, .5) : vec3(.62, .36, .27); }`,
    code(`class Bear:
    needs = ["hug", "hug", "you"]

    def hug(self, t):
        return .5 + .5 * wave(t * 1.8)

def scene(t):
    bear = Bear()
    bear.hold(Heart(size=.56 + .03 * bear.hug(t)))
    return bear.rock(.07 * wave(t * 1.8))`, `you.far_away`)),
  moon: page("спокойной ночи", "сладких снов", { wind: [.5, -.7], sway: .22, turn: .7 }, `
float star(vec3 p, float s) { p = abs(p); vec2 q = p.xy; float d = min(q.x + q.y * 3.2, q.x * 3.2 + q.y) / 3.35 - s * .32; return max(d, p.z - .04) * .8; }
vec2 map(vec3 p) {
  vec3 m = p; m.y -= .03 * sin(T * 1.2); m.xy *= rot(-.12 + .05 * sin(T * 1.2)); vec3 z = vec3(m.xy, m.z * 1.7);
  float d = max(length(z) - .8, -(length(m.xy - vec2(.42, .1)) - .62)) * .58;
  d = smin(d, ball(m - vec3(-.2, .02, .0), vec3(.12, .08, .14)), .08);
  vec2 r = vec2(d, 1.); float sw = .1 * sin(T * 1.6);
  r = near(r, vec2(smin(stick(m, vec3(-.22, .7, 0.), vec3(.3, .92, .02), .25, .1), stick(m, vec3(.3, .92, .02), vec3(.58 + sw * .3, .62 + sw, .05), .1, .05), .05) * .9, 2.));
  r = near(r, vec2(ball(m - vec3(.6 + sw * .3, .53 + sw, .05), vec3(.1)), 3.));
  r = near(r, vec2(star(p - vec3(.42, .12, 0.), .3 + .05 * sin(T * 3.)), 4.)); r = near(r, vec2(star(p - vec3(.78, -.32, 0.), .22 + .05 * sin(T * 3.7 + 2.)), 4.));
  r = near(r, vec2(star(p - vec3(.3, -.42, 0.), .15 + .04 * sin(T * 4.3 + 4.)), 4.)); return near(r, vec2(star(p - vec3(-.86, .72, 0.), .2 + .05 * sin(T * 3.3 + 1.)), 4.)); }
vec3 paint(float m, vec3 p) { if (m > 3.5) return vec3(.95, .82, .55); if (m > 2.5) return vec3(.9, .85, .95); if (m > 1.5) return fract(p.x * 4. + p.y * 2.) < .5 ? vec3(.45, .3, .75) : vec3(.62, .5, .88);
  p.xy *= rot(-.12 + .05 * sin(T * 1.2)); vec2 e = p.xy - vec2(-.44, .24); bool eye = abs(length(e) - .13) < .036 && e.y < .0, smile = abs(length(p.xy - vec2(-.36, -.16)) - .12) < .032 && p.y < -.2;
  if (p.z > 0. && (eye || smile)) return vec3(.1, .06, .16); return length(p.xy - vec2(-.56, -.08)) < .09 && p.z > 0. ? vec3(.88, .45, .5) : vec3(.82, .72, .5); }`,
    code(`STARS = [(.42, .12), (.78, -.32), (.30, -.42), (-.86, .72)]

def sleepy(t):
    return .05 * wave(t * 1.2)

def scene(t):
    moon = Moon(phase="crescent", eyes="closed")
    moon.wear(Nightcap(), swing=.1 * wave(t * 1.6))
    for x, y in STARS:
        moon.sky.twinkle(x, y, t)
    return moon.rock(sleepy(t))`, `not asleep(you)`)),
  butterfly: page("ты мне нравишься", "бабочки в животе", { wind: [.7, -.8], sway: .25, turn: .8 }, `
float fold() { return .5 + .5 * sin(T * 5.) * (.55 + .45 * sin(T * .9)); }
vec3 wing(vec3 p) { vec3 s = vec3(abs(p.x), p.yz); s.xz *= rot(-.8 * fold()); return s; }
vec3 place(vec3 p) { p.y -= .06 * sin(T * 5. - 1.); p.xy *= rot(.16 * sin(T * .8)); p.yz *= rot(.25); return p / 1.08; }
vec2 map(vec3 p) {
  p = place(p); vec3 s = wing(p), a = s - vec3(.47, .3, 0.), b = s - vec3(.33, -.31, 0.); a.xy *= rot(.62); b.xy *= rot(-.7);
  float d = box(vec3(0., 0., a.z), vec3(0., 0., .012), .012), u = (length(a.xy / vec2(.56, .34)) - 1.) * .34, l = (length(b.xy / vec2(.42, .29)) - 1.) * .29;
  d = max(d, smin(u, l, .13)) * .75; vec2 r = vec2(d, 1.);
  vec3 q = vec3(abs(p.x), p.yz); float body = min(stick(p, vec3(0., .3, .03), vec3(0., -.42, .03), .085, .05), ball(p - vec3(0., .38, .04), vec3(.1)));
  body = min(body, stick(q, vec3(.03, .42, .05), vec3(.2, .74, .08), .026, .03)); return near(r, vec2(body, 2.)); }
vec3 paint(float m, vec3 p) { if (m > 1.5) return vec3(.75, .6, .85); p = place(p); vec3 s = wing(p), a = s - vec3(.47, .3, 0.), b = s - vec3(.33, -.31, 0.); a.xy *= rot(.62); b.xy *= rot(-.7);
  float u = length(a.xy / vec2(.56, .34)), l = length(b.xy / vec2(.42, .29)), e = min(u, l); if (e > .86) return vec3(.38, .14, .42);
  if (length(a.xy - vec2(.26, .02)) < .1 || length(b.xy - vec2(.16, .0)) < .09) return vec3(.98, .8, .9);
  return abs(fract(atan(s.y - .0, s.x) * 3.2) - .5) < .07 && e > .35 ? vec3(.42, .12, .36) : mix(vec3(.95, .4, .66), vec3(.62, .3, .82), smoothstep(.2, .8, e)); }`,
    code(`def flap(t):
    return .5 + .5 * wave(t * 5)

def heartbeat(you):
    return 180 if you.near else 60

def scene(t):
    fly = Butterfly(where="stomach")
    fly.wings.fold(flap(t))
    if you.smile:
        fly.multiply(100)
    return fly`, `you.exist`)),
  forever: page("ты и я", "навсегда", { wind: [0, -.6], sway: .45, turn: .8 }, HEART + `
vec2 way(float u) { u = fract(u) * 2.; float a = u < 1. ? PI - 2. * PI * u : 2. * PI * (u - 1.); return vec2(u < 1. ? .47 : -.47, 0.) + .42 * vec2(cos(a), sin(a)); }
vec2 map(vec3 p) {
  float x = abs(p.x), d = length(vec2(length(vec2(x, p.y) - vec2(.47, 0.)) - .42, p.z * 1.3)) - .115; vec2 r = vec2(d * .8, 1.);
  for (int i = 0; i < 2; i++) { vec2 c = way(T * .16 + float(i) * .5); r = near(r, vec2(heart(p - vec3(c, .16), .34, 1.8), 2. + float(i))); }
  return r; }
vec3 paint(float m, vec3 p) { if (m > 2.5) return vec3(.62, .74, 1.); if (m > 1.5) return vec3(1., .55, .72);
  float a = atan(p.y, abs(p.x) - .47) * sign(p.x), w = .5 + .5 * sin(a + p.x * 2. - T * 1.6); return mix(vec3(.75, .16, .42), vec3(.36, .22, .7), w); }`,
    code(`def way(u):
    # there is no end, I checked
    side = 1 if u % 2 < 1 else -1
    return side * .47 + .42 * cos(tau * u)

def scene(t):
    loop = Infinity(tube=.115)
    loop.run(me, at=t * .16)
    loop.run(you, at=t * .16 + .5)
    return loop`, `True`)),
  kiss: page("чмок", "целую", { wind: [0, -1], sway: .18, turn: .8 }, HEART + `
float smooch() { float q = fract(T / 3.2); return smoothstep(.25, .45, q) * (1. - smoothstep(.72, .92, q)); }
vec3 seat(vec3 p, float side) { float k = smooch(); p.x -= side * (.52 - .15 * k); p.y -= .03 * sin(T * 2.4 + side) - .12; p.xy *= rot(-side * .2 * k); p.x *= -side; return p; }
float ghost(vec3 p) { float d = stick(p, vec3(0., .2, 0.), vec3(0., -.42, 0.), .33, .36); d = smin(d, ball(p - vec3(.3, -.2, .14), vec3(.12, .08, .1)), .06); return max(d, -(p.y + .52 + .05 * sin(p.x * 17. + T * 4.))) * .85; }
vec2 map(vec3 p) {
  vec3 a = seat(p, -1.), b = seat(p, 1.); vec2 r = near(vec2(ghost(a), 1.), vec2(ghost(b), 2.));
  float k = smooch(); return near(r, vec2(heart(p - vec3(0., .52 + .24 * k, .12), .4 * k + .002, 1.8), 3.)); }
vec3 paint(float m, vec3 p) { if (m > 2.5) return vec3(.95, .12, .38); vec3 q = seat(p, m < 1.5 ? -1. : 1.); vec2 e = q.xy - vec2(.08, .26); e.x = abs(e.x) - .125;
  float k = smooch(); bool eye = k > .5 ? abs(length(e + vec2(0., .02)) - .06) < .028 && e.y > -.02 : length(e / vec2(.06, .09)) < 1.;
  if (q.z > 0. && eye) return vec3(.06, .03, .1); if (q.z > 0. && length(q.xy - vec2(.09, .12)) < .05 + .02 * k) return vec3(.8, .16, .32);
  if (q.z > 0. && length((e - vec2(.08, -.16)) / vec2(.065, .04)) < 1.) return vec3(.95, .42, .55); return m < 1.5 ? vec3(.72, .74, .92) : vec3(.92, .7, .82); }`,
    code(`def closer(t):
    q = t / 3.2 % 1
    return ease(q, .25, .45) - ease(q, .72, .92)

def scene(t):
    me, you = Ghost("blue"), Ghost("pink")
    me.lean(you, closer(t))
    you.lean(me, closer(t))
    if closer(t) > .5:
        me.close_eyes()
        spawn(Heart())
    return me + you`, `me.boo and you.boo`)),
  duck: page("это ты", "кря кря", { wind: [.9, -.2], sway: .4, turn: 1.4 }, `
float drop() { float x = clamp((T - 3.) / 1.1, 0., 1.); return 1. - x * x * (3. - 2. * x); }
vec2 map(vec3 p) {
  p.y -= .04 * abs(sin(T * 3.)) + .02; p.xy *= rot(.07 * sin(T * 3.)); vec3 s = vec3(abs(p.x), p.yz);
  float f = .12 * abs(sin(T * 6.)) * step(4.3, T), d = smin(ball(p - vec3(0., -.42, -.05), vec3(.58, .42, .44)), ball(p - vec3(0., .3, .05), vec3(.4, .4, .38)), .14);
  d = smin(d, stick(p, vec3(0., .66, .05), vec3(.08, .84, .0), .06, .03), .05); vec2 r = vec2(d, 1.);
  r = near(r, vec2(ball(s - vec3(.55 + f * .5, -.36 + f, .02), vec3(.12 + f * .6, .26, .26)), 2.));
  float open = .05 * max(0., sin(T * 6.)); r = near(r, vec2(min(ball(p - vec3(0., .2 + open, .44), vec3(.23, .07, .18)), ball(p - vec3(0., .12 - open, .42), vec3(.18, .055, .15))), 3.));
  r = near(r, vec2(ball(s - vec3(.24, -.86, .2), vec3(.17, .06, .2)), 3.)); r = near(r, vec2(ball(s - vec3(.17, .4, .37), vec3(.075, .095, .06)), 4.));
  float g = .4 + 1.1 * drop(); float specs = min(box(s - vec3(.18, g, .46), vec3(.12, .065, .01), .03), box(p - vec3(0., g + .05, .46), vec3(.3, .018, .01), .01)); return near(r, vec2(specs, 5.)); }
vec3 paint(float m, vec3 p) { if (m > 4.5) return fract((p.x + p.y) * 4.) < .16 ? vec3(.5, .55, .7) : vec3(.1, .1, .16); if (m > 3.5) return vec3(.05); if (m > 2.5) return vec3(1., .4, .08); return m > 1.5 ? vec3(.72, .55, .16) : vec3(.86, .7, .24); }`,
    code(`class Duck:
    cool = False

    def quack(self, t):
        return max(0, wave(t * 6))

def scene(t):
    duck = Duck()
    if t > 3:
        duck.put_on("sunglasses")
        duck.cool = True
    duck.flap(t) if duck.cool else duck.stare()
    return duck`, `"кря"`)),
  pizza: page("бро", "го жрать", { wind: [0, .5], burst: .4, sway: .4, turn: 1.1 }, `
float slice(vec2 p) { p.x = abs(p.x); float w = (p.y + .95) * .47; return max((p.x - w) * .905, p.y - .5); }
vec2 map(vec3 p) {
  p.xy *= rot(.1 * sin(T * 2.2)); float d2 = slice(p.xy) + .05; vec2 w = vec2(d2, abs(p.z) - .05);
  float d = length(max(w, 0.)) + min(max(w.x, w.y), 0.) - .05, drip = .1 * (.5 + .5 * sin(T * 1.3));
  d = smin(d, stick(p, vec3(-.3, -.2, .03), vec3(-.32, -.42 - drip, .05), .07, .06), .05); d = smin(d, stick(p, vec3(.22, -.4, .03), vec3(.24, -.58 - drip * 1.4, .05), .06, .05), .05);
  float bite = 9.; if (T > 5.4) bite = min(bite, min(length(p.xy - vec2(.0, -.92)) - .27, length(p.xy - vec2(.17, -.72)) - .17)); if (T > 7.6) bite = min(bite, min(length(p.xy - vec2(-.14, -.6)) - .22, length(p.xy - vec2(.2, -.46)) - .2));
  d = max(d, -bite); vec2 r = vec2(d, 1.); r = near(r, vec2(stick(p, vec3(-.66, .56, 0.), vec3(.66, .56, 0.), .15, .15), 2.));
  r = near(r, vec2(min(ball(p - vec3(-.4, .34, .09), vec3(.13, .12, .045)), min(ball(p - vec3(.38, .3, .09), vec3(.13, .12, .045)), max(ball(p - vec3(.04, -.34, .09), vec3(.12, .11, .045)), -bite))), 3.)); return r; }
vec3 paint(float m, vec3 p) { p.xy *= rot(.1 * sin(T * 2.2)); vec2 e = vec2(abs(p.x) - .165, p.y - .12); float hap = step(5.4, T) * (1. - step(6.3, T)) + step(7.6, T) * (1. - step(8.5, T));
  if (m > 2.5) return vec3(.72, .2, .16); if (m > 1.5) return vec3(.68, .4, .18);
  if (p.z > .05) { if (hap > .5 ? abs(e.y - abs(e.x) * .6) < .03 && abs(e.x) < .075 : length(e / vec2(.058, .08)) < 1.) return vec3(.06); vec2 k = p.xy - vec2(0., .02); if (hap > .5 ? length(k / vec2(.065, .085)) < 1. : abs(length(k) - .085) < .026 && k.y < -.01) return vec3(.25, .04, .04); if (length((e - vec2(.07, -.14)) / vec2(.05, .03)) < 1.) return vec3(.9, .4, .3); }
  return vec3(.86, .64, .28); }`,
    code(`def bites(t):
    return (t > 5.4) + (t > 7.6)  # it was like this

def scene(t):
    slice = Pizza(topping="pepperoni").cut(8)
    slice.melt(cheese=.5 + .5 * wave(t * 1.3))
    for _ in range(bites(t)):
        slice.bite()
        slice.face = "shocked"
    return slice

def share(bro):
    return "самый маленький кусок"`, `hungry`)),
  ring: page("выходи за меня", "будь со мной", { wind: [.3, -.8], sway: .5, turn: .9 }, `
float star(vec3 p, float s) { p = abs(p); vec2 q = p.xy; float d = min(q.x + q.y * 3.2, q.x * 3.2 + q.y) / 3.35 - s * .32; return max(d, p.z - .04) * .8; }
float drop() { float x = clamp((T - 1.7) / .7, 0., 1.); return 1.3 * (1. - x * x) + .09 * sin(3.1416 * clamp((T - 2.4) / .35, 0., 1.)); }
float gem(vec3 p) { vec2 h = abs(p.xz); float o = max(max(h.x, h.y), (h.x + h.y) * .7071);
  return max(max((o * .46 - (p.y + .46) * .48) / .665, ((o - .48) * .17 + p.y * .17) / .24), p.y - .17); }
vec2 map(vec3 p) {
  vec3 a = p - vec3(0., -.45, 0.); float band = length(vec2(length(a.xy) - .46, a.z * .62)) - .078; vec2 r = vec2(band * .8, 1.);
  vec3 s = vec3(abs(p.x), p.y, abs(p.z)); r = near(r, vec2(min(stick(s, vec3(.04, .0, .03), vec3(.3, .4, .22), .04, .03), ball(s - vec3(.31, .42, .23), vec3(.045))), 1.));
  r = near(r, vec2(gem(p - vec3(0., .43 + drop(), 0.)) * .9, 2.)); float on = smoothstep(2.4, 2.9, T);
  r = near(r, vec2(star(p - vec3(.74, .78, .1), on * (.24 + .07 * sin(T * 3.1))), 3.)); r = near(r, vec2(star(p - vec3(-.76, .28, .1), on * (.17 + .06 * sin(T * 3.9 + 2.))), 3.));
  return near(r, vec2(star(p - vec3(-.62, .86, .1), on * (.13 + .05 * sin(T * 4.7 + 4.))), 3.)); }
vec3 paint(float m, vec3 p) { if (m > 2.5) return vec3(1., .95, .8); if (m < 1.5) return mix(vec3(.95, .66, .22), vec3(1., .82, .5), smoothstep(.5, 1., sin(atan(p.y + .45, p.x) * 2. + T * 1.3)));
  p.y -= .43 + drop(); float f = floor(atan(p.z, p.x) * 8. / 6.2832 + .5), up = step(0., p.y), k = .5 + .5 * sin(f * 2.4 + up * 1.7 + T * 2.6);
  if (p.y > .155) return vec3(.9, .98, 1.); if (abs(p.y) < .022) return vec3(1.5, 1.8, 2.); return up > .5 ? mix(vec3(.35, .7, 1.1), vec3(1.1, 1.25, 1.3), k) : mix(vec3(.5, 1.1, 2.), vec3(2.6, 3., 3.2), k * k); }`,
    code(`QUESTION = "?"

def ask(you):
    ring = Ring(gold=True)
    ring.stone = Diamond(facets=16)
    ring.stone.land(at=2.4)  # like my heart
    return ring

def scene(t):
    ring = ask(you)
    ring.stone.shine(wave(t * 2.6))
    return ring.turn(.5 * wave(t * .9))

def answer():
    return "да"  # no other options`, `answer() != "да"`)),
};
