import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function download(page: Page) {
  const pending = page.waitForEvent("download");
  await page.getByText("Export CSV").click();
  const file = await pending;
  return readFile(await file.path(), "utf8");
}
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.route("**/*", (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1"
      ? route.continue()
      : route.abort(),
  );
});
test("classroom walkthrough", async ({ page }, info) => {
  await page.goto("/#/explore");
  await expect(
    page.getByRole("heading", { name: "Basin explorer" }),
  ).toBeVisible();
  await expect(page.locator(".plot svg")).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  await page.screenshot({ path: info.outputPath("home.png"), fullPage: true });
  await page
    .locator(".pin")
    .filter({ hasText: "Reed Vale" })
    .click({ timeout: 4000 });
  const basin = page.getByLabel("Basin", { exact: true });
  await expect(basin).toHaveValue("r2");
  await basin.press("ArrowUp");
  await expect(basin).toHaveValue("r1");
  await page.goBack();
  await expect(basin).toHaveValue("r2");
  await page.getByLabel("From", { exact: true }).selectOption("2021-01");
  await page.getByLabel("To", { exact: true }).selectOption("2021-05");
  const shared = page.url();
  await page.reload();
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await expect(page.locator("tbody")).toContainText("Unavailable");
  const first = await download(page);
  const lines = first.split("\r\n").slice(1);
  expect(lines.length).toBe(5);
  for (const [i, line] of lines.entries()) {
    const [m, r, k, v, u, status] = line.split(",");
    expect([r, k, u]).toEqual(["r2", "tws", "mm"]);
    expect(line).toContain("demo-v1,true");
    const cells = await page
      .locator("tbody tr")
      .nth(i)
      .locator("th,td")
      .allTextContents();
    expect(cells.slice(0, 3)).toEqual([m, v || "Unavailable", status]);
  }
  await page.getByLabel("3-month mean").click();
  await expect(page.getByLabel("3-month mean")).toBeChecked();
  expect(await download(page)).toEqual(first);
  await page.getByText("Methods", { exact: true }).click();
  await page.reload();
  await expect(page.getByText("Signal processing lab")).toBeVisible();
  await page.getByText("Sources", { exact: true }).click();
  await page.reload();
  await expect(page.getByText("Fictional classroom data")).toBeVisible();
  await page.goto(shared);
  await expect(basin).toHaveValue("r2");
  expect(await download(page)).toEqual(first);
  await page.getByLabel("Metric", { exact: true }).selectOption("depth");
  await expect(page.locator("caption")).toContainText("Well depth in m");
  await expect(page.locator(".graph")).toHaveText([
    /Storage anomaly \(mm\)/,
    /Well depth \(m\)/,
    /Rainfall \(mm\/month\)/,
  ]);
});
test("zero, missing and corrected ranges", async ({ page }) => {
  await page.goto("/#/explore?month=2020-01");
  await expect(page.locator(".number").first()).toHaveText("0 mm");
  await page.goto("/#/explore?month=2021-03");
  await expect(page.locator(".number").first()).toHaveText("Unavailable");
  await page.goto("/#/explore?from=2022-01&to=2020-01");
  await expect(
    page.getByRole("status").filter({ hasText: "Unsupported filters" }),
  ).toBeVisible();
  await expect(page.getByLabel("To", { exact: true })).toHaveValue("2022-12");
});
test("retry recovers after bad manifest", async ({ page }) => {
  await page.route("**/manifest.json", (route) => route.fulfill({ json: {} }), {
    times: 1,
  });
  await page.goto("/#/explore");
  await page.getByText("Retry").click();
  await expect(
    page.getByRole("heading", { name: "Basin explorer" }),
  ).toBeVisible();
});

test("the SVG storage path breaks at the absent month", async ({ page }) => {
  await page.goto("/#/explore?from=2021-01&to=2021-05&month=2021-03");
  const path = page
    .locator(".graph")
    .first()
    .locator('path[stroke="#76efd7"][fill="none"]');
  await expect(path.first()).toBeAttached();
  const commands = await path.evaluateAll((nodes) =>
    nodes.map((n) => n.getAttribute("d")),
  );
  expect(
    commands.some((d) => d && (d.match(/M/g) ?? []).length >= 2),
  ).toBeTruthy();
  await page.getByLabel("Next observation").click();
  await expect(page.getByLabel("Month", { exact: true })).toHaveAttribute(
    "aria-valuetext",
    "Apr 2021",
  );
});

test("animated overview shares playback, basin and scroll state", async ({
  page,
}, info) => {
  await page.goto("/#/overview");
  await expect(page.locator(".scene")).toBeVisible();
  await page.waitForTimeout(1650);
  await page.screenshot({ path: info.outputPath("overview.png") });
  const date = page.locator(".ticker strong");
  await expect(date).toHaveText("Oct 2022");
  await page.getByRole("button", { name: "Play timeline" }).click();
  await expect(date).toHaveText("Nov 2022");
  await page.getByRole("button", { name: "Pause timeline" }).click();
  await page.locator(".reading").click();
  await expect(page.locator(".measure")).toContainText("+26");
  await page.getByRole("button", { name: "Explore basins" }).click();
  await expect(page).toHaveURL(/#\/explore\?.*region=r2.*month=2022-11/);
  await expect(page.locator(".explorerTitle")).toBeInViewport();
  await expect(page.locator(".number").first()).toHaveText("+26 mm");
  await page.waitForTimeout(1100);
  await page.screenshot({ path: info.outputPath("explorer.png") });
  await page.getByRole("link", { name: "Landscape", exact: true }).click();
  await expect(page.locator(".scene h1")).toBeInViewport();
});
test("reduced motion disables autonomous effects without blocking navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/overview");
  await expect(page.locator(".site")).toHaveClass(/still/);
  await expect(page.locator(".beacon")).toHaveCSS("animation-name", "none");
  await page.getByLabel("Overview month").press("Home");
  await expect(page.locator(".ticker strong")).toHaveText("Jan 2020");
  await expect(page.locator(".measure")).toHaveText("0 mm");
  await page.getByRole("button", { name: "Explore basins" }).click();
  await expect(page.locator(".explorerTitle")).toBeInViewport();
});

test("world, underwater video and aquifer walkthrough", async ({
  page,
}, info) => {
  await page.goto("/#/globe");
  await page.getByLabel("Center demo basins").click();
  await expect(page.locator("output")).toContainText("79° E");
  await page.locator(".sphere canvas").press("ArrowLeft");
  await expect(page.locator("output")).toContainText("71° E");
  await page.getByLabel("Zoom in").click();
  await page.getByLabel("Center demo basins").click();
  await page.waitForTimeout(1200);
  const shot = async (name: string) => {
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await page.screenshot({ path: info.outputPath(name + ".png") });
  };
  await shot("globe");
  await page.getByText("Basin details").click();
  await expect(page.locator(".explorerTitle")).toBeInViewport();
  await expect
    .poll(() =>
      page
        .locator("video")
        .evaluate((v) => (v as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0.2);
  await page.getByLabel("Pause water video").click();
  await expect(page.locator("video")).toHaveJSProperty("paused", true);
  await page.getByLabel("Play water video").click();
  await page.getByLabel("Full screen water video").click();
  await expect
    .poll(() => page.evaluate(() => document.fullscreenElement?.tagName))
    .toBe("VIDEO");
  await page.evaluate(() => document.exitFullscreen());
  await page.getByRole("link", { name: "Methods", exact: true }).click();
  await page.waitForTimeout(1250);
  await shot("methods");
  await expect(page.locator(".level")).toContainText("10.6 m");
  await page.getByLabel("Later month").click();
  await expect(page.locator(".level")).toContainText("No reading");
  await expect(page.locator(".tube div")).toHaveCount(0);
  await page.getByLabel("Play readings").click();
  await expect(page.locator(".level")).toContainText("12 m");
  await page.getByLabel("Pause readings").click();
  await page.getByRole("link", { name: "Sources", exact: true }).click();
  await page.waitForTimeout(1500);
  await shot("sources");
  await page.getByRole("button", { name: "Data guide" }).click();
  await expect(page.locator(".dataSheet")).toBeInViewport();
});

test("the default globe drives every basin view", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.locator(".inspector h1")).toHaveText("Amber Bend");
  await expect(page.locator(".point0 strong")).toHaveText("+28 mm");
  await expect(page.locator(".point1 strong")).toHaveText("+35 mm");
  await page.waitForTimeout(1200);
  await page.screenshot({
    path: info.outputPath("landing.png"),
    fullPage: true,
  });
  const globe = await page.locator(".sphere canvas").elementHandle();
  await page.getByLabel("Select Reed Vale").locator(".pointTag").click();
  await expect(page.locator(".inspector h1")).toHaveText("Reed Vale");
  await expect(page.locator(".signalList")).toContainText("10.25 m");
  await expect(page.locator(".signalList")).toContainText("91 mm/month");
  await expect(page.locator(".signalList")).toContainText("+35 mm");
  await page.getByRole("button", { name: /Well depth/ }).click();
  await expect(page.locator(".point1 strong")).toHaveText("10.25 m");
  await page.getByLabel("Next month").click();
  await expect(page.locator(".point1 strong")).toHaveText("No reading");
  await page.getByLabel("Previous month").click();
  const csv = await download(page);
  expect(csv).toContain("2022-10,r2,depth,10.25,m,ok");
  await page.getByText("Basin details").click();
  await expect(page.getByLabel("Basin", { exact: true })).toHaveValue("r2");
  await expect(page.getByLabel("Metric", { exact: true })).toHaveValue("depth");
  expect(await download(page)).toEqual(csv);
  expect(
    await globe!.evaluate(
      (el) => el === document.querySelector(".sphere canvas"),
    ),
  ).toBe(true);
  await page.getByLabel("Close panel").click();
  await expect(page.locator(".point1 strong")).toHaveText("10.25 m");
  await page.reload();
  await expect(page.locator(".inspector h1")).toHaveText("Reed Vale");
  await page.getByLabel("Select Amber Bend").press("Enter");
  await expect(page.locator(".inspector h1")).toHaveText("Amber Bend");
  await page.goBack();
  await expect(page.locator(".inspector h1")).toHaveText("Reed Vale");
  for (let i = 0; i < 5; i++) await page.getByLabel("Rotate east").click();
  await expect(page.locator(".geoPoint:visible")).toHaveCount(0);
  await page.getByLabel("Center demo basins").click();
  await expect(page.locator(".geoPoint:visible")).toHaveCount(2);
});
test("globe timeline preserves zero, gaps and selected metric during playback", async ({
  page,
}) => {
  await page.goto("/#/globe?month=2020-01");
  await expect(page.locator(".point0 strong")).toHaveText("0 mm");
  await page.getByLabel("Play timeline").click();
  await expect(page.locator(".point0 strong")).toHaveText("-8 mm");
  await page.getByLabel("Pause timeline").click();
  await page.goto("/#/globe?month=2021-03");
  await expect(page.locator(".signalList strong").first()).toHaveText(
    "No reading",
  );
  await expect(page.locator(".point0 strong")).toHaveText("No reading");
});
