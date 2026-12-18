"""Draws the AluMate app icon and writes every size the Android and iOS projects need.

Run from the project root:  python3 tools/app-icon/generate.py
One geometry (a 108-unit square, like Android's adaptive icon) feeds the PNGs, the Android
vector drawables and assets/brand/app-icon.svg, so they always match.
"""
import json
import os
from PIL import Image, ImageDraw

NAVY = '#12304A'
TEAL = '#0D9488'
TEAL_LIGHT = '#2DD4BF'
WHITE = '#FFFFFF'

# The letter A, built like an aluminium frame: two legs and a crossbar, with the triangle
# between them filled teal like a pane of glass. A measuring arrow runs underneath.
# Everything sits inside the 66-unit safe circle of the adaptive icon (centre 54,54).
LEFT_LEG = [(50, 22), (58, 22), (38, 74), (30, 74)]
RIGHT_LEG = [(50, 22), (58, 22), (78, 74), (70, 74)]
CROSSBAR = [(38, 56), (70, 56), (70, 62), (38, 62)]
GLASS = [(54, 31), (64.6, 56), (43.4, 56)]          # drawn first; the legs overlap its edges
H = 1.3                                              # half thickness of the measuring line
DIM_Y = 83.0
MEASURE = [
    [(34, DIM_Y - H), (74, DIM_Y - H), (74, DIM_Y + H), (34, DIM_Y + H)],       # the line
    [(29, DIM_Y), (36.5, DIM_Y - 4), (36.5, DIM_Y + 4)],                        # left arrowhead
    [(79, DIM_Y), (71.5, DIM_Y - 4), (71.5, DIM_Y + 4)],                        # right arrowhead
]

MULLION = [(53.1, 31), (54.9, 31), (54.9, 56), (53.1, 56)]  # splits the glass into two panes

# (polygon, colour, colour_in_one_colour_icon or None to leave it out)
SHAPES = [(GLASS, TEAL, None)]
SHAPES += [(pts, WHITE, 'mono') for pts in (LEFT_LEG, RIGHT_LEG, CROSSBAR, MULLION)]
SHAPES += [(pts, TEAL_LIGHT, 'mono') for pts in MEASURE]


def poly_path(pts):
    return 'M' + ' L'.join(f'{x:g},{y:g}' for x, y in pts) + ' Z'


# ---------- PNG drawing ----------
SS = 4  # supersampling


def draw_icon(px, shape, crop=(14.0, 14.0, 94.0, 94.0)):
    """shape: 'square' (full bleed), 'rounded' or 'circle'. crop = the part of the 108 grid to show."""
    big = px * SS
    cx0, cy0, cx1, cy1 = crop
    k = big / (cx1 - cx0)
    img = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    mask = Image.new('L', (big, big), 0)
    md = ImageDraw.Draw(mask)
    if shape == 'circle':
        md.ellipse((0, 0, big - 1, big - 1), fill=255)
    elif shape == 'rounded':
        md.rounded_rectangle((0, 0, big - 1, big - 1), radius=int(big * 0.22), fill=255)
    else:
        md.rectangle((0, 0, big, big), fill=255)
    img.paste(Image.new('RGBA', (big, big), NAVY), (0, 0), mask)
    d = ImageDraw.Draw(img)
    for pts, colour, _ in SHAPES:
        d.polygon([((x - cx0) * k, (y - cy0) * k) for x, y in pts], fill=colour)
    return img.resize((px, px), Image.LANCZOS)


# ---------- vector / svg ----------
def svg(with_background=True):
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="512" height="512">']
    if with_background:
        parts.append(f'<rect width="108" height="108" fill="{NAVY}"/>')
    for pts, colour, _ in SHAPES:
        parts.append(f'<path d="{poly_path(pts)}" fill="{colour}"/>')
    parts.append('</svg>')
    return '\n'.join(parts) + '\n'


# Launchers mask the adaptive icon and some trim well inside the official 66-unit safe zone,
# so the artwork is shrunk about the centre to leave a comfortable margin.
ADAPTIVE_SCALE = 0.74


def vector_xml(monochrome=False):
    out = ['<vector xmlns:android="http://schemas.android.com/apk/res/android"',
           '    android:width="108dp" android:height="108dp"',
           '    android:viewportWidth="108" android:viewportHeight="108">',
           f'    <group android:scaleX="{ADAPTIVE_SCALE}" android:scaleY="{ADAPTIVE_SCALE}"'
           '\n        android:pivotX="54" android:pivotY="54">']
    for pts, colour, mono in SHAPES:
        if monochrome and mono is None:
            continue
        fill = '#FF000000' if monochrome else colour
        out.append(f'    <path\n        android:fillColor="{fill}"\n        android:pathData="{poly_path(pts)}" />')
    out.append('    </group>')
    out.append('</vector>')
    return '\n'.join(out) + '\n'


def write(path, content, mode='w'):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, mode) as f:
        f.write(content)


def main():
    res = 'android/app/src/main/res'
    # legacy launcher icons (Android 7.x and any launcher that ignores the adaptive icon)
    for folder, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
        draw_icon(px, 'rounded').save(f'{res}/mipmap-{folder}/ic_launcher.png')
        draw_icon(px, 'circle').save(f'{res}/mipmap-{folder}/ic_launcher_round.png')
    # adaptive icon (Android 8+) and themed icon (Android 13+)
    write(f'{res}/drawable/ic_launcher_foreground.xml', vector_xml())
    write(f'{res}/drawable/ic_launcher_monochrome.xml', vector_xml(monochrome=True))
    write(f'{res}/values/ic_launcher_background.xml',
          f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">{NAVY}</color>\n</resources>\n')
    adaptive = ('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
                '    <background android:drawable="@color/ic_launcher_background" />\n'
                '    <foreground android:drawable="@drawable/ic_launcher_foreground" />\n'
                '    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />\n</adaptive-icon>\n')
    write(f'{res}/mipmap-anydpi-v26/ic_launcher.xml', adaptive)
    write(f'{res}/mipmap-anydpi-v26/ic_launcher_round.xml', adaptive)
    # store listing + source
    draw_icon(512, 'square').save('assets/brand/app-icon-512.png')
    write('assets/brand/app-icon.svg', svg())
    # iOS: square, no transparency (the system rounds the corners)
    ios = 'ios/AluMate/Images.xcassets/AppIcon.appiconset'
    images = []
    for idiom, size, scale in (('iphone', 20, 2), ('iphone', 20, 3), ('iphone', 29, 2), ('iphone', 29, 3),
                               ('iphone', 40, 2), ('iphone', 40, 3), ('iphone', 60, 2), ('iphone', 60, 3)):
        px = size * scale
        name = f'icon-{size}@{scale}x.png'
        draw_icon(px, 'square').convert('RGB').save(f'{ios}/{name}')
        images.append({'filename': name, 'idiom': idiom, 'scale': f'{scale}x', 'size': f'{size}x{size}'})
    draw_icon(1024, 'square').convert('RGB').save(f'{ios}/icon-1024.png')
    images.append({'filename': 'icon-1024.png', 'idiom': 'ios-marketing', 'scale': '1x', 'size': '1024x1024'})
    write(f'{ios}/Contents.json', json.dumps({'images': images, 'info': {'author': 'xcode', 'version': 1}}, indent=2) + '\n')
    print('icons written')


if __name__ == '__main__':
    main()
