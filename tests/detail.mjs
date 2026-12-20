import { mkdirSync } from "node:fs";
mkdirSync("sheets", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const base = process.argv[2] || "http://127.0.0.1:4173";
  p.on("pageerror", console.error);
  const requests = [];
  p.on("request", (r) => requests.push(r.url()));
  for (const id of ["raja", "moon", "train"]) {
    await p.goto(base + "/" + id);
    await p.waitForFunction(
      () => document.querySelector("video")?.readyState >= 2,
    );
    await p.getByRole("link", { name: "How it was made" }).click();
    await p.locator(".listen").last().click();
    await p.waitForFunction(
      () => document.querySelector(".steps audio").currentTime > 0.05,
    );
    await p.locator("summary").click();
    await p.locator(".cue").first().click();
    await p.waitForSelector(".sub");
    assert(await p.locator(".steps audio").evaluate((a) => a.paused));
    assert(await p.locator("video").evaluate((v) => !v.paused && !v.muted));
    await p.getByLabel("Fullscreen").click();
    await p.waitForSelector(".full");
    await p.keyboard.press("v");
    assert(await p.locator("video").evaluate((v) => v.muted));
    await p.getByLabel("Fullscreen").click();
    await p.keyboard.press("v");
    await p.getByLabel("Bilingual subtitles").click();
    assert.equal(await p.locator(".sub").count(), 0);
    await p.getByLabel("Bilingual subtitles").click();
    await p.locator("video").evaluate((v) => {
      v.currentTime = v.duration - 0.35;
    });
    await p.waitForFunction(() => document.querySelector("video").ended);
    await p.getByRole("button", { name: "Replay" }).click();
    await p.waitForFunction(
      () => document.querySelector("video").currentTime < 1,
    );
    await p.keyboard.press("Space");
    console.log("passed", id);
    if (id === "raja") {
      await p.screenshot({ path: "sheets/projector.jpg" });
      await p.getByRole("link", { name: "How it was made" }).click();
      await p.screenshot({ path: "sheets/steps.jpg" });
    }
  }
  assert(requests.every((x) => x.startsWith(base)));
  console.log("Same-origin resources only");
} finally {
  await b.close();
}
