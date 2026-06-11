import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const publicRoot = new URL("../public/", import.meta.url);
const srcRoot = new URL("../src/", import.meta.url);
const port = Number(process.env.PORT || 4173);

const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"]
]);

function resolveFile(rawPath) {
  const safePath = normalize(rawPath === "/" ? "/index.html" : rawPath).replace(/^(\.\.[/\\])+/, "");
  if (safePath.startsWith("/src/")) {
    return new URL(`.${safePath.slice(4)}`, srcRoot);
  }
  return new URL(`.${safePath}`, publicRoot);
}

const server = createServer(async (req, res) => {
  const rawPath = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
  const fileUrl = resolveFile(rawPath);

  try {
    const body = await readFile(fileUrl);
    res.writeHead(200, { "content-type": types.get(extname(fileUrl.pathname)) || "text/plain; charset=utf-8" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
});

const isMain = process.argv[1] && new URL(process.argv[1], "file://").pathname === new URL(import.meta.url).pathname;
if (isMain) {
  server.listen(port, () => {
    console.log(`FieldDeck dev server: http://localhost:${port}`);
  });
}

export { server, resolveFile };
