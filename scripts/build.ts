/**
 * Writes dist/, the whole site: the page, the browser code as one bundle with
 * a content hash in its name (so it can be cached for good), and the icons.
 */
import { build } from "esbuild";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { page } from "../page.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = `${root}dist`;

await rm(dist, { recursive: true, force: true });
await mkdir(`${dist}/client`, { recursive: true });
await cp(`${root}public`, dist, { recursive: true });

const result = await build({
  absWorkingDir: root,
  entryPoints: ["client/arena.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  sourcemap: true,
  metafile: true,
  outdir: "dist/assets",
  entryNames: "[name]-[hash]",
});
const script = Object.keys(result.metafile.outputs).find((f) => f.endsWith(".js"));
if (!script) throw new Error("esbuild wrote no script");

await writeFile(`${dist}/index.html`, page(script.replace(/^dist/, "")));
for (const icon of ["numpad.svg", "arrows-out.svg"]) await cp(`${root}client/${icon}`, `${dist}/client/${icon}`);
