#!/usr/bin/env python3
"""
Build self-hosted WOFF2 fonts and license files for saigyouji.me.

Usage:
    python scripts/build-fonts.py                # Build all self-hosted fonts + LICENSES
    python scripts/build-fonts.py --subset-serif # Rebuild only Noto Serif SC subset & serif-chars.txt
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
FONTS_DIR = ROOT / "assets" / "fonts"
LICENSES_DIR = ROOT / "LICENSES"
CACHE_DIR = Path(tempfile.gettempdir()) / "myweb-font-sources"

INTER_TTF_URL = "https://github.com/google/fonts/raw/main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf"
INTER_OFL_URL = "https://github.com/google/fonts/raw/main/ofl/inter/OFL.txt"

EXO_OFL_URL = "https://github.com/google/fonts/raw/main/ofl/exo/OFL.txt"

NOTO_SERIF_SC_TTF_URL = "https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf"
NOTO_SERIF_SC_OFL_URL = "https://github.com/google/fonts/raw/main/ofl/notoserifsc/OFL.txt"

CJK_PUNCTUATION = "，。、？！：；（）【】《》「」『』·—…“”‘’〜～・"
INTER_UNICODES = (
    "U+0020-007E,U+00A0-00FF,U+2000-206F,U+2190-21FF,"
    "U+2500-257F,U+2600-26FF,U+3000-303F"
)


def download_file(url: str, dest: Path) -> Path:
    """Download a file to dest if it does not already exist and is non-empty."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        print(f"[cache] {dest.name} ({dest.stat().st_size:,} bytes)")
        return dest
    print(f"[download] {url} -> {dest}")
    req = urllib.request.Request(url, headers={"User-Agent": "saigyouji-build-fonts/1.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = resp.read()
    dest.write_bytes(data)
    print(f"[saved] {dest.name} ({len(data):,} bytes)")
    return dest


def run_pyftsubset(args: list[str]) -> None:
    """Invoke fontTools.subset via the active Python interpreter."""
    cmd = [sys.executable, "-m", "fontTools.subset", *args]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise RuntimeError(
            f"pyftsubset failed ({result.returncode}):\n{result.stdout}\n{result.stderr}"
        )


def extract_zh_block(text: str, marker: str = "zh:") -> str:
    """Extract a braced JS object block starting at `marker` (e.g. `zh: { ... }`)."""
    idx = text.find(marker)
    if idx == -1:
        return ""
    brace_start = text.find("{", idx)
    if brace_start == -1:
        return ""
    depth = 0
    in_str: str | None = None
    escaped = False
    for pos in range(brace_start, len(text)):
        ch = text[pos]
        if escaped:
            escaped = False
            continue
        if ch == "\\" and in_str is not None:
            escaped = True
            continue
        if in_str is not None:
            if ch == in_str:
                in_str = None
            continue
        if ch in ('"', "'", "`"):
            in_str = ch
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return text[brace_start : pos + 1]
    return ""


def extract_quoted_strings(text: str) -> list[str]:
    """Extract double-quoted string literals from a JS snippet."""
    return re.findall(r'"((?:[^"\\]|\\.)*)"', text)


def extract_html_zh_text(inner_html: str) -> str:
    """Extract Chinese text from an HTML fragment, respecting data-initial-lang spans."""
    zh_spans = re.findall(
        r'<span\b[^>]*\bdata-initial-lang="zh"[^>]*>(.*?)</span>',
        inner_html,
        re.DOTALL,
    )
    if zh_spans:
        return "".join(re.sub(r"<[^>]+>", "", span) for span in zh_spans)
    return re.sub(r"<[^>]+>", "", inner_html)


def collect_html_serif_chars(html_text: str) -> set[str]:
    """Collect Chinese serif characters from static/localized HTML headings and explore cards."""
    chars: set[str] = set()
    serif_classes = ("profile-name", "section-title", "quote-text", "angya-title", "detail-name")
    for cls in serif_classes:
        pattern = rf'<(h[1-6]|div|p|blockquote|span)\b[^>]*class="[^"]*\b{cls}\b[^"]*"[^>]*>(.*?)</\1>'
        for m in re.finditer(pattern, html_text, re.DOTALL):
            chars.update(extract_html_zh_text(m.group(2)))
    for m in re.finditer(
        r'<div\b[^>]*class="[^"]*\bexplore-copy\b[^"]*"[^>]*>.*?<h3\b[^>]*>(.*?)</h3>',
        html_text,
        re.DOTALL,
    ):
        chars.update(extract_html_zh_text(m.group(1)))
    return chars


def collect_serif_chars() -> list[str]:
    """Collect all characters used in Chinese serif headings, quotes, and share cards."""
    collected: set[str] = set()

    # ASCII printable range (U+0020-007E) + common CJK punctuation
    for code in range(0x0020, 0x007F):
        collected.add(chr(code))
    collected.update(CJK_PUNCTUATION)

    # 1. config.js: i18n.zh serif fields (name, linksTitle, galleryTitle, quotes[].text)
    config_text = (ROOT / "config.js").read_text(encoding="utf-8")
    zh_config = extract_zh_block(config_text, "zh: {")
    for field in ("name", "linksTitle", "galleryTitle"):
        m = re.search(rf'\b{field}\s*:\s*"((?:[^"\\]|\\.)*)"', zh_config)
        if m:
            collected.update(m.group(1))
    quotes_match = re.search(r"quotes\s*:\s*\[(.*?)\]", zh_config, re.DOTALL)
    if quotes_match:
        for m in re.finditer(r'text\s*:\s*"((?:[^"\\]|\\.)*)"', quotes_match.group(1)):
            collected.update(m.group(1))

    # 2. travel-data.js: prefectures[*].zh and i18n.zh.title
    travel_data_text = (ROOT / "travel-data.js").read_text(encoding="utf-8")
    for m in re.finditer(r'\bzh\s*:\s*"((?:[^"\\]|\\.)*)"', travel_data_text):
        collected.update(m.group(1))
    zh_travel = extract_zh_block(travel_data_text, "zh: {")
    m_title = re.search(r'\btitle\s*:\s*"((?:[^"\\]|\\.)*)"', zh_travel)
    if m_title:
        collected.update(m_title.group(1))

    # 3. share-card.js: DEFAULT_REGIONS[*].name.zh and CARD_COPY.zh
    share_card_text = (ROOT / "share-card.js").read_text(encoding="utf-8")
    for m in re.finditer(r'\bzh\s*:\s*"((?:[^"\\]|\\.)*)"', share_card_text):
        collected.update(m.group(1))
    zh_card = extract_zh_block(share_card_text, "zh: {")
    for s in extract_quoted_strings(zh_card):
        collected.update(s)

    # 4. index.html / classic.html / travel.html serif elements & explore card titles
    for html_name in ("index.html", "classic.html", "travel.html"):
        html_path = ROOT / html_name
        if not html_path.exists():
            continue
        html_text = html_path.read_text(encoding="utf-8")
        collected.update(collect_html_serif_chars(html_text))

    # 5. almanac-data.js: serif ceremony strings (Omikuji, NYE midnight, Anniversary/Christmas titles)
    almanac_data_path = ROOT / "almanac-data.js"
    if almanac_data_path.exists():
        almanac_text = almanac_data_path.read_text(encoding="utf-8")
        omikuji_match = re.search(r"const OMIKUJI_FORTUNES\s*=\s*\[(.*?)\];", almanac_text, re.DOTALL)
        if omikuji_match:
            for m in re.finditer(r'\bzh\s*:\s*"((?:[^"\\]|\\.)*)"', omikuji_match.group(1)):
                collected.update(m.group(1))
        ceremony_block = extract_zh_block(almanac_text, "const CEREMONY_COPY =")
        for m in re.finditer(r'\bzh\s*:\s*"((?:[^"\\]|\\.)*)"', ceremony_block):
            collected.update(m.group(1))

    # Darkroom uses the second entry of each translation tuple for Chinese.
    darkroom = (ROOT / "darkroom.js").read_text(encoding="utf-8")
    title = re.search(r'\btitle:\s*\["[^"]+",\s*"([^"]+)"', darkroom)
    if title:
        collected.update(title.group(1))

    # Drop control characters such as \n, \r, \t
    cleaned = sorted(ch for ch in collected if ord(ch) >= 0x0020 and not (0x007F <= ord(ch) <= 0x009F))
    return cleaned


def build_inter() -> None:
    """Download Inter Variable TTF + OFL, pin opsz=14, and build Latin-subsetted WOFF2."""
    inter_ttf = download_file(INTER_TTF_URL, CACHE_DIR / "Inter[opsz,wght].ttf")
    download_file(INTER_OFL_URL, LICENSES_DIR / "Inter-OFL.txt")
    inter_wght_ttf = CACHE_DIR / "Inter-wght.ttf"
    if not inter_wght_ttf.exists() or inter_wght_ttf.stat().st_size == 0:
        print("[instantiate] Inter opsz=14 ...")
        tt = TTFont(inter_ttf)
        instantiated = instantiateVariableFont(tt, {"opsz": 14})
        instantiated.save(inter_wght_ttf)
        print(f"[saved] {inter_wght_ttf.name} ({inter_wght_ttf.stat().st_size:,} bytes)")
    else:
        print(f"[cache] {inter_wght_ttf.name} ({inter_wght_ttf.stat().st_size:,} bytes)")
    out_woff2 = FONTS_DIR / "Inter-Variable.woff2"
    run_pyftsubset([
        str(inter_wght_ttf),
        f"--unicodes={INTER_UNICODES}",
        "--flavor=woff2",
        "--layout-features=kern,liga,calt,tnum",
        f"--output-file={out_woff2}",
    ])
    print(f"[built] {out_woff2.relative_to(ROOT)} ({out_woff2.stat().st_size:,} bytes)")


def build_exo() -> None:
    """Convert local Exo-Light.ttf to WOFF2 and save Exo OFL license."""
    download_file(EXO_OFL_URL, LICENSES_DIR / "Exo-OFL.txt")
    exo_ttf = ROOT / "assets" / "Exo-Light.ttf"
    out_woff2 = FONTS_DIR / "Exo-Light.woff2"
    if not exo_ttf.exists():
        if out_woff2.exists() and out_woff2.stat().st_size > 0:
            print(f"[skip] {out_woff2.relative_to(ROOT)} already exists.")
            return
        raise FileNotFoundError(f"Missing source font: {exo_ttf}")
    run_pyftsubset([
        str(exo_ttf),
        "--unicodes=*",
        "--flavor=woff2",
        "--layout-features=*",
        f"--output-file={out_woff2}",
    ])
    print(f"[built] {out_woff2.relative_to(ROOT)} ({out_woff2.stat().st_size:,} bytes)")


def build_geosans() -> None:
    """Convert local GeosansLight.ttf to WOFF2 if the source TTF is present."""
    geosans_ttf = ROOT / "assets" / "GeosansLight.ttf"
    out_woff2 = FONTS_DIR / "GeosansLight.woff2"
    if not geosans_ttf.exists():
        if out_woff2.exists() and out_woff2.stat().st_size > 0:
            print(f"[skip] {out_woff2.relative_to(ROOT)} already exists.")
            return
        raise FileNotFoundError(f"Missing source font: {geosans_ttf}")
    run_pyftsubset([
        str(geosans_ttf),
        "--unicodes=*",
        "--flavor=woff2",
        "--layout-features=*",
        f"--output-file={out_woff2}",
    ])
    print(f"[built] {out_woff2.relative_to(ROOT)} ({out_woff2.stat().st_size:,} bytes)")


def build_noto_serif_sc() -> None:
    """Instantiate Noto Serif SC Bold (700) and subset to serif-chars.txt."""
    noto_var_ttf = download_file(NOTO_SERIF_SC_TTF_URL, CACHE_DIR / "NotoSerifSC[wght].ttf")
    download_file(NOTO_SERIF_SC_OFL_URL, LICENSES_DIR / "NotoSerifSC-OFL.txt")

    bold_ttf = CACHE_DIR / "NotoSerifSC-Bold-700.ttf"
    if not bold_ttf.exists() or bold_ttf.stat().st_size == 0:
        print("[instantiate] Noto Serif SC wght=700 ...")
        tt = TTFont(noto_var_ttf)
        instantiated = instantiateVariableFont(tt, {"wght": 700})
        instantiated.save(bold_ttf)
        print(f"[saved] {bold_ttf.name} ({bold_ttf.stat().st_size:,} bytes)")
    else:
        print(f"[cache] {bold_ttf.name} ({bold_ttf.stat().st_size:,} bytes)")

    chars = collect_serif_chars()

    # Reverse-check every collected character against the instantiated font cmap
    tt_bold = TTFont(bold_ttf)
    cmap = tt_bold.getBestCmap() or {}
    missing = [ch for ch in chars if ord(ch) not in cmap]
    if missing:
        print(
            f"[WARNING] {len(missing)} character(s) missing from Noto Serif SC cmap: "
            + "".join(missing),
            file=sys.stderr,
        )
    else:
        print(f"[cmap] All {len(chars)} characters verified present in Noto Serif SC Bold.")

    chars_file = FONTS_DIR / "serif-chars.txt"
    chars_file.write_text("".join(chars), encoding="utf-8")
    print(f"[wrote] {chars_file.relative_to(ROOT)} ({len(chars)} unique characters)")

    out_woff2 = FONTS_DIR / "NotoSerifSC-Bold-subset.woff2"
    run_pyftsubset([
        str(bold_ttf),
        f"--text-file={chars_file}",
        "--flavor=woff2",
        "--layout-features=*",
        f"--output-file={out_woff2}",
    ])
    print(f"[built] {out_woff2.relative_to(ROOT)} ({out_woff2.stat().st_size:,} bytes)")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build self-hosted WOFF2 fonts for saigyouji.me")
    parser.add_argument(
        "--subset-serif",
        action="store_true",
        help="Only rebuild NotoSerifSC-Bold-subset.woff2 and serif-chars.txt",
    )
    args = parser.parse_args()

    FONTS_DIR.mkdir(parents=True, exist_ok=True)
    LICENSES_DIR.mkdir(parents=True, exist_ok=True)

    if args.subset_serif:
        build_noto_serif_sc()
    else:
        build_inter()
        build_exo()
        build_geosans()
        build_noto_serif_sc()

    print("[done] Font build completed successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
