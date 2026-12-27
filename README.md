# telegram-index

Страницы для мини-приложений Telegram: фигуры, собранные из букв. Все сразу: https://demoonmode.github.io/telegram-index/

| Папка | Что это | В Telegram |
|---|---|---|
| `flower` | цветок «для тебя» | https://t.me/fundownbot/flower |
| `peony` | пион, реагирует на касания | https://t.me/fundownbot/peony |
| `heart` | бьющееся сердце «люблю тебя» | ещё нет |
| `fuck` | кулак, который показывает фак | ещё нет |
| `cat` | кот, моргает и дёргает ухом | ещё нет |
| `skull` | ржущий череп | ещё нет |
| `poop` | весёлая какашка | ещё нет |

Во всех, кроме `flower`, текст можно заменить в ссылке: `.../heart/?t=Маша`.

## Как добавить новую

1. Описать фигуру в `src/shapes.mjs` и запустить `node src/build.mjs`, либо положить готовый `index.html` в свою папку.
2. Добавить `app-picture.png` (640x360) и карточку в `src/gallery.mjs`, запустить `node src/gallery.mjs`.
3. В @BotFather: `/newapp`, выбрать бота, указать `https://demoonmode.github.io/telegram-index/<папка>/` и короткое имя.
