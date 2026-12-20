import { mkdirSync } from "node:fs";
mkdirSync("sheets", { recursive: true });
import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({
  viewport: { width: 1366, height: 840 },
  reducedMotion: "reduce",
});
page.on("pageerror", (e) => console.error(e));
if (!process.argv[2])
  await page.route("**/*", (route) =>
    route.request().url().startsWith("http://127.0.0.1:4173/")
      ? route.continue()
      : route.abort(),
  );
await page.goto(process.argv[2] || "http://127.0.0.1:4173");
await page.waitForSelector(".row");
const shot = async (name) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "sheets/" + name + ".jpg", quality: 84 });
};
await shot("home");
for (const row of await page.locator(".row").all()) {
  await row.click();
  const v = page.locator("video");
  await page.waitForFunction(
    () => document.querySelector("video")?.readyState >= 2,
  );
  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 0.2,
  );
  await page.keyboard.press("Space");
  const t = await v.evaluate((v) => v.currentTime);
  await page.keyboard.press("v");
  if (
    !(await v.evaluate(
      (v, t) => v.paused && !v.muted && Math.abs(v.currentTime - t) < 0.05,
      t,
    ))
  )
    throw Error("toggle");
  await v.evaluate((v) => (v.currentTime = 5.6));
  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => document.querySelector("video").currentTime > 5.8,
  );
  console.log(
    page.url(),
    await v.evaluate((v) => [v.duration, v.muted, v.paused]),
    await page.locator(".sub").allInnerTexts(),
  );
  await shot("screen" + page.url().split("/").pop());
  await page.getByText(/silent$/).click();
  if (!(await v.evaluate((v) => v.muted && !v.paused && v.currentTime >= 5.8)))
    throw Error("silent");
  await page.getByText("All films").click();
}
await page.setViewportSize({ width: 390, height: 844 });
await shot("phone");
await page.locator(".row").first().click();
await shot("mobile");
await browser.close();
