import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = new URL("../public/", import.meta.url);
const port = Number(process.env.PORT || 4173);

const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"]
]);

createServer(async (req, res) => {
  const rawPath = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
  const safePath = normalize(rawPath === "/" ? "/index.html" : rawPath).replace(/^(\.\.[/\\])+/, "");
  const fileUrl = new URL(`.${safePath}`, root);

  try {
    const body = await readFile(fileUrl);
    res.writeHead(200, { "content-type": types.get(extname(fileUrl.pathname)) || "text/plain; charset=utf-8" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}).listen(port, () => {
  console.log(`FieldDeck dev server: http://localhost:${port}`);
});
