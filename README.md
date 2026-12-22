# Sonata Fitness — сайт

## Структура
- `server.js` — сервер: раздаёт сайт и пересылает заявки админу в Telegram
- `public/` — сайт (страницы, `css/`, `js/`, `img/`, `video/`)
- `.env` — токен бота и chat_id (создаётся вручную, никому не показывать)

## Что где менять
- Цены, тренеры, видео, достижения — `public/js/data.js`
- Реквизиты организации (для политики) — `public/js/cookie.js`, строка OPERATOR
- Видео главной — положить `hall.mp4` в `public/video/`

## Запуск (VS Code)
1. Установить Node.js 18+ (nodejs.org). Проверка: `node -v`
2. Создать бота: Telegram → @BotFather → /newbot → токен. Открыть бота, нажать Start.
3. chat_id: открыть в браузере `https://api.telegram.org/bot<ТОКЕН>/getUpdates`, найти `"chat":{"id":число}`.
4. Скопировать `.env.example` в `.env`, вписать токен и chat_id.
5. Проверка связи: `node server.js test`
6. Запуск: `node server.js` → http://localhost:3000 (остановка: Ctrl+C)
