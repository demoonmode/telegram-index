# telegram-index

Страницы для мини-приложений Telegram: фигуры, собранные из букв. Все сразу: https://demoonmode.github.io/telegram-index/

| Папка | Что это | В Telegram |
|---|---|---|
| `flower` | цветок «для тебя» | https://t.me/fundownbot/flower |
| `peony` | пион, реагирует на касания | https://t.me/fundownbot/peony |
| `heart` | бьющееся сердце «люблю тебя» | https://t.me/fundownbot/heart |
| `fuck` | кулак, который показывает фак | https://t.me/fundownbot/fuck |
| `cat` | кот, моргает и дёргает ухом | https://t.me/fundownbot/cat |
| `skull` | ржущий череп | https://t.me/fundownbot/skull |
| `poop` | весёлая какашка | https://t.me/fundownbot/poop |

Во всех, кроме `flower`, текст можно заменить в ссылке: `.../heart/?t=Маша`.

Без окна с кодом: `.../heart/?clean`, в Telegram `https://t.me/fundownbot/heart?startapp=clean`.

## Как добавить новую

1. Описать фигуру в `src/shapes.mjs` и запустить `node src/build.mjs`, либо положить готовый `index.html` в свою папку.
2. Добавить `app-picture.png` (640x360) и карточку в `src/gallery.mjs`, запустить `node src/gallery.mjs`.
3. В @BotFather: `/newapp`, выбрать бота, указать `https://demoonmode.github.io/telegram-index/<папка>/` и короткое имя.
