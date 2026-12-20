"""Fetch only the three documented Archive files. Run from the repository root."""

import subprocess
import urllib.parse
from pathlib import Path

SOURCES = {
    "raja": ("RajaHarishchandra1913", "raja-harishchandra-1913.mp4", 59007698),
    "moon": (
        "a-trip-to-the-moon-le-voyage-dans-la-lune-1902",
        "A Trip to the moon (Le voyage dans la lune) (1902).mp4",
        51306229,
    ),
    "train": (
        "the-great-train-robbery-1903-directed-by-edwin-s.-porter",
        "The Great Train Robbery (1903) Directed by Edwin S. Porter.mp4",
        80510316,
    ),
}


def download(name, item, filename, size):
    target = Path("films") / f"{name}.mp4"
    if not target.exists():
        partial = target.with_suffix(".part")
        url = f"https://archive.org/download/{item}/{urllib.parse.quote(filename)}"
        subprocess.run(
            ["curl", "-fSL", "--max-filesize", str(size), "-o", str(partial), url],
            check=True,
        )
        if partial.stat().st_size != size:
            raise ValueError(f"Incomplete download for {name}")
        partial.replace(target)
    if target.stat().st_size != size:
        raise ValueError(f"Unexpected size for {target}")
    subprocess.run(["bash", "pipeline/sheet.sh", name], check=True)


if __name__ == "__main__":
    Path("films").mkdir(exist_ok=True)
    for name, source in SOURCES.items():
        download(name, *source)
