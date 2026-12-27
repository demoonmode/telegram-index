// node src/gallery.mjs  ->  index.html with a card for every page
import { writeFileSync } from "node:fs";
const cards = [["heart", "Сердце", "люблю тебя"], ["flower", "Цветок", "для тебя"], ["peony", "Пион", "для тебя"], ["fuck", "Фак", "пошёл ты"], ["cat", "Кот", "ты котик"], ["skull", "Череп", "ахаха"], ["poop", "Какашка", "это ты"]];
writeFileSync(new URL("../index.html", import.meta.url), `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000"><title>Фигуры из букв</title>
<style>
  * { box-sizing: border-box; margin: 0; } body { background: #000; color: #e6e0e3; font: 300 16px/1.4 Inter, "SF Pro Display", Roboto, system-ui, sans-serif; padding: 28px 16px; }
  h1 { font-weight: 300; font-size: 22px; text-align: center; margin-bottom: 24px; }
  main { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; max-width: 1180px; margin: auto; }
  a { color: inherit; text-decoration: none; background: #0d0e13; border: 1px solid #1c1a22; border-radius: 13px; overflow: hidden; }
  a:hover, a:focus-visible { border-color: #6d6c75; } img { display: block; width: 100%; aspect-ratio: 16/9; background: #000; } p { padding: 10px 14px 12px; } span { color: #85878e; }
</style></head><body><h1>Фигуры из букв</h1><main>
${cards.map(([id, name, text]) => `<a href="${id}/"><img src="${id}/app-picture.png" alt="" loading="lazy" width="640" height="360"><p>${name} <span>· ${text}</span></p></a>`).join("\n")}
</main></body></html>
`);
