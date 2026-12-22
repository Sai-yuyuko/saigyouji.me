"""Run with VRC-Darkroom's Python. Pass a reviewed JSON list as in vrc-roll-01.json.
Local exports stay in .wrangler/vrc. Add --bucket NAME to upload and publish data.
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / ".wrangler/vrc"
DATA = ROOT / "darkroom-data.js"
PREFIX = "window.DARKROOM_DATA = "
CDN = "https://img.saigyouji.me/vrc/"
WORLD_ID = re.compile(r"wrld_[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}")
NAME = re.compile(r"VRChat_(\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d\.\d{3})_(\d+)x(\d+)(?:_(wrld_[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}))?(?:_(\w+))?\.png")


def encode(image, key, width, quality):
    copy = image.convert("RGB")
    copy.thumbnail((width, width), Image.Resampling.LANCZOS)
    copy.info.clear()
    tmp = OUT / (key + ".webp")
    copy.save(tmp, quality=quality, method=5)
    with Image.open(tmp) as check:
        check.load()
        if check.size != copy.size or {"exif", "xmp", "icc_profile"} & check.info.keys():
            raise ValueError(tmp)
    digest = hashlib.sha256(tmp.read_bytes()).hexdigest()[:12]
    dest = OUT / f"{key}-{digest}.webp"
    tmp.replace(dest)
    return dest.name


def develop(item, source):
    from vrc_darkroom.engine import ImageOptimizer, OptimizerConfig, PRESET_DISPLAY_LABELS
    path, = source.glob("VRChat_" + item["stamp"] + "_*.png")
    stamp, w, h, world_id, suffix = NAME.fullmatch(path.name).groups()
    date = datetime.strptime(stamp, "%Y-%m-%d_%H-%M-%S.%f")
    key = date.strftime("%Y%m%d-%H%M%S") + stamp[-3:]
    with Image.open(path) as original:
        if "Description" in original.text:
            world = json.loads(original.text["Description"])["world"]
            if world.get("id", world_id) != world_id or not world["name"].strip():
                raise ValueError(f"Check VRCX world in {path}")
            world_name = world["name"]
        else:
            world_id = world_id or item.get("worldId", "")
            world_name = (item.get("world") or "").strip()
            if not WORLD_ID.fullmatch(world_id) or not world_name:
                raise ValueError(f"Missing world/worldId for non-VRCX photo {path}")
        if original.size != (int(w), int(h)) or int(w)*9 != int(h)*16:
            raise ValueError(path)
        style = item.get("preset") or suffix
        preset = PRESET_DISPLAY_LABELS[style]
        optimizer = ImageOptimizer(OptimizerConfig(style=style, frame_style="none", preserve_metadata=False))
        photo = optimizer.apply(original).convert("RGB")
        colors = photo.resize((160, 90)).quantize(5).convert("RGB").getcolors()
        palette = ["#%02x%02x%02x" % rgb for _, rgb in sorted(colors, reverse=True)]
        row = dict(id=key, world=world_name, worldId=world_id, preset=preset,
                   time=date.strftime("%Y.%m.%d %H:%M"), width=int(w), height=int(h),
                   mood=item["mood"], note=item["note"], palette=palette,
                   full=encode(photo, key, int(w), 93), thumb=encode(photo, key+"-sm", 960, 84))
        if item.get("raw"):
            row["raw"] = encode(original, key+"-raw", int(w), 88)
        print(key, row["world"], preset, flush=True)
        return row


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("--source", type=Path, help="Override Pictures/VRChat/YYYY-MM")
    parser.add_argument("--engine", type=Path, default=Path("E:/VRC-Darkroom"))
    parser.add_argument("--bucket")
    parser.add_argument("--reuse", action="store_true", help="Use previously reviewed local exports")
    args = parser.parse_args()
    sys.path.insert(0, str(args.engine))
    OUT.mkdir(parents=True, exist_ok=True)
    plan = args.plan.read_bytes()
    cache = OUT / (hashlib.sha256(plan).hexdigest() + ".json")
    if args.reuse:
        rows = json.loads(cache.read_text("utf8"))
    else:
        rows = [develop(item, args.source or Path.home() / "Pictures/VRChat" / item["stamp"][:7])
                for item in json.loads(plan)]
        cache.write_text(json.dumps(rows, ensure_ascii=False), "utf8")
    if not args.bucket:
        print(cache)
        return
    if not re.fullmatch("[a-z0-9-]+", args.bucket):
        parser.error("Invalid bucket")
    existing = json.loads(DATA.read_text("utf8").removeprefix(PREFIX).rstrip(";\n"))
    merged = {row["id"]: row for row in existing}
    for row in rows:
        public = row.copy()
        for field in ("full", "thumb", "raw"):
            if field in row:
                public[field] = CDN + row[field]
        merged[row["id"]] = public

    def upload(name):
        path = OUT / name
        digest = hashlib.sha256(path.read_bytes()).hexdigest()[:12]
        if not re.fullmatch(r"[0-9-]+(?:sm-|raw-)?" + digest + r"\.webp", name):
            raise ValueError(name)
        subprocess.run(["npx.cmd" if os.name == "nt" else "npx", "--no-install",
                        "wrangler@4.176.0", "r2", "object", "put", args.bucket+"/vrc/"+name,
                        "--file", str(path), "--content-type", "image/webp",
                        "--cache-control", "public,max-age=31536000,immutable", "--remote"], check=True)

    with ThreadPoolExecutor(3) as pool:
        list(pool.map(upload, [r[k] for r in rows for k in ("full", "thumb", "raw") if k in r]))
    tmp = OUT / DATA.name
    tmp.write_text(PREFIX + json.dumps(list(merged.values()), ensure_ascii=False, indent=2) + ";\n", "utf8")
    tmp.replace(DATA)


if __name__ == "__main__":
    main()
