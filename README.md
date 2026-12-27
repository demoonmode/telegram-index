# telegram-index

Страницы для мини-приложений Telegram. Каждая страница лежит в своей папке.

| Папка | Что это | В Telegram |
|---|---|---|
| `flower` | цветок из букв «для тебя» | https://t.me/fundownbot/flower |
| `peony` | пион из букв, реагирует на касания | https://t.me/fundownbot/peony |

## Как добавить новую

1. Создать папку, например `heart`, и положить в неё `index.html` и `app-picture.png` (640x360).
2. Адрес страницы: `https://demoonmode.github.io/telegram-index/heart/`.
3. В @BotFather: `/newapp`, выбрать бота, указать этот адрес и короткое имя `heart`.
4. В боте: `/button`, вставить ссылку `https://t.me/fundownbot/heart`.
