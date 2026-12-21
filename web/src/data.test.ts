import { expect, test, vi, afterEach } from "vitest";
import { smooth, load } from "./data";
afterEach(() => {
  vi.unstubAllGlobals();
});
test("invalid release manifest", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ release: "demo-v1" }))
      .mockResolvedValueOnce(Response.json({})),
  );
  await expect(load(new AbortController().signal)).rejects.toThrow(
    "Invalid demo manifest",
  );
});
test("timeout stops requests", async () => {
  vi.stubGlobal(
    "fetch",
    (_: string, { signal }: { signal: AbortSignal }) =>
      new Promise((_, reject) =>
        signal.addEventListener("abort", () => reject(signal.reason)),
      ),
  );
  await expect(load(new AbortController().signal, 10)).rejects.toMatchObject({
    name: "TimeoutError",
  });
});
test("trailing mean never bridges missing values", () => {
  expect(smooth([3, 6, 9, null, 12])).toEqual([null, null, 6, null, null]);
});
