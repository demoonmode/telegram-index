// Every page: texts, how it moves, a 3D shape (map: distance + material) and its colors (paint).
// The shape fits into -1.05..1.05, y goes up, z looks at the viewer. T is the time in seconds.
export default {
  heart: {
    title: "люблю тебя", word: "люблю тебя", wind: [0, -1], burst: 0, sway: .55, turn: .9,
    glsl: `
float flat2(vec2 p) { p.x = abs(p.x); if (p.x + p.y > 1.) return length(p - vec2(.25, .75)) - .35355;
  return sqrt(min(dot(p - vec2(0., 1.), p - vec2(0., 1.)), dot(p - .5 * max(p.x + p.y, 0.), p - .5 * max(p.x + p.y, 0.)))) * sign(p.x - p.y); }
float heart(vec3 p, float s) { p /= s; p.y += .56; return (length(vec2(max(flat2(p.xy) + .43, 0.), p.z * .95)) - .43) * s * .9; }
vec2 map(vec3 p) {
  float q = fract(T * 1.05), beat = 1. + .075 * exp(-pow((q - .12) * 13., 2.)) + .045 * exp(-pow((q - .34) * 13., 2.));
  vec2 d = vec2(heart(p, 1.38 * beat), 1.);
  for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708 + T * .7; vec3 k = p - vec3(cos(a) * .86, -.2 + .62 * sin(a * 2. + float(i) * 1.3), sin(a) * .95); k.xy *= rot(.3 * sin(T * 2. + a)); d = near(d, vec2(heart(k, .29), 2.)); }
  return d; }
vec3 paint(float m, vec3 p) { return m < 1.5 ? vec3(1., .07, .25) : vec3(1., .55, .78); }`,
    code: `import math
from screen import Screen, ease

WORD = %WORD%
BEAT = 63  # bpm, when you are near

def heart(x, y):
    x = abs(x)
    if x + y > 1:
        return math.hypot(x - .25, y - .75) - .354
    return edge(x, y)

def pulse(t):
    q = t * BEAT / 60 % 1
    return 1 + .075 * bump(q, .12) + .045 * bump(q, .34)

def render(screen, t):
    size = 1.42 * pulse(t)
    for x, y in screen.cells():
        depth = inflate(heart(x / size, y / size))
        if depth > 0:
            ch = WORD[(x + y * 3) % len(WORD)]
            screen.put(x, y, ch, red(depth))
    for i in range(5):
        screen.orbit(small_heart, i, t * .7)

def main():
    screen = Screen(title=%TITLE%)
    while love:  # endless loop
        render(screen, screen.time)
        screen.flip(fps=60)

if __name__ == "__main__":
    main()`,
  },
  fuck: {
    title: "для тебя", word: "пошёл ты", wind: [0, .25], burst: 1.1, sway: .42, turn: 1.5,
    glsl: `
float rise() { float x = clamp((T - 2.3) / .45, 0., 1.) - 1.; return 1. + 3.2 * x * x * x + 2.2 * x * x; }   // the finger pops out
vec2 map(vec3 p) {
  p.y += .1; p.xy *= rot(.06 * sin(T * 3.)); float u = rise(), top = .1 + .86 * u;
  float d = smin(box(p - vec3(.02, -.42, 0.), vec3(.25, .2, .02), .17), ball(p - vec3(.02, -.45, .02), vec3(.42, .4, .24)), .1);
  d = smin(d, stick(p, vec3(.02, -.6, 0.), vec3(.02, -1.3, 0.), .27, .24), .12);
  d = smin(d, stick(p, vec3(-.37, -.14, .06), vec3(-.37, .1, .0), .14, .135), .025);
  d = smin(d, stick(p, vec3(.19, -.14, .06), vec3(.19, .12, .0), .14, .135), .025);
  d = smin(d, stick(p, vec3(.44, -.2, .04), vec3(.44, .02, -.02), .125, .12), .025);
  d = smin(d, stick(p, vec3(-.09, -.12, .08), vec3(-.09, .1 + .4 * u, .06), .165, .158), .025);
  d = smin(d, stick(p, vec3(-.09, .1 + .4 * u, .06), vec3(-.09, top, .03), .158, .14), .02);
  d = smin(d, stick(p, vec3(-.36, -.64, .08), vec3(-.62, -.32, .14), .15, .135), .06);
  d = smin(d, stick(p, vec3(-.62, -.32, .14), vec3(-.58, -.06, .14), .135, .11), .02);
  vec2 r = vec2(d, 1.);
  r = near(r, vec2(ball(p - vec3(-.09, top + .0, .13), vec3(.09, .115, .055)), 2.));
  return near(r, vec2(box(p - vec3(.02, -1.12, 0.), vec3(.27, .16, .24), .07), 3.)); }
vec3 paint(float m, vec3 p) { if (m < 1.5) { float x = p.x, k = 0.;   // dark lines between the fingers and on the joints
    if (p.y + .1 > -.22 && p.y + .1 < .3) k = max(max(step(abs(x + .235), .016), step(abs(x - .06), .016)), step(abs(x - .32), .014));
    float j = p.y + .1 - .1 - .4 * rise(); if (abs(x + .09) < .12 && p.z > 0. && rise() > .5 && abs(j) < .014) k = 1.;
    return mix(vec3(1., .66, .16), vec3(.45, .16, .02), k); }
  return m < 2.5 ? vec3(1., .86, .72) : vec3(.2, .3, 1.); }`,
    code: `import hand
from screen import Screen, bounce

WORD = %WORD%
FINGERS = ["index", "middle", "ring", "pinky"]

def think(t):
    # give them one more chance
    return t > 2.3

def pose(t):
    fist = hand.Fist(color="yellow")
    if think(t):
        fist.raise_finger(FINGERS[1], bounce(t - 2.3))
    return fist

def render(screen, t):
    fist = pose(t).turn(.42 * wave(t * 1.5))
    for x, y, light in fist.project(screen):
        ch = WORD[(x + y * 3) % len(WORD)]
        screen.put(x, y, ch, light)

def reply(message):
    return None  # not worth it

def main():
    screen = Screen(title=%TITLE%)
    while True:
        t = screen.time % 15
        render(screen, t) if t < 10.6 else screen.explode()
        screen.flip(fps=60)

if __name__ == "__main__":
    main()`,
  },
  cat: {
    title: "ты котик", word: "мяу", wind: [.8, -.35], burst: 0, sway: .5, turn: 1.1,
    glsl: `
float lids() { float q = fract(T / 2.7); return 1. - .92 * exp(-pow((q - .8) * 26., 2.)); }   // blinking
vec2 map(vec3 p) {
  p.y += .1; p.xy *= rot(.13 * sin(T * 1.7)); vec3 s = vec3(abs(p.x), p.yz);
  float tw = .09 * exp(-pow(fract(T * .5) * 9. - 4., 2.)) * step(0., p.x);
  float d = ball(p, vec3(.82, .68, .62));
  d = smin(d, stick(s, vec3(.44, .36, 0.), vec3(.66 + tw, .93, .02), .25, .035), .1);
  vec2 r = vec2(d, 1.);
  r = near(r, vec2(smin(ball(s - vec3(.15, -.27, .52), vec3(.2, .16, .16)), ball(p - vec3(0., -.42, .46), vec3(.15, .11, .13)), .05), 2.));
  r = near(r, vec2(ball(p - vec3(0., -.15, .67), vec3(.085, .06, .06)), 3.));
  r = near(r, vec2(ball(s - vec3(.34, .08, .47), vec3(.175, .19 * lids() + .01, .13)), 4.));
  for (int i = 0; i < 3; i++) { float k = float(i) - 1.; r = near(r, vec2(stick(s, vec3(.3, -.27 + k * .05, .6), vec3(1.0, -.2 + k * .17, .5), .017, .012), 5.)); }
  return r; }
vec3 paint(float m, vec3 p) {
  if (m > 4.5) return vec3(1.); if (m > 3.5) return abs(abs(p.x) - .34) < .045 ? vec3(.0) : vec3(.35, 1., .3); if (m > 2.5) return vec3(1., .35, .5); if (m > 1.5) return vec3(1., .93, .85);
  if (p.z > .06 && p.y > .4 && abs(abs(p.x) - .57) < .1 && p.y < .75) return vec3(1., .5, .55);
  bool stripe = (p.y > .25 && abs(p.x) < .3 && fract(p.x * 5.5 + .5) < .38) || (abs(p.x) > .55 && fract(p.y * 5.) < .35 && p.y < .3);
  return stripe ? vec3(.62, .2, .02) : vec3(1., .5, .1); }`,
    code: `import random
from screen import Screen

WORD = %WORD%
LIVES = 9

class Cat:
    mood = "sleepy"
    fed = False  # always

    def ears(self, t):
        return twitch(t * .5)

    def blink(self, t):
        return 1 - .92 * bump(t / 2.7 % 1, .8)

    def answer(self, name):
        if random.random() < .99:
            return "ignore"
        return "мяу"

def render(screen, cat, t):
    for x, y, fur in cat.project(screen, t):
        ch = WORD[(x + y * 3) % len(WORD)]
        screen.put(x, y, ch, fur)

def main():
    screen, cat = Screen(title=%TITLE%), Cat()
    while cat.lives(LIVES):
        render(screen, cat, screen.time % 15)
        screen.flip(fps=60)

if __name__ == "__main__":
    main()`,
  },
  skull: {
    title: "я с тебя", word: "ахаха", wind: [0, .55], burst: .35, sway: .5, turn: 1.3,
    glsl: `
float laugh() { return (.5 + .5 * sin(T * 17.)) * smoothstep(1.8, 2.2, T) * (.35 + .65 * step(.3, fract(T * .4))); }
vec2 map(vec3 p) {
  float j = laugh(); p.y -= .03 + .05 * j; p.yz *= rot(-.16 * j); p.xy *= rot(.1 * sin(T * 2.3)); vec3 s = vec3(abs(p.x), p.yz);
  float d = ball(p - vec3(0., .28, -.04), vec3(.74, .68, .74));
  d = smin(d, box(p - vec3(0., -.22, .22), vec3(.3, .16, .2), .12), .16);
  d = smin(d, ball(s - vec3(.45, -.12, .38), vec3(.17, .1, .17)), .12);
  d = max(d, -ball(s - vec3(.29, .12, .66), vec3(.205, .2, .3)));
  d = max(d, -stick(s, vec3(.06, -.2, .74), vec3(.01, -.03, .74), .1, .06));
  float J = -.1 - .2 * j, jaw = box(p - vec3(0., -.62 + J, .2), vec3(.25, .06, .2), .12);
  jaw = smin(jaw, stick(s, vec3(.36, -.6 + J, .1), vec3(.5, -.2, -.02), .1, .08), .08);
  vec2 r = near(vec2(d, 1.), vec2(jaw, 1.));
  r = near(r, vec2(box(p - vec3(0., -.42, .47), vec3(.25, .045, .045), .03), 2.));
  r = near(r, vec2(box(p - vec3(0., -.5 + J, .43), vec3(.21, .04, .04), .03), 2.));
  return near(r, vec2(length(s - vec3(.29, .12, .47)) - .062, 3.)); }
vec3 paint(float m, vec3 p) { if (m > 2.5) return vec3(1.6, .1, .1); if (m > 1.5) return fract(p.x * 9.) < .2 ? vec3(.1) : vec3(1., 1., .9);
  return length((vec2(abs(p.x), p.y) - vec2(.29, .15)) / vec2(.23, .22)) < 1. && p.z < .62 && p.z > 0. || abs(p.x) < .16 && p.y < .04 && p.y > -.3 && p.z > .3 && p.z < .66 - abs(p.x) ? vec3(.16, .1, .3) : vec3(.72, .8, 1.); }`,
    code: `import math
from screen import Screen

WORD = %WORD%
CAUSE_OF_DEATH = "your joke"

def laugh(t):
    jaw = .5 + .5 * math.sin(t * 17)
    return jaw * loudness(t)

def skull(t):
    bone = Skull(color="white", eyes="red")
    bone.jaw.open(laugh(t))
    bone.shake(.16 * laugh(t))
    return bone

def render(screen, t):
    for x, y, light in skull(t).project(screen):
        ch = WORD[(x + y * 3) % len(WORD)]
        screen.put(x, y, ch, light)

def stop():
    raise NotImplementedError("can't stop")

def main():
    screen = Screen(title=%TITLE%)
    while not serious:
        render(screen, screen.time % 15)
        screen.flip(fps=60)

if __name__ == "__main__":
    main()`,
  },
  poop: {
    title: "это ты", word: "какашка", wind: [.25, .8], burst: .3, sway: .5, turn: 1.2,
    glsl: `
vec2 map(vec3 p) {
  float q = abs(sin(T * 2.6)), k = 1. + .07 * (q - .5); p.y -= .1 * q - .12; p.y /= k; p.xz *= sqrt(k); vec3 s = vec3(abs(p.x), p.yz);
  float d = ring(p + vec3(0., .66, 0.), .5, .29);
  d = smin(d, ring(p + vec3(0., .23, 0.), .34, .26), .07); d = smin(d, ring(p + vec3(.0, -.15, 0.), .19, .21), .07);
  d = smin(d, stick(p, vec3(0., -.7, 0.), vec3(0., .2, 0.), .5, .15), .05);
  d = smin(d, stick(p, vec3(.03, .3, 0.), vec3(.1 + .05 * sin(T * 5.), .62, 0.), .16, .04), .1);
  vec2 r = vec2(d, 1.);
  r = near(r, vec2(ball(s - vec3(.22, -.1, .47), vec3(.16, .19, .12)), 2.));
  vec2 look = vec2(.05 * sin(T * 1.3), .03 * cos(T * 1.9));
  return near(r, vec2(ball(s - vec3(.22 + look.x * sign(p.x), -.1 + look.y, .56), vec3(.075, .09, .06)), 3.)); }
vec3 paint(float m, vec3 p) { if (m > 2.5) return vec3(.02); if (m > 1.5) return vec3(1.);
  vec2 e = (p.xy - vec2(0., -.42)) / vec2(.3, .21); return p.z > 0. && length(e) < 1. && e.y < 0. ? (length(e) < .72 && e.y < -.18 ? vec3(1., .25, .35) : vec3(1.)) : vec3(.72, .34, .1); }`,
    code: `from screen import Screen
from toilet import paper

WORD = %WORD%
LAYERS = [(.50, .29), (.34, .26), (.19, .21)]

def smell(distance):
    return 100 / max(distance, .01)

def swirl(t):
    y = -.66
    for radius, thick in LAYERS:
        yield ring(y, radius, thick)
        y += .4
    yield tip(wobble=.05 * wave(t * 5))

def render(screen, t):
    jump = abs(wave(t * 2.6)) * .1
    for x, y, light in project(swirl(t), jump):
        ch = WORD[(x + y * 3) % len(WORD)]
        screen.put(x, y, ch, brown(light))
    screen.eyes(look=wave(t * 1.3))

def main():
    screen = Screen(title=%TITLE%)
    while not paper.empty():
        render(screen, screen.time % 15)
        screen.flip(fps=60)

if __name__ == "__main__":
    main()`,
  },
};
