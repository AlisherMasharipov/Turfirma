"""Generate realistic card pictures locally (sd-turbo on CPU) and keep the best ones.

For every card: N candidates with different seeds -> CLIP scores each against the card's
subject -> the best KEEP images are saved as out/<id>_<k>.png.  Resumable: finished cards
are skipped.  Usage: python gen_images.py MODEL_DIR CLIP_DIR OUT_DIR [ids...]
"""
import json, os, sys, time
import torch
from diffusers import AutoPipelineForText2Image
from transformers import CLIPModel, CLIPProcessor
sys.path.insert(0, os.path.dirname(__file__))
from catalog import parse

N, KEEP = int(os.environ.get("N", 3)), 2
model_dir, clip_dir, out = sys.argv[1:4]
only = set(sys.argv[4:])
os.makedirs(out, exist_ok=True)
torch.set_num_threads(os.cpu_count())

pipe = AutoPipelineForText2Image.from_pretrained(model_dir, variant="fp16", torch_dtype=torch.float32, use_safetensors=True)
pipe.set_progress_bar_config(disable=True)
clip = CLIPModel.from_pretrained(clip_dir, use_safetensors=True).eval()
proc = CLIPProcessor.from_pretrained(clip_dir)
scores_path = os.path.join(out, "scores.json")
scores = json.load(open(scores_path)) if os.path.exists(scores_path) else {}

for c in parse():
    if only and c["id"] not in only:
        continue
    if not only and all(os.path.exists(os.path.join(out, f"{c['id']}_{k}.png")) for k in range(KEEP)):
        continue
    t = time.time()
    base = int(scores.get(c["id"], {}).get("seed", 0)) + (100 if only else 0)
    ims = []
    for s in range(N):
        g = torch.Generator().manual_seed(base + 11 * s + 1)
        ims.append(pipe(prompt=c["prompt"], num_inference_steps=2, guidance_scale=0.0,
                        width=512, height=512, generator=g).images[0])
    with torch.no_grad():
        x = proc(text=[f"a photo of {c['subj']}"], images=ims, return_tensors="pt", padding=True)
        sc = clip(**x).logits_per_image[:, 0].tolist()
    order = sorted(range(N), key=lambda i: -sc[i])
    for k, i in enumerate(order[:KEEP]):
        ims[i].save(os.path.join(out, f"{c['id']}_{k}.png"))
    scores[c["id"]] = {"seed": base, "scores": [round(sc[i], 2) for i in order]}
    json.dump(scores, open(scores_path, "w"), indent=0)
    print(c["id"], [round(sc[i], 1) for i in order], round(time.time() - t, 1), flush=True)
print("DONE", flush=True)
