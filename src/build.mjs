// node src/build.mjs  ->  <name>/index.html for every shape in shapes.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import bright from "./shapes.mjs";
import quiet from "./quiet.mjs";
import bloom from "./bloom.mjs";
import bottle from "./bottle.mjs";
import bueno from "./bueno.mjs";
import dota from "./dota.mjs";
import moto from "./moto.mjs";
import joy from "./joy.mjs";
import nap from "./nap.mjs";
import paw from "./paw.mjs";
import pubg from "./pubg.mjs";
let drafts = {}; try { drafts = (await import("./drafts.mjs")).default; } catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }   // local only
const shapes = { ...bright, ...quiet, bottle, bueno, dota, moto, joy, nap, paw, pubg, ...drafts };
const here = new URL(".", import.meta.url), engine = readFileSync(new URL("engine.html", here), "utf8");
const own = ["heart", "fuck", "bouquet", "ribbon", "ribbonfir", "ribbonvalley", "car", "sedan", "wordheart", "galaxy", "helix", "loveyou", "peony", "flower", "cry", "mail", "text"];   // pages with an engine of their own: src/<name>.html
const start = name => readFileSync(new URL("start.html", here), "utf8").replace("/*MUSIC*/0", () => ({ bouquet: "1", cry: "11", dota: "16" })[name] ?? "0");   // these have a song of their own
const PAGES = JSON.stringify([...own, ...Object.keys({ ...bright, ...quiet, bottle, bueno, dota, moto, joy, nap, paw, pubg, ...bloom })]);
for (const name of own) mkdirSync(new URL(`../${name}/`, here), { recursive: true }), writeFileSync(new URL(`../${name}/index.html`, here), readFileSync(new URL(`${name}.html`, here), "utf8").replace("<!--START-->", () => start(name)).replace("/*PAGES*/", () => PAGES));
for (const [name, s] of Object.entries(shapes)) {
  const { title, word, wind, burst, sway, turn, soft, says, heavy, cell, back, calm } = s, film = s.film && "data:image/webp;base64," + readFileSync(new URL(s.film, here)).toString("base64");
  const parts = { "/*TITLE*/": title, "/*NAME*/": name, "<!--START-->": start(name), "/*PAGES*/": PAGES, "/*SHAPE*/": JSON.stringify({ title, word, wind, burst, sway, turn, soft, says, heavy, cell, back, calm, film }), "/*MAP*/": s.glsl.trim(), "/*CODE*/": s.code };
  let page = engine;
  for (const [mark, text] of Object.entries(parts)) { if (!page.includes(mark)) throw new Error(mark); page = page.replaceAll(mark, () => text); }
  mkdirSync(new URL(`../${name}/`, here), { recursive: true }); writeFileSync(new URL(`../${name}/index.html`, here), page);
  console.log(name, (page.length / 1024).toFixed(0) + " KB");
}
// Flowers, firs and christmas balls share one page
const page3d = readFileSync(new URL("bloom.html", here), "utf8"), models = readFileSync(new URL("bloom-models.js", here), "utf8").trim();
for (const [name, { title, word, move, code }] of Object.entries(bloom)) {
  const parts = { "<!--START-->": start(name), "/*MODELS*/": models, "/*NAME*/": name, "/*PAGES*/": PAGES, "/*SHAPE*/": JSON.stringify({ title, word, ...move }), "/*CODE*/": code };
  let page = page3d;
  for (const [mark, text] of Object.entries(parts)) { if (!page.includes(mark)) throw new Error(mark); page = page.replaceAll(mark, () => text); }
  mkdirSync(new URL(`../${name}/`, here), { recursive: true }); writeFileSync(new URL(`../${name}/index.html`, here), page);
  console.log(name, (page.length / 1024).toFixed(0) + " KB");
}
