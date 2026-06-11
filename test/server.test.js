import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { resolveFile } from "../scripts/serve.mjs";

const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"]
]);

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

await new Promise((resolve) => server.listen(0, resolve));
const { port } = server.address();
const base = `http://localhost:${port}`;

after(() => server.close());

describe("static server routing", () => {
  it("serves /src/tickets.js with 200 and correct content-type", async () => {
    const res = await fetch(`${base}/src/tickets.js`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /javascript/);
    const body = await res.text();
    assert.match(body, /export const tickets/);
  });

  it("serves public files at root paths", async () => {
    const res = await fetch(`${base}/index.html`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /html/);
  });

  it("returns 404 for unknown paths", async () => {
    const res = await fetch(`${base}/nope/missing.js`);
    assert.equal(res.status, 404);
  });

  it("blocks path traversal out of src", async () => {
    const res = await fetch(`${base}/src/../package.json`);
    assert.equal(res.status, 404);
  });
});
