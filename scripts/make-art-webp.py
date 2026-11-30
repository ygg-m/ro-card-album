"""Derive web-sized WebP Art from the BMP originals (the source of truth).

    python scripts/make-art-webp.py        # only converts new or changed files
    python scripts/make-art-webp.py --all  # redo everything

Reads  src/assets/card/original/<id>.bmp
Writes src/assets/card/webp/<id>.webp   (committed; the BMPs stay as the source)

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


def main() -> None:
    redo_all = "--all" in sys.argv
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
