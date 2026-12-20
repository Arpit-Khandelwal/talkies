# Optional media production

The website already includes the rendered scenes. Run these tools from the repository root only if you want to recreate them. You need Python 3.10+, FFmpeg with libx264, ffprobe, curl, Bash and Bun.

## Inspect footage

`python3 pipeline/download.py` fetches the three pinned source files (190.8 MB total) from the Internet Archive and makes one-frame-per-second contact sheets. Existing files are size checked and reused.

For a closer look, run `bash pipeline/sheet.sh raja 256 31 4 170 8x5`. Arguments are the film ID, start second, duration, frames per second, thumbnail width and tile layout. Review the frames, title cards and script before generating audio.

## Generate audio

Only the generation tools read `ELEVENLABS_API_KEY`. Supply it through the process environment or Bun’s `--env-file` flag pointing outside this repository. Never give it a client-side prefix. The `index` stage only computes cache paths and makes no API requests.

The following example **spends credits** on a cache miss. Run each stage separately and review the first voice test before continuing. Stock voice IDs are listed in `generate.ts`. Substituting another model or voice changes the cache key.

```sh
bun pipeline/generate.ts raja test hi
bun pipeline/generate.ts raja voice hi
bun pipeline/generate.ts raja voice en
bun pipeline/generate.ts raja fx
bun pipeline/generate.ts raja music
```

Replace `raja` with `moon` or `train` for the other scenes. Effects and music are shared across languages. Keep the local `cache/` directory to avoid repeat charges. The generator checks usage before and after a batch and estimates headroom against an 8,000-credit ceiling. Provider reporting may lag. Set an account-side limit for your budget.

## Mix and verify

These commands overwrite the corresponding rendered assets. Check the measured speech lengths first. The mix rejects overlapping windows and speed changes beyond 10%. Shorten or retime a line if it does not fit.

```sh
python3 pipeline/lengths.py raja
python3 pipeline/lengths.py raja-en
python3 pipeline/mix.py raja
python3 pipeline/mix.py raja-en
bash pipeline/verify.sh raja
```

Inspect the start frames in `sheets/` and listen through both versions. After processing all three films, run `bash pipeline/samples.sh` for the isolated Hindi examples. English examples are produced during mixing. The mixer excludes the source audio.
