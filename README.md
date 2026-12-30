# Upacreek RP Forum

Статический форум для GitHub Pages с входом Google через Firebase Authentication, обсуждениями и базовой админ-панелью на Firebase Realtime Database.

## Firebase

Firebase проект `upacreek-rp` создан. Google вход включён, Realtime Database создана, а правила опубликованы.

Веб-конфигурация Firebase находится в `firebase-config.js`. Эти значения предназначены для браузера и не являются секретными ключами. Доступ к базе ограничивают Firebase Authentication и `database.rules.json`.

Начальный администратор: `gmeilkom2@gmail.com`. После входа он сможет выдавать и отзывать права другим адресам через админ-панель.

## GitHub Pages

Репозиторий: https://github.com/Upacreekholder/upacreek-rp

Workflow `.github/workflows/deploy.yml` публикует ветку `main` через GitHub Actions. В настройках **Settings → Pages** выберите **GitHub Actions** как источник публикации. Адрес сайта: https://upacreekholder.github.io/upacreek-rp/.

В Firebase Console → Authentication → Settings → Authorized domains добавьте `upacreekholder.github.io`.

## Изображения

Логотип находится в `public/Upacreek_logo.png`. Фон `Background.png` можно добавить в `public/`, когда он будет готов.
