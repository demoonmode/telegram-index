// node src/gallery.mjs  ->  index.html with a card for every page
import { writeFileSync } from "node:fs";
const cards = [["lily", "Лилия", "люблю тебя"], ["lilystem", "Лилия с бутонами", "самой нежной"], ["lilybunch", "Букет лилий", "для тебя"], ["higan", "Паучья лилия", "токийский гуль"], ["valley", "Ландыш", "мой ландыш"], ["valleybunch", "Букет ландышей", "самой нежной"], ["ribbonvalley", "Ландыш из лент", "мой ландыш"], ["rose", "Роза", "люблю тебя"], ["rosebud", "Бутон розы", "моя роза"], ["rosedome", "Роза под куполом", "люблю тебя"], ["fir", "Ёлка с игрушками", "с новым годом"], ["firsnow", "Ёлка в снегу", "зимняя сказка"], ["ribbonfir", "Ёлка из лент", "с новым годом"], ["ball", "Ёлочный шар", "с новым годом"], ["globe", "Снежный шар", "с новым годом"], ["car", "Машина", "subaru 22b"], ["sedan", "Седан", "ночной город"], ["wordheart", "Сердце из слов", "I love you"], ["loveyou", "Сердце из фраз", "I LOVE YOU"], ["cry", "Капсайз", "♡"], ["ribbon", "Сердце из лент", "love"], ["bouquet", "Букет", "с песней"], ["heart", "Сердце", "люблю тебя"], ["flower", "Цветок", "для тебя"], ["peony", "Пион", "для тебя"], ["fuck", "Фак", "пошёл ты"], ["cat", "Кот", "ты котик"], ["skull", "Череп", "ахаха"], ["poop", "Какашка", "это ты"],
  ["mail", "Письмо-сюрприз", "ждёт и открывается"], ["text", "Свой текст", "люблю тебя"], ["bottle", "Бутылка", "до дна"], ["bueno", "Буэно", "буэно"], ["butterfly", "Бабочка", "бабочки в животе"], ["forever", "Бесконечность", "навсегда"], ["kiss", "Призраки", "целую"],
  ["bear", "Мишка", "обними меня"], ["moon", "Луна", "сладких снов"], ["duck", "Утка", "кря кря"], ["pizza", "Пицца", "го жрать"], ["ring", "Колечко", "будь со мной"], ["dota", "Значок Доты", "дота"], ["moto", "Мотоцикл", "вжух"], ["joy", "Мурлыка", "мур"], ["nap", "Спящий котёнок", "сладких снов"], ["paw", "Лапка", "дай лапку"], ["pubg", "PUBG", "го в пабг"]];
writeFileSync(new URL("../index.html", import.meta.url), `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000"><title>Фигуры из букв</title>
<style>
  * { box-sizing: border-box; margin: 0; } body { background: #000; color: #e6e0e3; font: 300 16px/1.4 Inter, "SF Pro Display", Roboto, system-ui, sans-serif; padding: 28px 16px; }
  h1 { font-weight: 300; font-size: 22px; text-align: center; margin-bottom: 24px; }
  main { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; max-width: 1180px; margin: auto; }
  a { color: inherit; } div { background: #0d0e13; border: 1px solid #1c1a22; border-radius: 13px; overflow: hidden; }
  img { display: block; width: 100%; height: auto; aspect-ratio: 16/9; background: #000; } p { padding: 10px 14px 12px; } span { color: #85878e; } p a { margin-right: 12px; }
</style></head><body><h1>Фигуры из букв</h1><main>
${cards.map(([id, name, text]) => `<div><a href="${id}/"><img src="${id}/app-picture.png" alt="${name}" loading="lazy" width="640" height="360"></a><p>${name} <span>· ${text}</span><br>${id === "wordheart" || id === "loveyou" || id === "text" ? `<a href="${id}/">открыть</a>` : id === "mail" ? `<a href="mail/?color=plain">обычное</a><a href="mail/">любовное</a>` : `<a href="${id}/">с кодом</a><a href="${id}/?clean">без кода</a>`}</p></div>`).join("\n")}
</main></body></html>
`);
