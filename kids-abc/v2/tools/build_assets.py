"""Pack catalog + pictures for the game.

cards.js        window.__CARDS = {cats:[...], cards:[...]}
img-<cat>.js    window.__IMG[<cat>] = {<card id>: [webp base64, ...]}
Usage: python build_assets.py IMG_DIR OUT_DIR
"""
import base64, io, json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from catalog import CATS, parse
import numpy as np

SIZE, Q = 384, 70
COVER_IDS = ["cat", "cow", "a_catsleep", "ball", "apple", "dog", "teddy", "a_boyjump", "strawberry", "red", "banana", "pear"]


def autocrop(im):
    """Objects on a plain grey table: find the object (coloured or dark pixels), crop around it with
    a margin, and whiten the background (smooth surface fitted to everything that is not the object)."""
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    mx, mn = a.max(2), a.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    mask = (sat > .24) | (mx < 90)
    if mask.mean() < .004 or mask.mean() > .8:
        return im
    ys, xs = np.nonzero(mask)
    x0, x1 = np.percentile(xs, [.5, 99.5]); y0, y1 = np.percentile(ys, [.5, 99.5])
    side = max(x1 - x0, y1 - y0) * 1.28
    if side > 0.97 * w:
        return im
    side = int(max(side, 0.4 * w))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    yy, xx = np.mgrid[0:h, 0:w]
    X, Y = xx / w - .5, yy / h - .5
    basis = np.stack([np.ones_like(X), X, Y, X * X, Y * Y, X * Y], -1)
    bgm = ~mask
    sel = bgm & ((xx + yy) % 7 == 0)
    coef, *_ = np.linalg.lstsq(basis[sel], a[sel], rcond=None)
    bg = np.clip(basis @ coef, 60, 255)
    white = np.clip(a * (248.0 / bg), 0, 255)
    o = side
    big = np.full((h + 2 * o, w + 2 * o, 3), 248, np.float32)
    big[o:o + h, o:o + w] = white
    left, top = int(cx - side / 2) + o, int(cy - side / 2) + o
    return Image.fromarray(big[top:top + side, left:left + side].astype(np.uint8))


def main(src, out):
    os.makedirs(out, exist_ok=True)
    cards = parse()
    style = {c[0]: c[3] for c in CATS}
    BYID = {c["id"]: c for c in cards}
    have = {}
    for c in cards:
        imgs = []
        for k in range(4):
            p = os.path.join(src, f"{c['id']}_{k}.png")
            if not os.path.exists(p):
                continue
            im = Image.open(p).convert("RGB")
            if style.get(c["cat"]) == "object" and not c.get("scene"):
                im = autocrop(im)
            im = im.resize((SIZE, SIZE), Image.LANCZOS)
            b = io.BytesIO()
            im.save(b, "WEBP", quality=Q, method=6)
            imgs.append(base64.b64encode(b.getvalue()).decode())
        if imgs:
            have.setdefault(c["cat"], {})[c["id"]] = imgs
    meta = {
        "cats": [dict(id=i, ru=r, tj=t) for i, r, t, _ in CATS],
        "cards": [{k: c[k] for k in ("id", "cat", "ru", "tj", "snd", "ono_ru", "ono_tj")} for c in cards
                  if c["id"] in have.get(c["cat"], {})],
    }
    with open(os.path.join(out, "cards.js"), "w") as f:
        f.write("window.__CARDS=")
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    # small cover thumbnails for home / category tiles, inlined into the page
    covers = {}
    want = COVER_IDS + [next(c["id"] for c in cards if c["cat"] == cat and c["id"] in have.get(cat, {})) for cat in have]
    for cid in dict.fromkeys(want):
        p = os.path.join(src, f"{cid}_0.png")
        if os.path.exists(p):
            im = Image.open(p).convert("RGB")
            if style.get(BYID[cid]["cat"]) == "object":
                im = autocrop(im)
            im = im.resize((200, 200), Image.LANCZOS)
            b = io.BytesIO(); im.save(b, "WEBP", quality=62, method=6)
            covers[cid] = base64.b64encode(b.getvalue()).decode()
    with open(os.path.join(out, "covers.js"), "w") as f:
        f.write("window.__COVERS=")
        json.dump(covers, f, separators=(",", ":"))
        f.write(";\n")
    for cat, d in have.items():
        with open(os.path.join(out, f"img-{cat}.js"), "w") as f:
            f.write(f"(window.__IMG=window.__IMG||{{}})[{json.dumps(cat)}]=")
            json.dump(d, f, separators=(",", ":"))
            f.write(";\n")
        print(cat, len(d), os.path.getsize(os.path.join(out, f"img-{cat}.js")))
    print("cards", len(meta["cards"]))


if __name__ == "__main__":
    main(*sys.argv[1:3])
