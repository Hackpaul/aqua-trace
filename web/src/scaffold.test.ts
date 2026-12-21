import { expect, test } from "vitest";
import html from "../index.html?raw";

test("document includes a mount point and mobile viewport", () => {
  expect(html).toContain('id="root"');
  expect(html).toContain("width=device-width");
});
