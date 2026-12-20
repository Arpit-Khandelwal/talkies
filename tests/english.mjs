import { mkdirSync } from "node:fs";
mkdirSync("sheets", { recursive: true });
import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 840 } });
  p.setDefaultTimeout(12000);
  p.on("pageerror", console.error);
  await p.goto(process.argv[2] || "http://127.0.0.1:4173");
  const lang = p.getByLabel("Voice language"),
    v = p.locator("video"),
    a = p.locator(".modes audio");
  const snap = async (id) => {
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "sheets/" + id + ".jpg" });
  };
  await lang.selectOption("en");
  await snap("talkies");
  for (let i = 0; i < 3; i++) {
    await p.locator(".row").nth(i).click();
    assert.equal(await lang.inputValue(), "en");
    await p.waitForFunction(
      () => document.querySelector("video")?.readyState >= 2,
    );
    await p.keyboard.press("Space");
    await p.keyboard.press("v");
    await p.waitForFunction(
      () => document.querySelector(".modes audio").currentTime > 0.3,
    );
    await v.evaluate((v, i) => (v.currentTime = [6, 10, 5][i]), i);
    await p.waitForSelector(".sub div[lang=en]");
    await p.waitForFunction(
      () =>
        Math.abs(
          document.querySelector("video").currentTime -
            document.querySelector(".modes audio").currentTime,
        ) < 0.08 && !document.querySelector(".modes audio").paused,
    );
    await p.keyboard.press("Space");
    const t = await v.evaluate((v) => v.currentTime);
    await lang.selectOption("hi");
    assert(await v.evaluate((v) => !v.muted && v.paused));
    assert(await a.evaluate((a) => a.paused));
    await lang.selectOption("en");
    assert.equal(t, await v.evaluate((v) => v.currentTime));
    await p.getByLabel("Play scene").click();
    await p.waitForFunction(
      () => !document.querySelector(".modes audio").paused,
    );
    await lang.selectOption("hi");
    assert(
      await v.evaluate(
        (v, t) => v.currentTime >= t && !v.muted && !v.paused,
        t,
      ),
    );
    await lang.selectOption("en");
    await p.keyboard.press("v");
    assert(await a.evaluate((a) => a.paused));
    await p.keyboard.press("v");
    await p.waitForFunction(
      () => !document.querySelector(".modes audio").paused,
    );
    console.log("English, Hindi, silent, seek passed", p.url());
    if (!i) {
      await snap("newplayer");
      await p.setViewportSize({ width: 375, height: 812 });
      await snap("newphone");
    }
    await p.getByText("All films").click();
    if (!i) await snap("newhome");
  }
} finally {
  await b.close();
}
