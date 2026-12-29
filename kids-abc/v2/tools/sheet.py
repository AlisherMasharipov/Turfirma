"""Contact sheet of generated pictures for visual review.
Usage: python sheet.py IMG_DIR OUT.png id1 id2 ...   (or a category name with --cat)"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from catalog import parse

src, out, *ids = sys.argv[1:]
if ids and ids[0] == "--cat":
    ids = [c["id"] for c in parse() if c["cat"] in ids[1:]]
T, cols = 150, 8
cells = [(i, k) for i in ids for k in range(2) if os.path.exists(os.path.join(src, f"{i}_{k}.png"))]
rows = (len(cells) + cols - 1) // cols
sheet = Image.new("RGB", (cols * T, rows * (T + 16)), "white")
d = ImageDraw.Draw(sheet)
for n, (i, k) in enumerate(cells):
    x, y = (n % cols) * T, (n // cols) * (T + 16)
    sheet.paste(Image.open(os.path.join(src, f"{i}_{k}.png")).resize((T, T)), (x, y))
    d.text((x + 3, y + T + 2), f"{i}_{k}", fill="black")
sheet.save(out)
print(len(cells))
