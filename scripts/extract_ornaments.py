from PIL import Image
import os

SRC = r"C:\xampp\htdocs\2027-matri\1000329544.png"
OUT = r"C:\xampp\htdocs\2027-matri\frontend\public"

im = Image.open(SRC).convert("RGB")
px = im.load()


def extract(name, box, erase=None):
    """Crop box; make maroon bg transparent via gold-line alpha mask."""
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    op = out.load()
    kept = 0
    for y in range(h):
        for x in range(w):
            if erase and x + x0 >= erase[0] and y + y0 >= erase[1]:
                continue
            r, g, b = px[x + x0, y + y0]
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if g > b + 18 and lum > 85:
                a = max(0.0, min(1.0, (lum - 85) / 85.0))
                op[x, y] = (r, g, b, int(a * 255))
                kept += 1
    # crop to content
    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    path = os.path.join(OUT, name)
    out.save(path)
    print(name, "box", box, "->", out.size, "kept", kept)


# Top-right mandala (clipped by screen edge in mock -> full in crop)
extract("orn-mandala.png", (1000, 46, 1199, 300))
# Bottom-left corner flourish
extract("orn-corner-bl.png", (178, 676, 380, 767))
# Bottom-right corner flourish
extract("orn-corner-br.png", (1060, 676, 1199, 767))
