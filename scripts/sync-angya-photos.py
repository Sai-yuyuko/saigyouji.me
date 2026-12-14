#!/usr/bin/env python3
"""
Sync Nationwide Angya travel photos from Google Drive Inbox to saigyouji.me.

Pipeline for each image in G:\\My Drive\\05_Angya_Inbox\\<prefecture>\\:
  1. Resolve prefecture code (1..47) and canonical lowercase ASCII slug.
  2. Apply EXIF orientation to pixels FIRST (ImageOps.exif_transpose).
  3. Resize to web-friendly dimensions (main <= 1600px, thumb <= 480px) and
     export clean WebP files with ALL metadata (EXIF, GPS, XMP, ICC) stripped.
  4. Verify every written WebP file has zero EXIF/XMP RIFF chunks and empty
     Pillow EXIF metadata; abort on any privacy verification failure.
  5. Save under assets/travel/<slug>/<slug>-NN.webp (+ -thumb.webp) using
     strictly lowercase ASCII names (never preserving IMG_*/DSC_* originals).
  6. Update travel-data.js `photos` entries for existing visited prefectures.
  7. Move processed originals to G:\\My Drive\\05_Angya_Done\\<prefecture>\\.

This script NEVER runs `git commit` or `git push`; always visually inspect
the processed photos for privacy (faces, license plates, addresses, tickets)
before publishing.
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import struct
import subprocess
import sys
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

try:
    import pillow_heif  # type: ignore

    pillow_heif.register_heif_opener()
    HEIF_SUPPORTED = True
except ImportError:
    HEIF_SUPPORTED = False

DEFAULT_INBOX = Path(r"G:\My Drive\05_Angya_Inbox")
DEFAULT_DONE = Path(r"G:\My Drive\05_Angya_Done")
DEFAULT_URL_PREFIX = "https://img.saigyouji.me/travel"
REPO_ROOT = Path(__file__).resolve().parent.parent
ASSETS_TRAVEL = REPO_ROOT / "assets" / "travel"
TRAVEL_DATA_JS = REPO_ROOT / "travel-data.js"

MAIN_MAX_EDGE = 1600
THUMB_MAX_EDGE = 600
MAIN_QUALITY = 82
THUMB_QUALITY = 80

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}
if HEIF_SUPPORTED:
    SUPPORTED_EXTS.update({".heic", ".heif"})

# JIS X 0401 prefecture code -> (canonical lowercase ASCII slug, aliases)
PREFECTURES: Dict[int, Tuple[str, Tuple[str, ...]]] = {
    1: ("hokkaido", ("北海道",)),
    2: ("aomori", ("青森", "青森县", "青森県")),
    3: ("iwate", ("岩手", "岩手县", "岩手県")),
    4: ("miyagi", ("宫城", "宫城县", "宮城", "宮城県")),
    5: ("akita", ("秋田", "秋田县", "秋田県")),
    6: ("yamagata", ("山形", "山形县", "山形県")),
    7: ("fukushima", ("福岛", "福岛县", "福島", "福島県")),
    8: ("ibaraki", ("茨城", "茨城县", "茨城県")),
    9: ("tochigi", ("栃木", "栃木县", "栃木県")),
    10: ("gunma", ("群马", "群马县", "群馬", "群馬県")),
    11: ("saitama", ("埼玉", "埼玉县", "埼玉県")),
    12: ("chiba", ("千叶", "千叶县", "千葉", "千葉県")),
    13: ("tokyo", ("东京", "东京都", "東京", "東京都")),
    14: ("kanagawa", ("神奈川", "神奈川县", "神奈川県")),
    15: ("niigata", ("新泻", "新潟", "新泻县", "新潟県")),
    16: ("toyama", ("富山", "富山县", "富山県")),
    17: ("ishikawa", ("石川", "石川县", "石川県")),
    18: ("fukui", ("福井", "福井县", "福井県")),
    19: ("yamanashi", ("山梨", "山梨县", "山梨県")),
    20: ("nagano", ("长野", "长野县", "長野", "長野県")),
    21: ("gifu", ("岐阜", "岐阜县", "岐阜県")),
    22: ("shizuoka", ("静冈", "静冈县", "静岡", "静岡県")),
    23: ("aichi", ("爱知", "爱知县", "愛知", "愛知県")),
    24: ("mie", ("三重", "三重县", "三重県")),
    25: ("shiga", ("滋贺", "滋贺县", "滋賀", "滋賀県")),
    26: ("kyoto", ("京都", "京都府")),
    27: ("osaka", ("大阪", "大阪府")),
    28: ("hyogo", ("兵库", "兵库县", "兵庫", "兵庫県")),
    29: ("nara", ("奈良", "奈良县", "奈良県")),
    30: ("wakayama", ("和歌山", "和歌山县", "和歌山県")),
    31: ("tottori", ("鸟取", "鸟取县", "鳥取", "鳥取県")),
    32: ("shimane", ("岛根", "岛根县", "島根", "島根県")),
    33: ("okayama", ("冈山", "冈山县", "岡山", "岡山県")),
    34: ("hiroshima", ("广岛", "广岛县", "広島", "広島県")),
    35: ("yamaguchi", ("山口", "山口县", "山口県")),
    36: ("tokushima", ("德岛", "德岛县", "徳島", "徳島県")),
    37: ("kagawa", ("香川", "香川县", "香川県")),
    38: ("ehime", ("爱媛", "爱媛县", "愛媛", "愛媛県")),
    39: ("kochi", ("高知", "高知县", "高知県")),
    40: ("fukuoka", ("福冈", "福冈县", "福岡", "福岡県")),
    41: ("saga", ("佐贺", "佐贺县", "佐賀", "佐賀県")),
    42: ("nagasaki", ("长崎", "长崎县", "長崎", "長崎県")),
    43: ("kumamoto", ("熊本", "熊本县", "熊本県")),
    44: ("oita", ("大分", "大分县", "大分県")),
    45: ("miyazaki", ("宫崎", "宫崎县", "宮崎", "宮崎県")),
    46: ("kagoshima", ("鹿儿岛", "鹿儿岛县", "鹿児島", "鹿児島県")),
    47: ("okinawa", ("冲绳", "冲绳县", "沖縄", "沖縄県")),
}


def resolve_prefecture(folder_name: str) -> Optional[Tuple[int, str]]:
    """Resolve a folder name like '26_kyoto', 'kyoto', '26', or '京都' to (code, slug)."""
    raw = folder_name.strip()
    lower = raw.lower()

    # Pattern: 26_kyoto, 26-kyoto, or 26
    m = re.match(r"^0?(\d{1,2})(?:[_\-\s].*)?$", lower)
    if m:
        code = int(m.group(1))
        if code in PREFECTURES:
            return code, PREFECTURES[code][0]

    for code, (slug, aliases) in PREFECTURES.items():
        if lower == slug or raw in aliases:
            return code, slug
    return None


def verify_webp_clean(path: Path) -> None:
    """Strictly verify that a WebP file contains no EXIF, GPS, or XMP metadata."""
    # 1. Inspect raw RIFF container chunks for EXIF / XMP / ICCP
    data = path.read_bytes()
    if len(data) < 12 or data[0:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise RuntimeError(f"Invalid WebP RIFF header: {path}")

    pos = 12
    forbidden_chunks = {b"EXIF", b"XMP ", b"ICCP"}
    while pos + 8 <= len(data):
        fourcc = data[pos : pos + 4]
        chunk_size = struct.unpack("<I", data[pos + 4 : pos + 8])[0]
        if fourcc in forbidden_chunks:
            raise RuntimeError(
                f"Privacy check FAILED: found {fourcc.decode('ascii', 'replace')} chunk in {path}"
            )
        pos += 8 + chunk_size + (chunk_size % 2)

    # 2. Re-open with Pillow and assert empty EXIF / info metadata
    with Image.open(path) as im:
        exif = im.getexif()
        if exif and len(exif) > 0:
            raise RuntimeError(f"Privacy check FAILED: Pillow EXIF not empty in {path}")
        for key in ("exif", "xmp", "icc_profile", "comment"):
            if key in im.info and im.info[key]:
                raise RuntimeError(f"Privacy check FAILED: metadata '{key}' present in {path}")


def compute_dhash(path: Path, size: int = 8) -> int:
    """Compute a 64-bit perceptual difference hash to detect near-duplicate scenes."""
    with Image.open(path) as im:
        gray = ImageOps.exif_transpose(im).convert("L").resize((size + 1, size), Image.Resampling.LANCZOS)
        px = list(gray.get_flattened_data()) if hasattr(gray, "get_flattened_data") else list(gray.getdata())
        bits = 0
        for y in range(size):
            for x in range(size):
                bits = (bits << 1) | (1 if px[y * (size + 1) + x] < px[y * (size + 1) + x + 1] else 0)
        return bits


def is_near_duplicate(candidate_hash: int, existing_hashes: List[int], threshold: int = 12) -> bool:
    """Return True if candidate_hash is within Hamming distance <= threshold of any existing hash."""
    return any((candidate_hash ^ h).bit_count() <= threshold for h in existing_hashes)


def next_sequence_index(dest_dir: Path, slug: str, travel_js_path: Optional[Path] = None) -> int:
    """Find the next available 1-based index for `<slug>-NN.webp` across disk and travel-data.js."""
    pattern = re.compile(rf"(?:^|/){re.escape(slug)}-(\d+)\.webp\b")
    max_idx = 0
    if dest_dir.exists():
        for p in dest_dir.iterdir():
            m = pattern.search(p.name)
            if m:
                max_idx = max(max_idx, int(m.group(1)))
    if travel_js_path and travel_js_path.exists():
        text = travel_js_path.read_text(encoding="utf-8")
        for m in pattern.finditer(text):
            max_idx = max(max_idx, int(m.group(1)))
    return max_idx + 1


def upload_to_r2(bucket: str, key: str, local_path: Path) -> None:
    """Upload a processed WebP file to Cloudflare R2 via Wrangler with immutable caching."""
    npx_bin = "npx.cmd" if os.name == "nt" else "npx"
    cmd = [
        npx_bin, "--no-install", "wrangler", "r2", "object", "put",
        f"{bucket}/{key}",
        "--file", str(local_path),
        "--content-type", "image/webp",
        "--cache-control", "public, max-age=31536000, immutable",
        "--remote",
    ]
    env = os.environ.copy()
    env["WRANGLER_HIDE_BANNER"] = "true"
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)
    if res.returncode != 0:
        raise RuntimeError(f"R2 upload failed for {key}: {(res.stderr or res.stdout).strip()}")


def enhance_photo(img: Image.Image, sharpen: bool = True) -> Image.Image:
    """Apply subtle, natural photographic polish: gentle glare/haze lift, mild color, micro-sharpen."""
    # 1. Gentle veiling-glare / overcast haze lift (22% blend of soft autocontrast)
    auto = ImageOps.autocontrast(img, cutoff=(0.5, 0.5))
    out = Image.blend(img, auto, alpha=0.22)
    # 2. Restrained contrast & color boost (never oversaturated)
    out = ImageEnhance.Contrast(out).enhance(1.04)
    out = ImageEnhance.Color(out).enhance(1.06)
    # 3. Light post-resize output sharpening to recover crispness after downscaling
    if sharpen:
        out = out.filter(ImageFilter.UnsharpMask(radius=1.0, percent=45, threshold=4))
    return out


def process_image(
    src: Path, main_dst: Path, thumb_dst: Path, enhance: bool = False
) -> Tuple[int, int]:
    """Orient, resize, optionally enhance, strip all metadata, export main + thumb WebP, and verify."""
    with Image.open(src) as raw_img:
        # Step 1: Bake EXIF Orientation into pixels BEFORE stripping metadata
        img = ImageOps.exif_transpose(raw_img)

        # Normalize color mode to clean RGB without carrying source info dict
        if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
            bg = Image.new("RGB", img.size, (255, 255, 255))
            rgba = img.convert("RGBA")
            bg.paste(rgba, mask=rgba.split()[3])
            clean_img = bg
        else:
            clean_img = img.convert("RGB")

        # Resize FIRST on oriented RGB image, then copy raw bytes into a brand-new
        # Image so no stray EXIF/ICC/XMP metadata survives (fast C-level copy).
        main_img = clean_img.copy()
        main_img.thumbnail((MAIN_MAX_EDGE, MAIN_MAX_EDGE), Image.Resampling.LANCZOS)
        if enhance:
            main_img = enhance_photo(main_img, sharpen=True)
        main_clean = Image.frombytes("RGB", main_img.size, main_img.tobytes())
        main_dst.parent.mkdir(parents=True, exist_ok=True)
        main_clean.save(main_dst, format="WEBP", quality=MAIN_QUALITY, method=6)

        thumb_img = main_clean.copy()
        thumb_img.thumbnail((THUMB_MAX_EDGE, THUMB_MAX_EDGE), Image.Resampling.LANCZOS)
        thumb_clean = Image.frombytes("RGB", thumb_img.size, thumb_img.tobytes())
        thumb_clean.save(thumb_dst, format="WEBP", quality=THUMB_QUALITY, method=6)

    # Step 2: Mandatory post-write privacy verification
    try:
        verify_webp_clean(main_dst)
        verify_webp_clean(thumb_dst)
    except Exception:
        main_dst.unlink(missing_ok=True)
        thumb_dst.unlink(missing_ok=True)
        raise

    return main_dst.stat().st_size, thumb_dst.stat().st_size


def update_travel_data_js(
    travel_js_path: Path, additions: Dict[int, List[Dict[str, str]]]
) -> List[int]:
    """Append new photo objects into `visited[code].photos` in travel-data.js.

    Returns a list of prefecture codes that were not found in `visited` (so the
    user can add their trilingual note manually).
    """
    content = travel_js_path.read_text(encoding="utf-8")
    missing_visited: List[int] = []

    visited_match = re.search(r"\bvisited\s*:\s*\{", content)
    if not visited_match:
        return list(additions.keys())

    for code, entries in additions.items():
        if not entries:
            continue
        # Search ONLY inside `visited: { ... }` (never matching `prefectures: { ... }`)
        # and prevent crossing into the next prefecture entry (`\n    \d+:`).
        visited_start = visited_match.end()
        block_re = re.compile(
            rf"(^\s*{code}:\s*\{{(?:(?!^\s*\d+:\s*\{{)[\s\S])*?photos:\s*\[)([\s\S]*?)(\])",
            re.MULTILINE,
        )
        m = block_re.search(content, pos=visited_start)
        if not m:
            missing_visited.append(code)
            continue

        existing_body = m.group(2)
        new_lines = []
        for item in entries:
            if item["src"] in existing_body:
                continue
            new_lines.append(
                f'        {{ src: "{item["src"]}", thumb: "{item["thumb"]}", caption: "" }}'
            )
        if not new_lines:
            continue

        stripped = existing_body.strip()
        if stripped:
            joined = existing_body.rstrip()
            if not joined.endswith(","):
                joined += ","
            replacement_body = joined + "\n" + ",\n".join(new_lines) + "\n      "
        else:
            replacement_body = "\n" + ",\n".join(new_lines) + "\n      "

        content = content[: m.start(2)] + replacement_body + content[m.end(2) :]

    travel_js_path.write_text(content, encoding="utf-8")
    return missing_visited


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Process Angya travel photos from Google Drive Inbox into saigyouji.me."
    )
    parser.add_argument("--inbox", type=Path, default=DEFAULT_INBOX)
    parser.add_argument("--done", type=Path, default=DEFAULT_DONE)
    parser.add_argument("--assets", type=Path, default=ASSETS_TRAVEL)
    parser.add_argument("--travel-data", type=Path, default=TRAVEL_DATA_JS)
    parser.add_argument(
        "--url-prefix",
        default=DEFAULT_URL_PREFIX,
        help="Public URL or relative prefix written into travel-data.js (default: https://img.saigyouji.me/travel).",
    )
    parser.add_argument(
        "--r2-bucket",
        default="",
        help="Optional Cloudflare R2 bucket name (e.g. saigyouji-media) to upload processed WebP files directly.",
    )
    parser.add_argument("--dry-run", action="store_true", help="Preview without writing or moving files.")
    parser.add_argument("--keep-inbox", action="store_true", help="Do not move originals to Done.")
    parser.add_argument(
        "--no-enhance",
        dest="enhance",
        action="store_false",
        default=True,
        help="Disable default subtle glare/haze lift, mild color balance, and micro-sharpening.",
    )
    args = parser.parse_args()

    if not args.inbox.exists():
        print(f"[ERROR] Inbox folder not found: {args.inbox}", file=sys.stderr)
        return 1

    additions: Dict[int, List[Dict[str, str]]] = {}
    processed_count = 0
    heic_skipped: List[Path] = []

    for sub in sorted(args.inbox.iterdir()):
        if not sub.is_dir():
            continue
        resolved = resolve_prefecture(sub.name)
        if not resolved:
            print(f"[WARN] Skipping unrecognized folder: {sub.name}")
            continue

        code, slug = resolved
        files = sorted(p for p in sub.iterdir() if p.is_file())
        if not files:
            continue

        dest_dir = args.assets / slug
        seq = next_sequence_index(dest_dir, slug, args.travel_data)
        existing_hashes: List[int] = []
        if dest_dir.exists():
            for existing in sorted(dest_dir.glob(f"{slug}-*-thumb.webp")):
                try:
                    existing_hashes.append(compute_dhash(existing))
                except Exception:
                    pass

        for src in files:
            ext = src.suffix.lower()
            if ext in {".heic", ".heif"} and not HEIF_SUPPORTED:
                heic_skipped.append(src)
                continue
            if ext not in SUPPORTED_EXTS:
                continue

            try:
                cand_hash = compute_dhash(src)
                if is_near_duplicate(cand_hash, existing_hashes):
                    print(f"[SKIP] {sub.name}/{src.name} (near-duplicate of an existing scene)")
                    continue
            except Exception:
                cand_hash = None

            main_name = f"{slug}-{seq:02d}.webp"
            thumb_name = f"{slug}-{seq:02d}-thumb.webp"
            main_dst = dest_dir / main_name
            thumb_dst = dest_dir / thumb_name
            prefix = args.url_prefix.rstrip("/")
            rel_main = f"{prefix}/{slug}/{main_name}"
            rel_thumb = f"{prefix}/{slug}/{thumb_name}"

            if args.dry_run:
                print(f"[DRY-RUN] {src.name} -> {rel_main} (+ thumb)")
            else:
                main_sz, thumb_sz = process_image(src, main_dst, thumb_dst, enhance=args.enhance)
                r2_note = ""
                if args.r2_bucket:
                    upload_to_r2(args.r2_bucket, f"travel/{slug}/{main_name}", main_dst)
                    upload_to_r2(args.r2_bucket, f"travel/{slug}/{thumb_name}", thumb_dst)
                    r2_note = f" [UPLOADED TO R2:{args.r2_bucket}]"
                print(
                    f"[OK] {sub.name}/{src.name} -> {rel_main} "
                    f"({main_sz // 1024} KB, thumb {thumb_sz // 1024} KB) [EXIF/GPS VERIFIED CLEAN]{r2_note}"
                )
                if not args.keep_inbox:
                    done_sub = args.done / sub.name
                    done_sub.mkdir(parents=True, exist_ok=True)
                    done_dst = done_sub / src.name
                    if done_dst.exists():
                        done_dst = done_sub / f"{slug}_{seq:02d}_{src.name}"
                    shutil.move(str(src), str(done_dst))

            if cand_hash is not None:
                existing_hashes.append(cand_hash)
            additions.setdefault(code, []).append({"src": rel_main, "thumb": rel_thumb})
            seq += 1
            processed_count += 1

    if heic_skipped:
        print(
            f"[WARN] Skipped {len(heic_skipped)} HEIC file(s) because pillow-heif is not installed. "
            "Install with: pip install pillow-heif"
        )

    if processed_count == 0:
        print("No new photos found in Inbox.")
        return 0

    if not args.dry_run and args.travel_data.exists():
        missing = update_travel_data_js(args.travel_data, additions)
        if missing:
            names = [f"{c} ({PREFECTURES[c][0]})" for c in missing]
            print(
                "[NOTE] New prefecture(s) not yet in travel-data.js `visited`: "
                + ", ".join(names)
            )
            print("       Photos were exported cleanly; add their `visited` block and trilingual note.")

    print(f"Done! Processed {processed_count} photo(s). Review visually before git commit/push.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
