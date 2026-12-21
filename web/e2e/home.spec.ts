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
  await page.goto("/");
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
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.getByLabel("To", { exact: true })).toHaveValue("2022-12");
});
test("retry recovers after bad manifest", async ({ page }) => {
  await page.route("**/manifest.json", (route) => route.fulfill({ json: {} }), {
    times: 1,
  });
  await page.goto("/");
  await page.getByText("Retry").click();
  await expect(page.locator("h1")).toHaveText("Basin explorer");
});

test("the SVG storage path breaks at the absent month", async ({ page }) => {
  await page.goto("/#/explore?from=2021-01&to=2021-05&month=2021-03");
  const path = page
    .locator(".graph")
    .first()
    .locator('path[stroke="#008577"][fill="none"]');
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
