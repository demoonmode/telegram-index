// Flowers, firs and christmas balls. Their meshes are in bloom-models.js, the page is bloom.html.
// Title and word are the usual texts, code is shown in the window at the bottom. The color is chosen in the link: go-<name>-c<color>
const code = (imports, body, scene, loop) => `import math
from screen import Screen, ease, mix, ${imports}

WORD = %WORD%
COLOR = palette(%COLOR%)
GOLDEN = math.radians(137.5)
LIGHT = (-0.60, 0.55, 0.58)

${body}

def shade(p, light=LIGHT):
    diffuse = max(0.0, dot(p.normal, light)) ** 1.3
    shine = max(0.0, dot(p.normal, half(light, p))) ** 16
    return 0.30 + 0.48 * diffuse + 0.30 * shine

def render(screen, t):
    screen.clear()
${scene}
    for x, y, p in screen.cells():
        ch = WORD[(x + y * 3) % len(WORD)]
        screen.put(x, y, ch, COLOR[p.part](shade(p)))

def main():
    screen = Screen(title=%TITLE%)
    while ${loop}:
        t = screen.time % 14.5
        render(screen, t) if t < 11 else screen.burst()
        screen.flip(fps=60)

if __name__ == "__main__":
    main()`;
const lily = `def petal(i, u, v, opened):
    angle = i * math.tau / 6
    wide = 0.25 * math.sin(math.pi * u ** 0.8) ** 0.75
    bend = mix(-0.3, 1.1 + 0.7 * u, opened)
    wave = 0.03 * math.sin(13 * u) * v ** 2
    return turn(angle, wide * v, u * math.sin(bend) + wave, u)

def stamen(i, u, opened):
    lean = (0.12 + 0.75 * u) * opened
    return turn(i * math.tau / 6 + 0.6, 0, 0.6 * u * lean, u)

def lily(screen, at, t):
    opened = ease((t - 0.9) / 3.4)
    for i in range(6):
        screen.sheet(petal, i, opened, at=at, part="petal")
        screen.tube(stamen, i, opened, at=at, part="stamen")`;
const bell = `def bell(u, v, opened):
    angle = v * math.tau
    tooth = 0.5 + 0.5 * math.cos(6 * angle)     # six teeth on the edge
    lean = mix(1.5 - 2.7 * u, 1.5 - 1.7 * u, opened)
    roll = 1.7 * opened * tooth * ease((u - 0.62) / 0.38)
    return turn(angle, 0, math.sin(lean + roll) * u, -u)

def sprig(screen, stem, count, t):
    screen.tube(stem, part="stem")
    for i in range(count):
        at = stem(0.2 + 0.8 * i / (count - 1))
        side = 1 if i % 2 else -1
        opened = ease((t - 1.3 - 0.5 * i) / 3)   # from below, one by one
        screen.tube(arch, at, side, part="stem")
        screen.sheet(bell, opened, at=arch(1, at, side), part="petal")`;
const rose = `def petal(i, u, v, opened):
    k = i / PETALS
    lean = mix(-0.08, 1.12, k ** 1.25) * opened
    roll = mix(0.15, 1.5, k ** 0.9) * ease((u - 0.74) / 0.26)
    wide = mix(1.25, 0.78, k ** 0.5) * math.sin(math.pi * u * 0.6)
    return turn(i * GOLDEN + v * wide, 0.16 * k, lean + roll, u)

def rose(screen, at, t):
    opened = ease((t - 0.9) / 3.4)
    for i in range(PETALS):
        screen.sheet(petal, i, opened, at=at, part="petal")

def leaf(screen, stem, k, side):
    screen.sheet(blade, stem(k), side, part="leaf")

PETALS = 24`;
const fir = `def bough(i, x, z, opened):
    k = (i + 0.5) / BOUGHS
    long = 0.92 * (1 - k) ** 0.92 + 0.06
    droop = 0.4 * math.sin(x / long * 1.95)
    up = 0.3 * (x / long) ** 3.2
    fold = (1 - opened) * 1.05
    return turn(i * GOLDEN, z, x, up - droop, fold)

def fir(screen, t):
    opened = ease((t - 0.9) / 3.4)
    screen.tube(trunk, part="wood")
    for i in range(BOUGHS):
        screen.comb(bough, i, opened, part="needles")
    screen.star(top, size=0.19, part="star")

BOUGHS = 104`;
const snow = `

def flake(i, t):
    x, z, speed = noise(i, 3)
    y = 1.5 - (t * speed + x) % 3
    return x + 0.07 * math.sin(t + i), y, z`;
export default {
  lily: { title: "для тебя", word: "люблю тебя", move: { breath: 1 }, code: code("turn, palette", lily, "    lily(screen, (0, 0, 0), t)", "you.smile") },
  lilystem: { title: "для тебя", word: "самой нежной", move: { breath: 1 }, code: code("turn, palette", lily, `    screen.tube(stem, part="stem")
    for k in (0.12, 0.20, 0.32, 0.40):
        screen.sheet(leaf, stem(k), part="leaf")
    screen.sheet(bud, stem(0.62), part="petal")
    lily(screen, stem(1), t)`, "you.smile") },
  lilybunch: { title: "это тебе", word: "для тебя", move: { breath: 1 }, code: code("turn, palette", lily, `    for i, at in enumerate(BUNCH):
        screen.tube(stem, KNOT, at, part="stem")
        lily(screen, at, t - 0.4 * i)
    screen.bow(KNOT, size=0.5, part="bow")`, "you.smile") },
  higan: { title: "для тебя", word: "токийский гуль", move: { breath: 1 }, code: `import math
from screen import Screen, ease, mix, turn, palette

WORD = %WORD%
COLOR = palette(%COLOR%)
LIGHT = (-0.60, 0.55, 0.58)
FLOWERS = 8

def petal(i, u, v, opened):
    angle = i * math.tau / 6
    wide = 0.09 * math.sin(math.pi * u ** 0.8)
    roll = mix(-0.1, 0.8 + 2.6 * u ** 1.25, opened)
    wave = 0.02 * math.sin(34 * u) * v ** 2
    return turn(angle, wide * v, math.sin(roll) * u + wave, u)

def stamen(i, u, opened):
    lift = 0.7 * u ** 3 * opened
    return turn(i * math.tau / 7, 0.4 * u * opened, lift, 1.6 * u)

def flower(screen, k, t):
    opened = ease((t - 1.5 - 0.4 * k) / 5)       # slowly, one by one
    at = turn(k * math.tau / FLOWERS, 0.24 * opened, 0.12, 0)
    for i in range(6):
        screen.sheet(petal, i, opened, at=at, part="petal")
    for i in range(7):
        screen.tube(stamen, i, opened, at=at, part="stamen")

def shade(p, light=LIGHT):
    diffuse = max(0.0, dot(p.normal, light)) ** 1.3
    shine = max(0.0, dot(p.normal, half(light, p))) ** 16
    return 0.30 + 0.48 * diffuse + 0.30 * shine

def render(screen, t):
    screen.clear()
    screen.tube(stem, part="stem")
    for k in range(FLOWERS):
        flower(screen, k, t)
    for x, y, p in screen.cells():
        ch = WORD[(x + y * 3) % len(WORD)]
        screen.put(x, y, ch, COLOR[p.part](shade(p)))

def main():
    screen = Screen(title=%TITLE%)
    while you.wait:
        t = screen.time % 14.5
        render(screen, t) if t < 11 else screen.burst()
        screen.flip(fps=60)

if __name__ == "__main__":
    main()` },
  valley: { title: "для тебя", word: "мой ландыш", move: { breath: 1 }, code: code("turn, palette", bell, `    sprig(screen, STEM, 7, t)`, "spring") },
  valleybunch: { title: "для тебя", word: "самой нежной", move: { breath: 1 }, code: code("turn, palette", bell, `    for i, stem in enumerate(BUNCH):
        sprig(screen, stem, 3 if i == 0 else 2, t - 0.3 * i)
    screen.bow(KNOT, size=0.56, part="bow")`, "you.smile") },
  crocus: { title: "для тебя", word: "моя весна", move: { breath: 1 }, code: code("turn, palette", `def petal(i, u, v, opened):
    angle = i * math.tau / 6
    wide = 0.27 * math.sin(math.pi * u ** 0.9)
    lean = mix(0.1, 0.36 + 0.5 * max(0, u - 0.46), opened)
    cup = mix(1.05, 0.62, opened) * v * v * wide    # petals make a goblet
    return turn(angle, wide * v, math.sin(lean) * u - cup, u)

def stamen(i, u, opened):
    lean = 0.15 * u * u * opened
    return turn(i * math.tau / 3, 0, lean, 0.12 + 0.5 * u)

def crocus(screen, foot, top, t):
    grown = ease((t - 1.2) / 7)                     # out of the snow
    head = mix(foot, top, 0.3 + 0.7 * grown)
    screen.tube(line, foot, head, part="stem")
    for i in range(6):
        screen.sheet(petal, i, grown, at=head, part="petal")
    for i in range(3):
        screen.tube(stamen, i, grown, at=head, part="stamen")`, `    screen.sheet(snow, part="snow")
    for i, (foot, top) in enumerate(FLOWERS):
        crocus(screen, foot, top, t - 0.5 * i)
    screen.comb(grass, part="leaf")`, "spring") },
  sakura: { title: "для тебя", word: "моя весна", move: { breath: 1 }, code: code("turn, noise, palette", `def petal(i, u, v, opened):
    angle = i * math.tau / 5
    wide = 0.36 * math.sin(math.pi / 2 * min(1, u / 0.72)) ** 1.5
    notch = 1 - 0.24 * math.exp(-22 * v * v)        # a small cut at the tip
    lean = mix(0.6 - 0.9 * u, 1.0 + 0.4 * u, opened)
    return turn(angle, wide * v, math.sin(lean) * u * notch, u)

def cherry(screen, at, size, t):
    opened = ease((t - 1.2) / 7)                    # out of a bud
    for i in range(5):
        screen.sheet(petal, i, opened, at=at, size=size, part="petal")
    for i in range(9):
        screen.tube(stamen, i, opened, at=at, size=size, part="stamen")

def falling(i, t):
    x, speed, z = noise(i, 3)
    return x + 0.07 * math.sin(t + i), 1.6 - 3.2 * ((t * speed + x) % 1), z`, `    for branch in (MAIN, LEFT, RIGHT):
        screen.tube(branch, part="wood")
    for i, (at, size) in enumerate(FLOWERS):
        cherry(screen, at, size, t - 0.5 * i)
    for i in range(11):
        screen.sheet(blade, falling(i, t), part="petal")`, "spring") },
  gypso: { title: "для тебя", word: "нежность", move: { breath: 1 }, code: code("turn, palette", `def puff(u, v, opened):
    angle = v * math.tau
    frill = abs(math.cos(3 * angle)) ** 0.55        # a wavy edge
    r = math.sin(1.7 * u) * mix(1, 0.83 + 0.26 * frill, u * u * opened)
    return turn(angle, 0, r, 0.5 * math.cos(1.7 * u))

def paper(u, v):
    angle = v * math.tau
    fold = 0.5 + 0.5 * math.cos(8 * angle)
    r = mix(0.15, 0.78, u ** 0.9) * (1 + 0.07 * fold * u)
    return turn(angle, 0, r, u * (0.9 - 0.24 * max(0, math.cos(angle))))

def flower(screen, stem, at, size, t):
    opened = ease((t - 1.2) / 6.6)                  # from the middle to the edge
    screen.tube(line, stem, at, part="stem")
    screen.sheet(puff, opened, at=at, size=size * mix(0.32, 1, opened), part="petal")`, `    for i, (stem, at, size) in enumerate(CLOUD):
        flower(screen, stem, at, size, t - 0.05 * i)
    screen.sheet(paper, at=KNOT, part="paper")
    screen.bow(KNOT, size=0.6, part="bow")`, "you.smile") },
  rose: { title: "для тебя", word: "люблю тебя", move: { breath: 1 }, code: code("turn, palette", rose, `    screen.tube(stem, part="stem")
    for k, side in ((0.18, -1), (0.34, 1), (0.50, -1)):
        leaf(screen, stem, k, side)
    rose(screen, stem(1), t)`, "love") },
  rosebud: { title: "для тебя", word: "моя роза", move: { breath: 1 }, code: code("turn, palette", rose.replace("PETALS = 24", "PETALS = 17"), `    screen.tube(stem, part="stem")
    for k, side in ((0.28, 1), (0.42, -1)):
        leaf(screen, stem, k, side)
    rose(screen, stem(1), t * 0.46)`, "love") },
  rosedome: { title: "ты моя роза", word: "люблю тебя", move: {}, code: code("turn, palette", rose + `

def falling(i, t):
    k = ease((t - 4.6 - i) / 2.6)
    return mix(flower, floor(i), k), (1 - k) * 2.6`, `    rose(screen, stem(1), t)
    for i in range(5):
        screen.sheet(blade, falling(i, t), part="petal")
    screen.glass(dome, edge=0.2, part="glass")`, "last_petal") },
  fir: { title: "с новым годом", word: "с новым годом", move: {}, code: code("turn, palette", fir, `    fir(screen, t)
    for i in range(60):
        blink = 0.7 + 0.3 * math.sin(3.4 * t + i)
        screen.dot(garland(i / 60), blink, part="light")
    for toy in TOYS + GIFTS:
        screen.draw(toy, part="toy")`, "winter") },
  firsnow: { title: "с новым годом", word: "зимняя сказка", move: {}, code: code("turn, noise, palette", fir.replace("104", "100") + snow, `    fir(screen, t)
    for i in range(BOUGHS):
        screen.sheet(cap, bough, i, part="snow")
    for i in range(90):
        screen.dot(flake(i, t), part="snow")`, "winter") },
  ball: { title: "с новым годом", word: "с новым годом", move: {}, code: code("turn, palette", `def on_ball(lon, lat, r=0.82):
    ring = r * math.cos(lat)
    return ring * math.sin(lon), r * math.sin(lat), ring * math.cos(lon)

def snowflake(screen, lon, lat, size):
    for i in range(6):
        a = i * math.pi / 3
        screen.line(on_ball, lon, lat, a, size)
        for k in (0.45, 0.72):
            screen.line(on_ball, lon, lat, a + 1, size * k)
            screen.line(on_ball, lon, lat, a - 1, size * k)

def swing(t):
    return 0.075 * math.sin(1.7 * t), 0.55 * t`, `    lean, spin = swing(t)
    screen.ball(on_ball, lean, spin, part="ball")
    for lon, lat, size in FLAKES:
        snowflake(screen, lon + spin, lat, size)
    screen.comb(branch, part="needles")
    screen.bow(top, size=0.62, part="ball")`, "winter") },
  globe: { title: "загадай желание", word: "с новым годом", move: {}, code: code("turn, noise, palette", `def flake(i, t):
    a, r, speed = noise(i, 3)
    top = math.sqrt(0.95 ** 2 - r * r)
    fall = (t * speed + a) % 1
    return turn(a * math.tau + 0.22 * t, r, mix(top, FLOOR, fall))

def snowman(screen, x, y, size):
    for up, r in ((0.30, 0.34), (0.78, 0.25), (1.14, 0.19)):
        screen.ball(x, y + up * size, r * size, part="snow")
    screen.cone(x, y + 1.13 * size, part="light")

FLOOR = -0.52`, `    fir(screen, size=0.5)
    snowman(screen, -0.40, -0.30, 0.4)
    for i in range(90):
        screen.dot(flake(i, t), part="snow")
    screen.glass(sphere, edge=0.26, part="glass")
    screen.ring(base, part="wood")`, "winter") },
};
