"""Derive web-sized WebP Art from the BMP originals (the source of truth).

    python scripts/make-art-webp.py        # only converts new or changed files
    python scripts/make-art-webp.py --all  # redo everything

Reads  src/assets/card/original/<id>.bmp
Writes src/assets/card/webp/<id>.webp   (committed; the BMPs stay as the source)

Also, when the Real-ESRGAN 2x upscales exist (src/assets/card/upscale/realesrgan/2x/<id>.jpg,
gitignored), writes src/assets/card/webp-2x/<id>.webp for the "upscaled Art" settings.
Without them that step is skipped and the app uses the normal Art.

Needs Pillow (pip install pillow). Cards are 300x400 in the client, so the WebP keeps
that size and only changes the format (about 10x smaller).
"""

import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "assets" / "card" / "original"
DST = ROOT / "src" / "assets" / "card" / "webp"
QUALITY = 88
UPSCALE_SRC = ROOT / "src" / "assets" / "card" / "upscale" / "realesrgan" / "2x"
UPSCALE_DST = ROOT / "src" / "assets" / "card" / "webp-2x"
UPSCALE_QUALITY = 82


def convert(src_files, dst_dir: Path, quality: int, redo_all: bool, label: str) -> None:
    dst_dir.mkdir(parents=True, exist_ok=True)
    converted = skipped = 0
    before = after = 0
    for src in src_files:
        out = dst_dir / f"{src.stem}.webp"
        if not redo_all and out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
            skipped += 1
            continue
        with Image.open(src) as image:
            image.convert("RGB").save(out, "WEBP", quality=quality, method=6)
        converted += 1
        before += src.stat().st_size
        after += out.stat().st_size
    print(f"{label}: converted {converted}, up to date {skipped}")
    if converted:
        print(f"{before / 1e6:.1f} MB -> {after / 1e6:.1f} MB ({after / before:.0%})")


def main() -> None:
    redo_all = "--all" in sys.argv
    if UPSCALE_SRC.is_dir():
        convert(sorted(UPSCALE_SRC.glob("*.jpg")), UPSCALE_DST, UPSCALE_QUALITY, redo_all, "2x")
    DST.mkdir(parents=True, exist_ok=True)
    converted = skipped = 0
    before = after = 0
    for bmp in sorted(SRC.glob("*.bmp")):
        out = DST / f"{bmp.stem}.webp"
        if not redo_all and out.exists() and out.stat().st_mtime >= bmp.stat().st_mtime:
            skipped += 1
            continue
        with Image.open(bmp) as image:
            image.convert("RGB").save(out, "WEBP", quality=QUALITY, method=6)
        converted += 1
        before += bmp.stat().st_size
        after += out.stat().st_size
    print(f"converted {converted}, up to date {skipped}")
    if converted:
        print(f"{before / 1e6:.1f} MB -> {after / 1e6:.1f} MB ({after / before:.0%})")


if __name__ == "__main__":
    main()
