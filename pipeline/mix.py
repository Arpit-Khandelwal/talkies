import json
import subprocess
import sys
from pathlib import Path

from lengths import probe

f = sys.argv[1]
base = f.removesuffix("-en")
lines = json.loads(Path("script.json").read_text(encoding="utf-8"))[base]
cfg = json.loads(Path("sound.json").read_text(encoding="utf-8"))[base]
paths = json.loads(Path("cache/" + f + ".json").read_text(encoding="utf-8"))
d = cfg["duration"]
Path("sheets").mkdir(exist_ok=True)
args = [
    "ffmpeg",
    "-loglevel",
    "error",
    "-y",
    "-ss",
    str(cfg["offset"]),
    "-i",
    "films/" + f + ".mp4",
]
filters = []


def track(path, start, level, extra=""):
    n = len(filters) + 1
    temp = f"cache/{f}-{n}.wav"
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            path,
            "-af",
            f"aformat=channel_layouts=stereo,{extra}loudnorm=I={level}:TP=-3:LRA=9,aresample=48000",
            temp,
        ],
        check=True,
    )
    args.extend(["-i", temp])
    filters.append(
        f"[{n - 1}:a]adelay={round(start * 1000)}:all=1,apad=whole_dur={d},atrim=duration={d}[a{n}]"
    )


for i, line in enumerate(lines):
    a, b, total = probe(paths[i])
    speed = max(0.93, (b - a) / (line["end"] - line["start"] - 0.06))
    assert speed <= 1.10 and line["end"] <= (
        lines[i + 1]["start"] if i + 1 < len(lines) else d
    ), (i, speed)
    track(
        paths[i],
        line["start"],
        -17,
        f"atrim=start={max(0, a - 0.025)}:end={b},asetpts=PTS-STARTPTS,atempo={speed},afade=t=in:d=0.008,",
    )
n = len(lines)
for i, (_, length, times, level) in enumerate(cfg["effects"]):
    for start in times:
        track(
            paths[n + i],
            start,
            level,
            f"afade=t=in:d=0.05,afade=t=out:st={length - 0.2}:d=0.2,",
        )
track(paths[-1], 0, -22)
m = len(filters)


def mix(first, last):
    return (
        "".join(f"[a{i}]" for i in range(first, last + 1))
        + f"amix=inputs={last - first + 1}:normalize=0"
    )


duck = "+".join(
    f"between(t,{line['start'] - 0.15},{line['end'] - 0.2})" for line in lines
)
filters.extend(
    [
        mix(1, n) + f",apad=whole_dur={d}[voice]",
        f"[a{m}]volume='if({duck},0.4,1)':eval=frame[music]",
        mix(n + 1, m - 1) + "[fx]",
        f"[voice][fx][music]amix=inputs=3:normalize=0,atrim=duration={d},afade=t=out:st={d - 1}:d=1,loudnorm=I=-16:TP=-2:LRA=10,aresample=48000[out]",
    ]
)
out = f"public/{f}.mp4"
wav = "cache/" + f + ".wav"
subprocess.run(
    args[:4] + args[8:] + ["-filter_complex", ";".join(filters), "-map", "[out]", wav],
    check=True,
)
assert abs(probe(wav)[2] - d) < 0.05, probe(wav)
if f != base:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            wav,
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            f"public/{f}.m4a",
        ],
        check=True,
    )
    sample = {"raja": 1, "moon": 8, "train": 5}[base]
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            f"cache/{f}-{sample}.wav",
            "-b:a",
            "128k",
            f"public/{f}-voice.mp3",
        ],
        check=True,
    )
    sys.exit()
subprocess.run(
    args[:8]
    + [
        "-i",
        wav,
        "-map",
        "0:v:0",
        "-map",
        "1:a",
        "-map_metadata",
        "-1",
        "-t",
        str(d),
        "-c:v",
        "libx264",
        "-crf",
        "16",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        out,
    ],
    check=True,
)
starts = ["ffmpeg", "-v", "error", "-y"]
for line in lines:
    starts += ["-ss", str(line["start"]), "-i", out]
graph = (
    ";".join(f"[{i}:v]scale=250:180[v{i}]" for i in range(n))
    + ";"
    + "".join(f"[v{i}]" for i in range(n))
    + f"xstack=inputs={n}:layout="
    + "|".join(f"{i % 3 * 250}_{i // 3 * 180}" for i in range(n))
)
subprocess.run(
    starts + ["-filter_complex", graph, "-frames:v", "1", f"sheets/{f}-starts.jpg"],
    check=True,
)
