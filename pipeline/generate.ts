import { api, balance } from "./balance";
import scripts from "../script.json";
import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  existsSync,
  writeFileSync,
  unlinkSync,
} from "node:fs";
const [id, stage, language = "hi"] = Bun.argv.slice(2);
if (
  !Object.hasOwn(scripts, id) ||
  !["index", "test", "voice", "fx", "music"].includes(stage) ||
  !["hi", "en"].includes(language)
)
  throw Error(
    "Usage: bun pipeline/generate.ts <raja|moon|train> <index|test|voice|fx|music> [hi|en]",
  );
const film = id as keyof typeof scripts;
mkdirSync("cache", { recursive: true });
const lang = language === "en" ? "en" : "hi";
const suffix = lang === "en" ? "-en" : "";
const voices: Record<string, string> = {
  Bandit: "pNInz6obpgDQGcFmaJgB",
  Operator: "IKne3meq5aSn9XLyUdCD",
  Lookout: "CwhRBWXzGAHq8TQ4Fs17",
  Gunner: "SOYHLrjzK2X1ezoPC6cr",
  Captain: "pNInz6obpgDQGcFmaJgB",
  Moon: "N2lVS1w4EtoT3dr4eOWO",
  Vishwamitra: "pNInz6obpgDQGcFmaJgB",
  Harishchandra: "JBFqnCBsd6RMkjVDRZzb",
};
const lines = scripts[film];
const meta = await Bun.file("sound.json").json();
const jobs: [string, Record<string, unknown>, number][] = lines.map((l) => [
  "text-to-speech/" + voices[l.character],
  {
    text: l[lang],
    model_id: "eleven_v3",
    language_code: lang,
    voice_settings: { stability: 0.5 },
  },
  Math.max(100, l[lang].length * 3),
]);
const { effects, music, duration } = meta[film];
for (const [text, duration_seconds] of effects)
  jobs.push([
    "sound-generation",
    { model_id: "eleven_text_to_sound_v3", text, duration_seconds },
    Math.max(250, 80 * duration_seconds),
  ]);
jobs.push([
  "music",
  {
    prompt: music,
    model_id: "music_v2_5",
    music_length_ms: duration * 1000,
    force_instrumental: true,
  },
  Math.ceil(65 * duration),
]);
const paths = jobs.map(
  (j) =>
    "cache/" +
    new Bun.CryptoHasher("sha256")
      .update(JSON.stringify(j.slice(0, 2)))
      .digest("hex") +
    ".mp3",
);
await Bun.write("cache/" + film + suffix + ".json", JSON.stringify(paths));
if (stage === "index") process.exit();
if (!process.env.ELEVENLABS_API_KEY)
  throw Error("A server-side ELEVENLABS_API_KEY is required.");
const log = "cache/usage.jsonl";
function spent() {
  return existsSync(log)
    ? readFileSync(log, "utf8")
        .trim()
        .split("\n")
        .reduce((a, x) => a + JSON.parse(x).cost, 0)
    : 0;
}
writeFileSync("cache/lock", "", { flag: "wx" });
try {
  let before = await balance();
  for (const [i, [url, body, reserve]] of jobs.entries()) {
    if (!(
      (stage === "test" && i === 0) ||
      (stage === "voice" && i < lines.length) ||
      (stage === "fx" && i >= lines.length && i < jobs.length - 1) ||
      (stage === "music" && i === jobs.length - 1)
    ))
      continue;
    if (existsSync(paths[i])) continue;
    if (Math.max(before, spent()) + reserve > 8000) throw Error("credit cap");
    const r = await api(url, body);
    const bytes = await r.arrayBuffer();
    await Bun.write(paths[i], bytes);

    const reported = Number(r.headers.get("character-cost"));
    const after = reported ? before + reported : await balance();
    const cost = reported || Math.max(0, after - before) || reserve;
    appendFileSync(
      log,
      JSON.stringify({ film, lang, i, before, after, reported, cost }) + "\n",
    );
    console.log({ i, reported, cost, total: spent(), size: bytes.byteLength });
    before = after;
  }
} finally {
  try {
    await balance();
  } finally {
    unlinkSync("cache/lock");
  }
}
