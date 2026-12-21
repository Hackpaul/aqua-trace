import process from "node:process";
import { createServer, preview } from "vite";

const [, , mode, port] = process.argv;
const options = {
  open: process.platform === "win32" && mode !== "smoke" && !process.env.CI,
  host: "127.0.0.1",
  port: Number(port),
  strictPort: true,
};
const server =
  mode === "preview"
    ? await preview({ preview: options })
    : await createServer({ server: options });
if (mode !== "preview") await server.listen();
server.printUrls();
if (mode === "smoke") {
  try {
    const response = await globalThis.fetch("http://127.0.0.1:" + port + "/");
    if (!response.ok || !(await response.text()).includes("AquaTrace"))
      throw Error("Launch failed");
  } finally {
    await server.close();
  }
}
