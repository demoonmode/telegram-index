// node src/build.mjs  ->  <name>/index.html for every shape in shapes.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import bright from "./shapes.mjs";
import quiet from "./quiet.mjs";
let drafts = {}; try { drafts = (await import("./drafts.mjs")).default; } catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }   // local only
const shapes = { ...bright, ...quiet, ...drafts };
const here = new URL(".", import.meta.url), engine = readFileSync(new URL("engine.html", here), "utf8");
const own = ["heart", "fuck", "bouquet", "ribbon"];   // pages with an engine of their own: src/<name>.html
const start = name => readFileSync(new URL("start.html", here), "utf8").replace("/*MUSIC*/false", () => String(name === "bouquet"));   // the song is usual only in the bouquet
const PAGES = JSON.stringify([...own, ...Object.keys({ ...bright, ...quiet })]);
for (const name of own) writeFileSync(new URL(`../${name}/index.html`, here), readFileSync(new URL(`${name}.html`, here), "utf8").replace("<!--START-->", () => start(name)).replace("/*PAGES*/", () => PAGES));
for (const [name, s] of Object.entries(shapes)) {
  const { title, word, wind, burst, sway, turn, soft, says } = s;
  const parts = { "/*TITLE*/": title, "/*NAME*/": name, "<!--START-->": start(name), "/*PAGES*/": PAGES, "/*SHAPE*/": JSON.stringify({ title, word, wind, burst, sway, turn, soft, says }), "/*MAP*/": s.glsl.trim(), "/*CODE*/": s.code };
  let page = engine;
  for (const [mark, text] of Object.entries(parts)) { if (!page.includes(mark)) throw new Error(mark); page = page.replaceAll(mark, () => text); }
  mkdirSync(new URL(`../${name}/`, here), { recursive: true }); writeFileSync(new URL(`../${name}/index.html`, here), page);
  console.log(name, (page.length / 1024).toFixed(0) + " KB");
}
