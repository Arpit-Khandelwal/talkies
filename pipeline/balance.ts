export async function api(path: string, body?: any) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw Error("Set ELEVENLABS_API_KEY for generation only.");
  const r = await fetch("https://api.elevenlabs.io/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw Error("ElevenLabs request failed with HTTP " + r.status);
  return r;
}
export async function balance() {
  let { tier, character_count, character_limit, status } = await (
    await api("user/subscription")
  ).json();
  console.log({ tier, character_count, character_limit, status });
  let { usage } = await (
    await api(
      "usage/character-stats?start_unix=" +
        (Date.now() - 3600000) +
        "&end_unix=" +
        Date.now() +
        "&aggregation_interval=hour",
    )
  ).json();
  let used = (usage.All ?? []).reduce((a: number, b: number) => a + b, 0);
  console.log({ recentUsage: used });
  return Math.max(character_count, used);
}
if (import.meta.main) await balance();
