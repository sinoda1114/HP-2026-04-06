import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const serverBuild = path.join(root, ".ssr");
const viteMetadata = path.join(dist, ".vite");

const manifest = JSON.parse(await readFile(path.join(viteMetadata, "manifest.json"), "utf8"));
const entry = manifest["src/entry-client.tsx"];
if (!entry?.file || !Array.isArray(entry.css) || entry.css.length === 0) {
  throw new Error("Viteのマニフェストに src/entry-client.tsx のJSまたはCSSがありません。");
}
const { renderSite } = await import(pathToFileURL(path.join(serverBuild, "entry-server.js")).href);

const files = renderSite({
  scripts: [`/${entry.file}`],
  styles: entry.css.map((file) => `/${file}`),
});

for (const { file, body } of files) {
  const target = path.join(dist, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
}

await rm(serverBuild, { recursive: true });
await rm(viteMetadata, { recursive: true });
