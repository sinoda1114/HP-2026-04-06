import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

/** `_headers` の書式のうち、このサイトが使うパス指定だけを読む。 */
function parseHeaders(text) {
  return text
    .trim()
    .split(/\n\n+/)
    .map((block) => block.split("\n"))
    .filter(([pattern]) => pattern.startsWith("/"))
    .map(([pattern, ...lines]) => ({
      applies: pattern.endsWith("*")
        ? (url) => url.startsWith(pattern.slice(0, -1))
        : (url) => url === pattern,
      entries: lines.map((line) => line.trim().split(/:\s+(.*)/s).slice(0, 2)),
    }));
}

/**
 * Cloudflare Pages の配信規則のうち、このサイトが頼るものを手元で再現する connect ミドルウェア。
 * 対象は `.html` の省略、404.html、`_redirects`、`_headers`。
 *
 * @param {string} directory
 * @returns {(request: import("node:http").IncomingMessage, response: import("node:http").ServerResponse) => void}
 */
export function servePages(directory) {
  const root = path.resolve(directory);
  const read = (file) => readFileSync(path.join(root, file));

  return (request, response) => {
    const { pathname, search } = new URL(request.url ?? "/", "http://localhost");
    const redirectTo = (location, status) => {
      response.writeHead(status, { Location: location }).end();
    };

    const redirect = read("_redirects")
      .toString()
      .trim()
      .split("\n")
      .map((line) => line.split(/\s+/))
      .find(([from]) => from === pathname);
    if (redirect) return redirectTo(redirect[1], Number(redirect[2]));
    if (pathname.endsWith("/") && existsSync(path.join(root, `${pathname.slice(0, -1)}.html`))) {
      return redirectTo(pathname.slice(0, -1) + search, 308);
    }
    if (pathname.endsWith(".html")) {
      return redirectTo(pathname.replace(/(index)?\.html$/, "") + search, 308);
    }

    const name = pathname === "/" ? "index.html" : pathname.slice(1);
    const isServable = (file) =>
      !file.startsWith("_") &&
      path.join(root, file).startsWith(root + path.sep) &&
      existsSync(path.join(root, file)) &&
      statSync(path.join(root, file)).isFile();
    const file = [name, `${name}.html`].find(isServable);

    response.statusCode = file ? 200 : 404;
    response.setHeader("Content-Type", TYPES[path.extname(file ?? "404.html")] ?? "application/octet-stream");
    for (const rule of parseHeaders(read("_headers").toString())) {
      if (rule.applies(pathname)) {
        for (const [key, value] of rule.entries) response.setHeader(key, value);
      }
    }
    response.end(read(file ?? "404.html"));
  };
}
