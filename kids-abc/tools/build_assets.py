"""Pack catalog + pictures for the game.

cards.js        window.__CARDS = {cats:[...], cards:[...]}
img-<cat>.js    window.__IMG[<cat>] = {<card id>: [webp base64, ...]}
Usage: python build_assets.py IMG_DIR OUT_DIR
"""
import base64, io, json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from catalog import CATS, parse

SIZE, Q = 384, 70
COVER_IDS = ["cat", "cow", "a_catsleep", "ball", "apple", "dog", "teddy", "a_boyjump", "strawberry", "red", "banana", "pear"]


def main(src, out):
    os.makedirs(out, exist_ok=True)
    cards = parse()
    have = {}
    for c in cards:
        imgs = []
        for k in range(4):
            p = os.path.join(src, f"{c['id']}_{k}.png")
            if not os.path.exists(p):
                continue
            im = Image.open(p).convert("RGB").resize((SIZE, SIZE), Image.LANCZOS)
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
            im = Image.open(p).convert("RGB").resize((200, 200), Image.LANCZOS)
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
