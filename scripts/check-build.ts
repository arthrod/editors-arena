/** Stops the build when dist/ is not a page that can start: its script or an icon missing, or named by another address. */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const script = readFileSync(`${dist}index.html`, "utf8").match(/<script type="module" src="([^"]+)"><\/script>/)?.[1];
if (!script || !/^\/assets\/arena-[^/]+\.js$/.test(script)) throw new Error(`index.html names its script as ${script}, not /assets/arena-<hash>.js`);
for (const file of [script, "/client/numpad.svg", "/client/arrows-out.svg"]) {
  if (!existsSync(dist + file.slice(1))) throw new Error(`dist${file} was not written`);
}
