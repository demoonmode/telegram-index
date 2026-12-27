// node src/build.mjs  ->  <name>/index.html for every shape in shapes.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import bright from "./shapes.mjs";
import quiet from "./quiet.mjs";
const shapes = { ...bright, ...quiet };
const here = new URL(".", import.meta.url), engine = readFileSync(new URL("engine.html", here), "utf8");
for (const [name, s] of Object.entries(shapes)) {
  const { title, word, wind, burst, sway, turn, soft } = s;
  const parts = { "/*TITLE*/": title, "/*NAME*/": name, "/*PAGES*/": JSON.stringify(Object.keys(shapes)), "/*SHAPE*/": JSON.stringify({ title, word, wind, burst, sway, turn, soft }), "/*MAP*/": s.glsl.trim(), "/*CODE*/": s.code };
  let page = engine;
  for (const [mark, text] of Object.entries(parts)) { if (!page.includes(mark)) throw new Error(mark); page = page.replaceAll(mark, () => text); }
  mkdirSync(new URL(`../${name}/`, here), { recursive: true }); writeFileSync(new URL(`../${name}/index.html`, here), page);
  console.log(name, (page.length / 1024).toFixed(0) + " KB");
}
