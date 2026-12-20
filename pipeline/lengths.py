import json
import re
import subprocess
import sys
from pathlib import Path


def probe(path):
    s = subprocess.run(
        [
            "ffmpeg",
            "-i",
            path,
            "-af",
            "silencedetect=n=-45dB:d=0.08",
            "-f",
            "null",
            "-",
        ],
        check=True,
        capture_output=True,
        text=True,
    ).stderr
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", s)
    d = sum(float(v) * u for v, u in zip(m.groups(), [3600, 60, 1]))
    a = [float(t) for t in re.findall(r"silence_start: ([\d.]+)", s)]
    b = [float(t) for t in re.findall(r"silence_end: ([\d.]+)", s)]
    return (
        b[0] if a and b and a[0] < 0.04 else 0,
        a[-1] if b and a and b[-1] > d - 0.08 else d,
        d,
    )


if __name__ == "__main__":
    f = sys.argv[1]
    for i, (line, p) in enumerate(
        zip(
            json.loads(Path("script.json").read_text(encoding="utf-8"))[
                f.removesuffix("-en")
            ],
            json.loads(Path("cache/" + f + ".json").read_text(encoding="utf-8")),
        )
    ):
        a, b, d = probe(p)
        print(i, round(line["end"] - line["start"], 2), a, b, d)
