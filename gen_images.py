#!/usr/bin/env python3
"""Generates themed SVG illustrations for BidHub's demo listings.
No external assets or network calls — everything is hand-drawn SVG shapes."""

import os

OUT_DIR = os.path.join(os.path.dirname(__file__), "public", "images", "seed")
os.makedirs(OUT_DIR, exist_ok=True)

W, H = 800, 600

def wrap(body, defs="", bg_grad="bgGrad"):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#15151a"/>
      <stop offset="100%" stop-color="#0a0a0c"/>
    </linearGradient>
    <linearGradient id="orangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff8c2a"/>
      <stop offset="100%" stop-color="#ff6a00"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#ff6a00" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#ff6a00" stop-opacity="0"/>
    </radialGradient>
    {defs}
  </defs>
  <rect width="{W}" height="{H}" fill="url(#{bg_grad})"/>
  <rect width="{W}" height="{H}" fill="url(#glow)"/>
  <g opacity="0.06" stroke="#ff6a00" stroke-width="1">
    {"".join(f'<line x1="{x}" y1="0" x2="{x}" y2="{H}"/>' for x in range(0, W+1, 40))}
    {"".join(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}"/>' for y in range(0, H+1, 40))}
  </g>
  {body}
  <rect x="14" y="14" width="{W-28}" height="{H-28}" fill="none" stroke="#2a2a30" stroke-width="2" rx="14"/>
</svg>'''


def label(text, sub=""):
    s = f'''
  <g font-family="Space Grotesk, Inter, sans-serif">
    <text x="40" y="{H-46}" fill="#f2f0eb" font-size="30" font-weight="700">{text}</text>'''
    if sub:
        s += f'\n    <text x="40" y="{H-18}" fill="#9a98a3" font-size="16" font-weight="500" letter-spacing="2">{sub}</text>'
    s += "\n  </g>"
    return s


# ---------------------------------------------------------------- WATCH
def watch():
    cx, cy, r = 400, 260, 130
    ticks = ""
    for i in range(12):
        import math
        a = math.radians(i * 30)
        x1, y1 = cx + (r-14) * math.sin(a), cy - (r-14) * math.cos(a)
        x2, y2 = cx + (r-26) * math.sin(a), cy - (r-26) * math.cos(a)
        ticks += f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#9a98a3" stroke-width="4" stroke-linecap="round"/>'
    body = f'''
  <g>
    <!-- lugs / strap -->
    <rect x="{cx-46}" y="60" width="92" height="80" rx="14" fill="#1c1c20" stroke="#2a2a30" stroke-width="3"/>
    <rect x="{cx-46}" y="{H-140}" width="92" height="80" rx="14" fill="#1c1c20" stroke="#2a2a30" stroke-width="3"/>
    <rect x="{cx-30}" y="60" width="60" height="420" rx="10" fill="#17171b" opacity="0.5"/>
    <!-- case -->
    <circle cx="{cx}" cy="{cy}" r="{r+18}" fill="#1c1c20" stroke="#2a2a30" stroke-width="6"/>
    <circle cx="{cx}" cy="{cy}" r="{r}" fill="#101013" stroke="url(#orangeGrad)" stroke-width="5"/>
    {ticks}
    <!-- hands -->
    <line x1="{cx}" y1="{cy}" x2="{cx}" y2="{cy-78}" stroke="#f2f0eb" stroke-width="6" stroke-linecap="round"/>
    <line x1="{cx}" y1="{cy}" x2="{cx+54}" y2="{cy+34}" stroke="#f2f0eb" stroke-width="6" stroke-linecap="round"/>
    <line x1="{cx}" y1="{cy}" x2="{cx-34}" y2="{cy+58}" stroke="url(#orangeGrad)" stroke-width="3" stroke-linecap="round"/>
    <circle cx="{cx}" cy="{cy}" r="8" fill="url(#orangeGrad)"/>
    <!-- crown -->
    <rect x="{cx+r+12}" y="{cy-12}" width="22" height="24" rx="4" fill="#2a2a30" stroke="url(#orangeGrad)" stroke-width="2"/>
  </g>'''
    return wrap(body + label("Vintage Automatic Watch", "WATCHES"))


# ---------------------------------------------------------------- CONSOLE (PS5-like)
def console():
    body = f'''
  <g>
    <ellipse cx="400" cy="430" rx="230" ry="22" fill="#000" opacity="0.4"/>
    <!-- main body -->
    <g transform="translate(400,260) rotate(-8)">
      <rect x="-150" y="-180" width="300" height="360" rx="40" fill="#1c1c20" stroke="#2a2a30" stroke-width="4"/>
      <rect x="-150" y="-180" width="300" height="360" rx="40" fill="none" stroke="url(#orangeGrad)" stroke-width="3" opacity="0.6"/>
      <!-- center black panel -->
      <rect x="-58" y="-180" width="116" height="360" fill="#0a0a0c"/>
      <rect x="-58" y="-180" width="116" height="360" fill="none" stroke="#2a2a30" stroke-width="2"/>
      <!-- vents -->
      ''' + "".join(
        f'<rect x="-150" y="{-150 + i*22}" width="92" height="6" rx="3" fill="#0a0a0c"/>'
        f'<rect x="58" y="{-150 + i*22}" width="92" height="6" rx="3" fill="#0a0a0c"/>'
        for i in range(14)
    ) + f'''
      <!-- power / disc indicators -->
      <circle cx="0" cy="-150" r="6" fill="url(#orangeGrad)"/>
      <circle cx="0" cy="-120" r="6" fill="#9a98a3"/>
      <!-- usb ports -->
      <rect x="-32" y="150" width="24" height="10" rx="2" fill="#2a2a30"/>
      <rect x="8" y="150" width="24" height="10" rx="2" fill="#2a2a30"/>
    </g>
    <!-- controller -->
    <g transform="translate(560,420)">
      <rect x="-90" y="-30" width="180" height="80" rx="36" fill="#1c1c20" stroke="#2a2a30" stroke-width="3"/>
      <circle cx="-46" cy="6" r="16" fill="#101013" stroke="#2a2a30" stroke-width="2"/>
      <circle cx="46" cy="6" r="16" fill="#101013" stroke="#2a2a30" stroke-width="2"/>
      <circle cx="0" cy="6" r="10" fill="url(#orangeGrad)"/>
    </g>
  </g>'''
    return wrap(body + label('PlayStation 5 Console — Sealed', "GAMING"))


# ---------------------------------------------------------------- SNEAKER
def sneaker():
    body = f'''
  <g transform="translate(120,170)">
    <ellipse cx="290" cy="340" rx="280" ry="26" fill="#000" opacity="0.35"/>
    <!-- sole -->
    <path d="M30 300 C 40 360, 160 380, 320 372 C 470 366, 560 340, 575 300 C 580 280, 560 270, 520 272 L 80 272 C 45 272, 28 282, 30 300 Z"
          fill="#0a0a0c" stroke="url(#orangeGrad)" stroke-width="4"/>
    <!-- upper -->
    <path d="M40 270 C 30 200, 60 150, 130 120 C 210 86, 330 70, 430 100 C 500 122, 545 170, 560 230 C 568 256, 560 272, 520 272 L 80 272 C 50 272, 38 270, 40 270 Z"
          fill="#1c1c20" stroke="#2a2a30" stroke-width="4"/>
    <!-- swoosh-like stripe -->
    <path d="M90 240 C 180 210, 320 200, 470 230" fill="none" stroke="url(#orangeGrad)" stroke-width="22" stroke-linecap="round"/>
    <!-- laces -->
    ''' + "".join(
        f'<line x1="{160 + i*38}" y1="{150 + i*4}" x2="{200 + i*38}" y2="{120 + i*6}" stroke="#9a98a3" stroke-width="5" stroke-linecap="round"/>'
        for i in range(6)
    ) + f'''
    <path d="M150 230 C 220 130, 360 95, 470 145" fill="none" stroke="#2a2a30" stroke-width="3"/>
    <!-- ankle collar -->
    <path d="M430 100 C 470 80, 520 90, 545 130 L 560 200 C 540 175, 500 145, 450 130 Z" fill="#101013" stroke="#2a2a30" stroke-width="3"/>
    <!-- tongue -->
    <ellipse cx="330" cy="150" rx="60" ry="40" fill="#101013" stroke="url(#orangeGrad)" stroke-width="3" opacity="0.9"/>
  </g>'''
    return wrap(body + label("1985 Air Jordan 1 — Deadstock", "SNEAKERS"))


# ---------------------------------------------------------------- PAINTING
def painting():
    body = f'''
  <g>
    <!-- frame -->
    <rect x="160" y="70" width="480" height="380" fill="#1c1c20" stroke="#2a2a30" stroke-width="14"/>
    <!-- canvas -->
    <rect x="184" y="94" width="432" height="332" fill="#101013"/>
    <!-- abstract blooms -->
    <g opacity="0.95">
      <path d="M260 380 C 220 300, 300 230, 360 260 C 420 290, 380 380, 320 400 C 280 414, 270 400, 260 380 Z" fill="url(#orangeGrad)"/>
      <circle cx="430" cy="210" r="70" fill="#3ddc97" opacity="0.85"/>
      <circle cx="500" cy="300" r="46" fill="#ff8c2a" opacity="0.7"/>
      <path d="M300 150 C 360 110, 460 130, 480 190 C 360 200, 320 190, 300 150 Z" fill="#f2f0eb" opacity="0.18"/>
      <path d="M220 200 C 260 170, 320 190, 320 240 C 280 260, 220 250, 220 200 Z" fill="#ff4d4d" opacity="0.6"/>
      <circle cx="240" cy="320" r="18" fill="#f2f0eb" opacity="0.5"/>
      <circle cx="540" cy="160" r="14" fill="#f2f0eb" opacity="0.4"/>
    </g>
    <!-- brush texture lines -->
    <g stroke="#0a0a0c" stroke-width="3" opacity="0.25">
      {"".join(f'<path d="M{184+i*24} 94 L {184+i*24+40} 426" />' for i in range(0, 18))}
    </g>
    <!-- small plaque -->
    <rect x="380" y="466" width="140" height="26" rx="4" fill="#1c1c20" stroke="#2a2a30" stroke-width="2"/>
    <text x="450" y="484" fill="#9a98a3" font-size="13" text-anchor="middle" font-family="Inter, sans-serif">MIDNIGHT BLOOM</text>
  </g>'''
    return wrap(body + label("'Midnight Bloom' Canvas", "ART"))


# ---------------------------------------------------------------- LAPTOP (MacBook-like)
def laptop():
    body = f'''
  <g>
    <ellipse cx="400" cy="440" rx="260" ry="22" fill="#000" opacity="0.35"/>
    <!-- base -->
    <path d="M150 380 L 650 380 L 690 420 L 110 420 Z" fill="#1c1c20" stroke="#2a2a30" stroke-width="3"/>
    <rect x="350" y="380" width="100" height="8" fill="#0a0a0c"/>
    <!-- screen -->
    <g transform="translate(0,0)">
      <rect x="190" y="110" width="420" height="270" rx="14" fill="#1c1c20" stroke="#2a2a30" stroke-width="4"/>
      <rect x="206" y="126" width="388" height="238" rx="4" fill="#0a0a0c"/>
      <!-- camera -->
      <circle cx="400" cy="120" r="3" fill="#2a2a30"/>
      <!-- screen content -->
      <rect x="226" y="146" width="180" height="14" rx="3" fill="url(#orangeGrad)" opacity="0.85"/>
      <rect x="226" y="172" width="280" height="8" rx="3" fill="#2a2a30"/>
      <rect x="226" y="190" width="220" height="8" rx="3" fill="#2a2a30"/>
      <rect x="226" y="208" width="250" height="8" rx="3" fill="#2a2a30"/>
      <rect x="226" y="240" width="120" height="80" rx="6" fill="#17171b" stroke="url(#orangeGrad)" stroke-width="2"/>
      <rect x="360" y="240" width="216" height="80" rx="6" fill="#17171b" stroke="#2a2a30" stroke-width="2"/>
    </g>
    <!-- keyboard hint -->
    <rect x="230" y="392" width="340" height="14" rx="3" fill="#101013"/>
  </g>'''
    return wrap(body + label('MacBook Pro 14" M3 Pro', "ELECTRONICS"))


# ---------------------------------------------------------------- BASEBALL CARD
def card():
    body = f'''
  <g transform="translate(400,300) rotate(-6)">
    <rect x="-160" y="-220" width="320" height="440" rx="16" fill="#101013" stroke="url(#orangeGrad)" stroke-width="6"/>
    <rect x="-138" y="-198" width="276" height="320" rx="6" fill="#1c1c20" stroke="#2a2a30" stroke-width="2"/>
    <!-- player silhouette -->
    <g fill="#9a98a3" opacity="0.5">
      <circle cx="0" cy="-100" r="34"/>
      <path d="M-70 80 C -70 -10, 70 -10, 70 80 L 70 120 L -70 120 Z"/>
      <path d="M-20 30 L 40 -30 L 60 -10 L 0 50 Z" fill="url(#orangeGrad)" opacity="0.8"/>
    </g>
    <rect x="-138" y="98" width="276" height="40" fill="url(#orangeGrad)" opacity="0.9"/>
    <text x="0" y="126" fill="#101013" font-size="22" font-weight="700" text-anchor="middle" font-family="Space Grotesk, sans-serif">No. 7</text>
    <text x="0" y="-176" fill="#f2f0eb" font-size="20" font-weight="700" text-anchor="middle" font-family="Space Grotesk, sans-serif">TOPPS 1952</text>
    <rect x="-138" y="148" width="276" height="170" fill="#101013"/>
    {"".join(f'<line x1="-138" y1="{150+i*18}" x2="138" y2="{150+i*18}" stroke="#2a2a30" stroke-width="1"/>' for i in range(9))}
  </g>'''
    return wrap(body + label("1952 Topps Mantle Reprint", "COLLECTIBLES"))


# ---------------------------------------------------------------- LEATHER JACKET
def jacket():
    body = f'''
  <g transform="translate(400,300)">
    <!-- collar/shoulders -->
    <path d="M-170 -150 L -60 -210 L 0 -180 L 60 -210 L 170 -150 L 200 -40 L 150 220 L -150 220 L -200 -40 Z"
          fill="#1c1c20" stroke="#2a2a30" stroke-width="4"/>
    <!-- inner front -->
    <path d="M0 -180 L -40 220 L 40 220 Z" fill="#101013" opacity="0.7"/>
    <!-- collar -->
    <path d="M-60 -210 L 0 -150 L 60 -210 L 30 -160 L 0 -120 L -30 -160 Z" fill="#0a0a0c" stroke="url(#orangeGrad)" stroke-width="3"/>
    <!-- zipper -->
    <path d="M0 -150 L 10 220" stroke="url(#orangeGrad)" stroke-width="4" stroke-dasharray="2 6"/>
    <!-- sleeves -->
    <path d="M-170 -150 C -230 -90, -240 30, -210 120 L -150 100 C -170 20, -160 -70, -120 -130 Z" fill="#17171b" stroke="#2a2a30" stroke-width="3"/>
    <path d="M170 -150 C 230 -90, 240 30, 210 120 L 150 100 C 170 20, 160 -70, 120 -130 Z" fill="#17171b" stroke="#2a2a30" stroke-width="3"/>
    <!-- pockets -->
    <rect x="-150" y="40" width="80" height="30" rx="6" fill="none" stroke="#2a2a30" stroke-width="3"/>
    <rect x="70" y="40" width="80" height="30" rx="6" fill="none" stroke="#2a2a30" stroke-width="3"/>
    <!-- studs -->
    {"".join(f'<circle cx="{-150+i*8}" cy="-205" r="3" fill="url(#orangeGrad)"/>' for i in range(0,8))}
    {"".join(f'<circle cx="{80+i*8}" cy="-205" r="3" fill="url(#orangeGrad)"/>' for i in range(0,8))}
  </g>'''
    return wrap(body + label("Genuine Cowhide Leather Jacket", "FASHION"))


# ---------------------------------------------------------------- MOUNTAIN BIKE
def bike():
    body = f'''
  <g transform="translate(120,120)" stroke-linecap="round">
    <ellipse cx="280" cy="380" rx="320" ry="24" fill="#000" opacity="0.35"/>
    <!-- wheels -->
    <circle cx="120" cy="320" r="95" fill="none" stroke="#1c1c20" stroke-width="14"/>
    <circle cx="120" cy="320" r="95" fill="none" stroke="url(#orangeGrad)" stroke-width="3"/>
    <circle cx="440" cy="320" r="95" fill="none" stroke="#1c1c20" stroke-width="14"/>
    <circle cx="440" cy="320" r="95" fill="none" stroke="url(#orangeGrad)" stroke-width="3"/>
    ''' + "".join(
        f'<line x1="120" y1="320" x2="{120 + 90 * __import__("math").cos(__import__("math").radians(i*45))}" y2="{320 + 90 * __import__("math").sin(__import__("math").radians(i*45))}" stroke="#3a3a40" stroke-width="2"/>'
        f'<line x1="440" y1="320" x2="{440 + 90 * __import__("math").cos(__import__("math").radians(i*45+22))}" y2="{320 + 90 * __import__("math").sin(__import__("math").radians(i*45+22))}" stroke="#3a3a40" stroke-width="2"/>'
        for i in range(8)
    ) + f'''
    <circle cx="120" cy="320" r="8" fill="#9a98a3"/>
    <circle cx="440" cy="320" r="8" fill="#9a98a3"/>
    <!-- frame -->
    <path d="M120 320 L 260 150 L 360 150 L 440 320" fill="none" stroke="#1c1c20" stroke-width="16"/>
    <path d="M120 320 L 260 150 L 360 150 L 440 320" fill="none" stroke="url(#orangeGrad)" stroke-width="3"/>
    <path d="M260 150 L 230 320" fill="none" stroke="#1c1c20" stroke-width="14"/>
    <path d="M260 150 L 230 320" fill="none" stroke="#2a2a30" stroke-width="3"/>
    <!-- seat post + seat -->
    <line x1="300" y1="150" x2="280" y2="80" stroke="#1c1c20" stroke-width="12"/>
    <rect x="250" y="68" width="70" height="18" rx="9" fill="#1c1c20" stroke="url(#orangeGrad)" stroke-width="2"/>
    <!-- handlebar + fork -->
    <path d="M360 150 L 440 320" fill="none" stroke="#1c1c20" stroke-width="14"/>
    <line x1="360" y1="150" x2="420" y2="120" stroke="#1c1c20" stroke-width="12"/>
    <line x1="400" y1="110" x2="440" y2="130" stroke="#1c1c20" stroke-width="10"/>
    <!-- pedal/crank -->
    <circle cx="260" cy="320" r="22" fill="#101013" stroke="#2a2a30" stroke-width="4"/>
    <line x1="260" y1="320" x2="300" y2="350" stroke="url(#orangeGrad)" stroke-width="6"/>
  </g>'''
    return wrap(body + label("Full-Suspension Mountain Bike", "VEHICLES"))


GENERATORS = {
    "watch.svg": watch,
    "console.svg": console,
    "sneaker.svg": sneaker,
    "painting.svg": painting,
    "laptop.svg": laptop,
    "card.svg": card,
    "jacket.svg": jacket,
    "bike.svg": bike,
}

for fname, fn in GENERATORS.items():
    svg = fn()
    with open(os.path.join(OUT_DIR, fname), "w") as f:
        f.write(svg)
    print("wrote", fname)
