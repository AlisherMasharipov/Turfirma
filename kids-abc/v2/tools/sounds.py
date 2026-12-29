"""Pick real recordings from ESC-50 (K. Piczak, CC BY-NC 3.0) for the game's sounds.

For each needed category the clips with the most continuous loud sound are chosen, the
loudest window is cut out, faded and loudness-normalised, and written as MP3 into a
JS bundle (snd.js) that works both on a website and from a local file.
Usage: python sounds.py ESC_PARQUET_DIR OUT_JS
"""
import base64, glob, io, json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf, pyarrow.parquet as pq

NEED = {  # category: (seconds to keep, variants)
 "dog": (1.6, 2), "cat": (1.8, 2), "cow": (2.2, 2), "pig": (1.8, 2), "sheep": (1.8, 2),
 "hen": (1.8, 2), "rooster": (2.6, 2), "frog": (1.8, 2), "insects": (2.0, 1), "crow": (1.8, 2),
 "chirping_birds": (2.2, 2), "crying_baby": (2.0, 1), "laughing": (2.0, 2), "clapping": (2.0, 1),
 "train": (2.5, 1), "airplane": (2.5, 1), "helicopter": (2.5, 1), "car_horn": (1.2, 2),
 "siren": (2.5, 1), "engine": (2.2, 1), "snoring": (2.5, 1), "drinking_sipping": (1.8, 1),
 "brushing_teeth": (2.0, 1), "rain": (2.5, 1), "sea_waves": (2.8, 1), "thunderstorm": (2.8, 1),
 "water_drops": (1.8, 1), "pouring_water": (2.0, 1), "clock_tick": (2.0, 1), "clock_alarm": (1.8, 1),
 "door_wood_knock": (1.5, 1), "crackling_fire": (2.2, 1), "wind": (2.5, 1), "footsteps": (2.0, 1),
 "sneezing": (1.2, 1), "fireworks": (2.0, 1), "vacuum_cleaner": (2.0, 1), "toilet_flush": (2.5, 1),
}


def activity(y, sr, win):
    """Best window start and a score: mean loudness in the window minus its unevenness."""
    hop = int(sr * 0.05)
    frames = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2) + 1e-12) for i in range(0, len(y) - hop, hop)])
    db = 20 * np.log10(frames + 1e-9)
    n = max(1, int(win / 0.05))
    if len(db) <= n:
        return 0, float(np.mean(db))
    cs = np.convolve(db, np.ones(n) / n, mode="valid")
    i = int(np.argmax(cs))
    seg = db[i:i + n]
    return i * hop, float(cs[i] - 0.15 * np.std(seg) + 6 * np.mean(seg > db.max() - 25))


def main(src, dest):
    rows = []
    for f in sorted(glob.glob(os.path.join(src, "*.parquet"))):
        t = pq.read_table(f, columns=["category", "filename", "audio"]).to_pylist()
        rows += [r for r in t if r["category"] in NEED]
    out = {}
    for cat, (secs, k) in NEED.items():
        cands = []
        for r in rows:
            if r["category"] != cat:
                continue
            y, sr = sf.read(io.BytesIO(r["audio"]["bytes"]), dtype="float32")
            if y.ndim > 1:
                y = y.mean(1)
            st, sc = activity(y, sr, secs)
            cands.append((sc, r["filename"], y[st:st + int(secs * sr)], sr))
        cands.sort(key=lambda c: -c[0])
        clips = []
        for sc, fn, seg, sr in cands[:k]:
            with tempfile.TemporaryDirectory() as d:
                w, m = os.path.join(d, "a.wav"), os.path.join(d, "a.mp3")
                sf.write(w, seg, sr)
                fo = max(0.05, secs - 0.25)
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", w, "-af",
                                f"afade=t=in:d=0.04,afade=t=out:st={fo}:d=0.25,loudnorm=I=-18:TP=-2",
                                "-ac", "1", "-ar", "32000", "-c:a", "libmp3lame", "-b:a", "56k", m], check=True)
                clips.append(base64.b64encode(open(m, "rb").read()).decode())
            print(cat, fn, round(sc, 1))
        out[cat] = clips
    with open(dest, "w") as f:
        f.write("(window.__SND=window.__SND||{}).all=")
        json.dump(out, f, separators=(",", ":"))
        f.write(";\n")
    print("wrote", dest, os.path.getsize(dest))


if __name__ == "__main__":
    main(*sys.argv[1:3])
