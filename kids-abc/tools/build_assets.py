"""Pack catalog + pictures for the game.

cards.js        window.__CARDS = {cats:[...], cards:[...]}
img-<cat>.js    window.__IMG[<cat>] = {<card id>: [webp base64, ...]}
Usage: python build_assets.py IMG_DIR OUT_DIR
"""
import base64, io, json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from catalog import CATS, parse

SIZE, Q = 416, 72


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
    for cat, d in have.items():
        with open(os.path.join(out, f"img-{cat}.js"), "w") as f:
            f.write(f"(window.__IMG=window.__IMG||{{}})[{json.dumps(cat)}]=")
            json.dump(d, f, separators=(",", ":"))
            f.write(";\n")
        print(cat, len(d), os.path.getsize(os.path.join(out, f"img-{cat}.js")))
    print("cards", len(meta["cards"]))


if __name__ == "__main__":
    main(*sys.argv[1:3])
