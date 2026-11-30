"""
Rebuilds the favicon and app icons from the full Fillox logo (owner 2026-11-30: "favicon skal
være det fulde logo"): the logo in offwhite on a bordeaux tile, 90% of the tile wide.

  app/icon.png        512 x 512, rounded tile (also the manifest icon)
  app/apple-icon.png  180 x 180, full square (iOS rounds the corners itself)
  app/favicon.ico     16 / 32 / 48, rounded tile

Run from the repo root with Python 3 and Pillow (pip install Pillow):

  python3 scripts/make-icons.py

Run it again when public/brand/fillox-logo-bordeaux.png or the colours below change
(config/site.ts → the logo colour; app/globals.css → the page colour).
"""

from PIL import Image, ImageDraw

LOGO = "public/brand/fillox-logo-bordeaux.png"  # only its alpha channel (the shape) is used
TILE = (0x6A, 0x24, 0x2F)  # the logo colour #6A242F
MARK = (0xFA, 0xFA, 0xF8)  # the page / header colour #FAFAF8
WIDTH = 0.9  # logo width as a share of the tile
RADIUS = 0.215  # corner radius as a share of the tile (the former icon's corners)

source = Image.open(LOGO).convert("RGBA")
logo = Image.new("RGBA", source.size, MARK + (0,))
logo.putalpha(source.getchannel("A"))


def tile(size: int, rounded: bool) -> Image.Image:
    """Draws at 4x and averages every 4 x 4 block down to one pixel (`reduce`), so the edges and
    the thin "OX" outline stay smooth. A Lanczos downscale left a dark ring around the letters and
    turned the offwhite into pure white at 180 and 48px."""
    big = size * 4
    im = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    if rounded:
        draw.rounded_rectangle([0, 0, big - 1, big - 1], radius=int(big * RADIUS), fill=TILE + (255,))
    else:
        draw.rectangle([0, 0, big - 1, big - 1], fill=TILE + (255,))
    w = int(big * WIDTH)
    h = round(w * logo.height / logo.width)
    im.alpha_composite(logo.resize((w, h), Image.LANCZOS), ((big - w) // 2, (big - h) // 2))
    return im.reduce(4)


tile(512, True).save("app/icon.png", optimize=True)
tile(180, False).save("app/apple-icon.png", optimize=True)
tile(48, True).save(
    "app/favicon.ico",
    sizes=[(16, 16), (32, 32), (48, 48)],
    append_images=[tile(16, True), tile(32, True)],
)
print("app/icon.png, app/apple-icon.png, app/favicon.ico written")
