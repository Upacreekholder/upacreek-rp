# Upacreek RP

Главная страница и отдельный форум Upacreek RP. Форум доступен на `/forum.html`; аккаунты Google, темы и администрирование работают через Firebase Authentication и Realtime Database.

## Firebase

Firebase проект `upacreek-rp` уже создан. Google вход включён, Realtime Database создана, а правила опубликованы.

Веб-конфигурация Firebase находится в `firebase-config.js`. Эти значения предназначены для браузера и не являются секретными ключами. Доступ к базе ограничивают Firebase Authentication и `database.rules.json`.

Начальный администратор: `gmeilkom2@gmail.com`. Первый вход пользователя Google автоматически создаёт учётную запись Firebase; после входа главный администратор может выдавать и отзывать права другим адресам через админ-панель.

## GitHub Pages

Workflow `.github/workflows/deploy.yml` публикует сайт на GitHub Pages. Домен форума: `forum.upacreek.space` (записан в `CNAME`). В DNS панели домена `upacreek.space` добавьте запись `CNAME`: имя `forum`, значение `Upacreekholder.github.io`. После обновления DNS укажите домен в Settings → Pages репозитория и включите HTTPS.

## Изображения

Логотип находится в `public/Upacreek_logo.png`. Добавьте `Background.png` в `public/`, когда он будет готов; стили можно подключить к нему через `background-image` в `styles.css`.
