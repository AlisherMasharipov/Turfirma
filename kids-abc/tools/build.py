"""Assemble the game.

  python tools/build.py IMG_DIR SND_JS ARTIFACT_OUT
writes kids-abc/index.html (+ cards, img-*.js, snd.js) for the website / local file, and
ARTIFACT_OUT (same page without the <html>/<head> wrapper) for claude.ai artifacts.
"""
import os, shutil, subprocess, sys

ROOT = os.environ.get("KIDS_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEAD = """<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#eef6f1">
"""


def main(img_dir, snd_js, artifact_out):
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "build_assets.py"), img_dir, ROOT], check=True)
    if os.path.abspath(snd_js) != os.path.join(ROOT, "snd.js"):
        shutil.copy(snd_js, os.path.join(ROOT, "snd.js"))
    page = open(os.path.join(ROOT, "src", "page.html"), encoding="utf8").read()
    cards = open(os.path.join(ROOT, "cards.js"), encoding="utf8").read().replace("</", "<\\/")
    cards += open(os.path.join(ROOT, "covers.js"), encoding="utf8").read()
    os.remove(os.path.join(ROOT, "covers.js"))
    js = "\n".join(open(os.path.join(ROOT, "src", f"app{i}.js"), encoding="utf8").read() for i in range(1, 5))
    body = f"{page}\n<script>\n{cards}</script>\n<script>\n(() => {{\n{js}\n}})();\n</script>\n"
    open(os.path.join(ROOT, "index.html"), "w", encoding="utf8").write(HEAD + body + "</html>\n")
    open(artifact_out, "w", encoding="utf8").write(body)
    print("built", os.path.getsize(os.path.join(ROOT, "index.html")))


if __name__ == "__main__":
    main(*sys.argv[1:4])
