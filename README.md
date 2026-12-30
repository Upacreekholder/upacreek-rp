# Upacreek RP

Главная страница и отдельный форум Upacreek RP. Форум доступен на `/forum.html`; аккаунты Google, темы и администрирование работают через Firebase Authentication и Realtime Database.

## Firebase

Firebase проект `upacreek-rp` уже создан. Google вход включён, Realtime Database создана, а правила опубликованы.

Веб-конфигурация Firebase находится в `firebase-config.js`. Эти значения предназначены для браузера и не являются секретными ключами. Доступ к базе ограничивают Firebase Authentication и `database.rules.json`.

Начальный администратор: `gmeilkom2@gmail.com`. Первый вход пользователя Google автоматически создаёт учётную запись Firebase; после входа главный администратор может выдавать и отзывать права другим адресам через админ-панель.

## Публикация на Firebase Hosting

Проект настроен для Firebase Hosting (`firebase.json`, `.firebaserc`): из корня репозитория выполните `firebase deploy --only hosting --project upacreek-rp`. После первого запуска добавьте адрес `upacreek-rp.web.app` в Firebase Console → Authentication → Settings → Authorized domains. Этот адрес также нужно разрешить для Google-входа.

Для автоматической публикации из GitHub Actions сначала настройте секрет Firebase service account в репозитории. Не добавляйте ключ аккаунта в файлы проекта.

## GitHub Pages

Workflow `.github/workflows/deploy.yml` продолжает публиковать копию на GitHub Pages.

## Изображения

Логотип находится в `public/Upacreek_logo.png`. Добавьте `Background.png` в `public/`, когда он будет готов; стили можно подключить к нему через `background-image` в `styles.css`.
