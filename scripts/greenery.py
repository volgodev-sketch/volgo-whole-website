"""Makes the greenery artwork (SVG): leafy bushes and a tileable grass strip.
Run: python3 greenery.py <site>/assets/img"""
import math, random, sys
out = sys.argv[1]
GREENS = ["#2f6b1f", "#3b7d24", "#4a8f2a", "#5aa332", "#6bb53b", "#7fc24a", "#93cf5c"]

def bush(seed, w=420, h=220, n=900, flowers=0):
    """A dense, rounded bush: dark dome shapes underneath, then hundreds of
    small leaves on top, lighter at the top where the sun hits."""
    r = random.Random(seed)
    ground = h - 8
    lobes = []
    for i in range(6):
        rad = r.uniform(h * 0.26, h * 0.42)
        cx = w * (0.22 + 0.56 * i / 5) + r.uniform(-12, 12)
        cy = ground - rad * r.uniform(0.55, 0.95)
        lobes.append((cx, cy, rad))
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">',
             '<defs><radialGradient id="s" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1f4a14" stop-opacity=".45"/><stop offset="1" stop-color="#1f4a14" stop-opacity="0"/></radialGradient>',
             f'<clipPath id="g"><rect width="{w}" height="{ground}"/></clipPath></defs>',
             f'<ellipse cx="{w/2}" cy="{ground}" rx="{w*0.5}" ry="12" fill="url(#s)"/>',
             '<g clip-path="url(#g)">']
    parts += [f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rad:.1f}" fill="#2f6b1f"/>' for cx, cy, rad in lobes]
    leaves = []
    for _ in range(n):
        cx, cy, rad = r.choice(lobes)
        a = r.uniform(0, 2 * math.pi)
        d = rad * 1.1 * (r.random() ** 0.35)  # more leaves near the edge
        x, y = cx + d * math.cos(a), cy + d * math.sin(a)
        if y > ground - 2:
            continue
        light = (cy - y) / rad  # -1 bottom .. 1 top of the lobe
        idx = int((light + 1) / 2 * (len(GREENS) - 1) + r.uniform(-1.3, 1.3))
        shade = GREENS[max(0, min(len(GREENS) - 1, idx))]
        leaves.append((light, f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r.uniform(5,9):.1f}" ry="{r.uniform(2.6,4.2):.1f}" transform="rotate({r.uniform(-90,90):.0f} {x:.1f} {y:.1f})" fill="{shade}"/>'))
    leaves.sort(key=lambda t: t[0])  # sunlit leaves drawn last
    parts += [l for _, l in leaves]
    for _ in range(flowers):
        cx, cy, rad = r.choice(lobes)
        a = r.uniform(math.pi * 1.1, math.pi * 1.9)
        x, y = cx + rad * 0.8 * math.cos(a), cy + rad * 0.8 * math.sin(a)
        parts.append(f'<g transform="translate({x:.0f} {y:.0f})"><circle r="3.6" fill="#fff"/><circle r="1.6" fill="#FFC800"/></g>')
    parts.append("</g></svg>")
    return "".join(parts)

def grass(seed, w=600, h=90, n=420):
    r = random.Random(seed)
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="none">',
             f'<rect y="{h-16}" width="{w}" height="16" fill="#5aa332"/>']
    blades = []
    for _ in range(n):
        x = r.uniform(-5, w + 5)
        bh = r.uniform(h * 0.35, h * 0.98)
        lean = r.uniform(-14, 14)
        bw = r.uniform(2.5, 5)
        c = r.choice(GREENS)
        blades.append((bh, f'<path d="M{x-bw:.1f} {h} Q{x+lean*0.3:.1f} {h-bh*0.6:.1f} {x+lean:.1f} {h-bh:.1f} Q{x+lean*0.3+1:.1f} {h-bh*0.55:.1f} {x+bw:.1f} {h} Z" fill="{c}"/>'))
    blades.sort(key=lambda t: -t[0])  # tall ones behind
    parts += [b for _, b in blades]
    parts.append("</svg>")
    return "".join(parts)

open(f"{out}/bush-a.svg", "w").write(bush(1, flowers=6))
open(f"{out}/bush-b.svg", "w").write(bush(7, w=320, h=170, n=650, flowers=3))
open(f"{out}/bush-c.svg", "w").write(bush(13, w=520, h=230, n=1100))
open(f"{out}/grass.svg", "w").write(grass(3))
print("ok")


# ---------- more nature: palm, pine, fern, flowers, sapling ----------
def _svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>'

def _frond(r, x0, y0, ang, length, droop, n=22):
    """One palm/fern frond: a curved spine with leaflets on both sides."""
    out = []
    pts = []
    for i in range(n + 1):
        t = i / n
        a = ang + droop * t * t
        x = x0 + math.cos(a) * length * t
        y = y0 + math.sin(a) * length * t + droop * 40 * t * t
        pts.append((x, y, a))
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y, _ in pts)
    out.append(f'<path d="{d}" stroke="#3b6b1f" stroke-width="2.2" fill="none" stroke-linecap="round"/>')
    for i in range(2, n + 1):
        x, y, a = pts[i]
        t = i / n
        ll = length * 0.28 * math.sin(math.pi * min(1, t * 1.05)) + 4
        for side in (-1, 1):
            la = a + side * (1.1 - 0.3 * t) + r.uniform(-0.1, 0.1)
            x2, y2 = x + math.cos(la) * ll, y + math.sin(la) * ll + ll * 0.35
            c = r.choice(GREENS[1:6])
            out.append(f'<path d="M{x:.1f} {y:.1f} Q{(x+x2)/2 + 2:.1f} {(y+y2)/2 - 3:.1f} {x2:.1f} {y2:.1f}" stroke="{c}" stroke-width="{r.uniform(2.4,3.6):.1f}" fill="none" stroke-linecap="round"/>')
    return "".join(out)

def palm(seed, w=300, h=420):
    r = random.Random(seed)
    tx, ty = w * 0.55, h * 0.3  # top of trunk
    trunk = f'<path d="M{w*0.42:.0f} {h} C {w*0.44:.0f} {h*0.7:.0f} {w*0.62:.0f} {h*0.45:.0f} {tx:.0f} {ty:.0f}" stroke="#8a6a45" stroke-width="13" fill="none" stroke-linecap="round"/>'
    rings = "".join(f'<path d="M0 0" />' for _ in range(0))
    for i in range(1, 16):  # trunk rings
        t = i / 16
        x = (1-t)**3*w*0.42 + 3*(1-t)**2*t*w*0.44 + 3*(1-t)*t*t*w*0.62 + t**3*tx
        y = (1-t)**3*h + 3*(1-t)**2*t*h*0.7 + 3*(1-t)*t*t*h*0.45 + t**3*ty
        rings += f'<path d="M{x-6:.1f} {y:.1f} q6 3 12 0" stroke="#6b5034" stroke-width="1.6" fill="none"/>'
    fronds = "".join(_frond(r, tx, ty, a, r.uniform(95, 125), r.uniform(1.0, 1.5) * (1 if math.cos(a) >= 0 else -1))
                     for a in [math.radians(d) for d in (-175, -150, -125, -100, -78, -55, -30, -5, 185)])
    nuts = "".join(f'<circle cx="{tx + r.uniform(-8,8):.0f}" cy="{ty + r.uniform(4,12):.0f}" r="5" fill="#6b8f2a"/>' for _ in range(4))
    return _svg(w, h, trunk + rings + fronds + nuts)

def pine(seed, w=180, h=320):
    r = random.Random(seed)
    cx = w / 2
    out = [f'<rect x="{cx-6}" y="{h-50}" width="12" height="50" fill="#6b5034"/>']
    tiers = 7
    for k in range(tiers):  # bottom tier first
        t = k / (tiers - 1)
        ty = h - 50 - t * (h - 80)
        half = (1 - t) * w * 0.46 + 10
        for _ in range(int(40 + half)):
            x = cx + r.uniform(-half, half)
            y = ty - r.uniform(0, 34) + abs(x - cx) / half * 16
            c = GREENS[min(6, max(0, int(t * 4 + r.uniform(0, 3))))]
            out.append(f'<path d="M{cx:.0f} {y-14:.1f} L{x:.1f} {y:.1f}" stroke="{c}" stroke-width="{r.uniform(2,3.4):.1f}" stroke-linecap="round"/>')
    return _svg(w, h, "".join(out))

def fern(seed, w=260, h=160):
    r = random.Random(seed)
    body = "".join(_frond(r, w / 2 + r.uniform(-10, 10), h - 4, math.radians(a), r.uniform(80, 115), 0.7 * (1 if a > -90 else -1), n=16)
                   for a in (-160, -135, -110, -95, -80, -60, -30))
    return _svg(w, h, body)

def flowers(seed, w=600, h=110, n=60):
    r = random.Random(seed)
    petals = ["#ffffff", "#f9a8d4", "#c4b5fd", "#fca5a5", "#fde68a", "#ffffff"]
    out = []
    for _ in range(n):
        x = r.uniform(10, w - 10); top = r.uniform(18, 70)
        out.append(f'<path d="M{x:.0f} {h} Q{x + r.uniform(-8,8):.0f} {(h+top)/2:.0f} {x:.0f} {top:.0f}" stroke="#4a8f2a" stroke-width="1.6" fill="none"/>')
        c = r.choice(petals); pr = r.uniform(3, 5.5)
        out.append("".join(f'<circle cx="{x + math.cos(k*1.2566)*pr:.1f}" cy="{top + math.sin(k*1.2566)*pr:.1f}" r="{pr*0.75:.1f}" fill="{c}"/>' for k in range(5)))
        out.append(f'<circle cx="{x:.0f}" cy="{top:.0f}" r="{pr*0.5:.1f}" fill="#FFC800"/>')
    return _svg(w, h, "".join(out))

def sapling(seed, w=80, h=120):
    r = random.Random(seed)
    out = [f'<path d="M{w/2} {h} C {w/2-4} {h*0.6:.0f} {w/2+6} {h*0.4:.0f} {w/2} {h*0.12:.0f}" stroke="#4a7a2a" stroke-width="3" fill="none" stroke-linecap="round"/>']
    for i, (y, side) in enumerate([(0.2, -1), (0.32, 1), (0.48, -1), (0.62, 1), (0.14, 1)]):
        x0, y0 = w / 2, h * y
        out.append(f'<ellipse cx="{x0 + side*13:.0f}" cy="{y0:.0f}" rx="13" ry="6" transform="rotate({side*-25} {x0 + side*13:.0f} {y0:.0f})" fill="{GREENS[3 + i % 3]}"/>')
    return _svg(w, h, "".join(out))

open(f"{out}/palm-a.svg", "w").write(palm(4))
open(f"{out}/palm-b.svg", "w").write(palm(9, w=260, h=360))
open(f"{out}/pine.svg", "w").write(pine(5))
open(f"{out}/fern.svg", "w").write(fern(6))
open(f"{out}/flowers.svg", "w").write(flowers(8))
open(f"{out}/sapling.svg", "w").write(sapling(2))
print("more ok")
