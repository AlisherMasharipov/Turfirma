"""Contact sheet showing pictures as the game will (objects auto-cropped).
Usage: python sheet2.py IMG_DIR OUT.png cat1 [cat2 ...]"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from build_assets import autocrop
from catalog import CATS, parse
src, out, *cats = sys.argv[1:]
style = {c[0]: c[3] for c in CATS}
cells = [(c, k) for c in parse() if c["cat"] in cats for k in range(2) if os.path.exists(os.path.join(src, f"{c['id']}_{k}.png"))]
T, cols = 130, 10
sheet = Image.new("RGB", (cols * T, ((len(cells) + cols - 1) // cols) * (T + 14)), "white"); d = ImageDraw.Draw(sheet)
for n, (c, k) in enumerate(cells):
    im = Image.open(os.path.join(src, f"{c['id']}_{k}.png")).convert("RGB")
    if style[c["cat"]] == "object" and not c.get("scene"): im = autocrop(im)
    x, y = (n % cols) * T, (n // cols) * (T + 14)
    sheet.paste(im.resize((T, T)), (x, y)); d.text((x + 2, y + T), f"{c['id']}_{k}", fill="black")
sheet.save(out); print(len(cells))
