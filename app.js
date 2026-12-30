import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import { getDatabase, ref, get, set, push, remove, onValue } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js';
import { firebaseConfig } from './firebase-config.js';

const INITIAL_ADMIN = 'gmeilkom2@gmail.com';
const defaults = [
  { id: 'news', title: 'НОВОСТИ ПРОЕКТА', icon: '◉', forums: [['Обновления Upacreek', 'Главные новости, патчноуты и планы проекта.'], ['События и конкурсы', 'Анонсы мероприятий и итоги конкурсов.']] },
  { id: 'community', title: 'СООБЩЕСТВО', icon: '✳', forums: [['Общий раздел', 'Знакомься, общайся и делись впечатлениями.'], ['Предложения по улучшению', 'Идеи, которые помогут сделать проект лучше.'], ['Вопросы и помощь', 'Ответы на частые вопросы сообщества.']] },
  { id: 'game', title: 'ИГРОВОЙ МИР', icon: '⌁', forums: [['Жалобы', 'Сообщи о нарушении правил проекта.'], ['Заявки и обращения', 'Обращения к администрации и игровые заявки.'], ['Организации', 'Набор, новости и жизнь организаций.']] },
  { id: 'offtopic', title: 'ТВОРЧЕСТВО И ОБЩЕНИЕ', icon: '✦', forums: [['Медиа и творчество', 'Скриншоты, видео, арты и истории игроков.'], ['Свободная тема', 'Общение на любые темы.']] }
];
let db = null;
let auth = null;
let user = null;
let isAdmin = false;
let categories = defaults.slice();
let topics = {};
const $ = function (selector) { return document.querySelector(selector); };
const escapeHtml = function (value) {
  const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return chars[ch]; });
};
function toast(message) {
  const box = $('#toast');
  if (!box) return;
  box.textContent = message;
  box.classList.add('show');
  window.setTimeout(function () { box.classList.remove('show'); }, 3500);
}
function render() {
  const root = $('#categoryList');
  if (!root) return;
  root.innerHTML = '';
  let total = 0;
  categories.forEach(function (category) {
    const section = document.createElement('section');
    section.className = 'category';
    const heading = document.createElement('div');
    heading.className = 'category-title';
    heading.textContent = category.title;
    const count = document.createElement('small');
    count.textContent = String((category.forums || []).length) + ' РАЗДЕЛА';
    heading.appendChild(count);
    section.appendChild(heading);
    (category.forums || []).forEach(function (forum) {
      const matching = Object.values(topics).filter(function (topic) { return topic.categoryId === category.id && topic.forum === forum[0]; });
      total += matching.length;
      const row = document.createElement('div');
      row.className = 'forum-row';
      let previews = '';
      matching.slice(0, 2).forEach(function (topic) {
        previews += '<p class="topic-preview">↳ <b>' + escapeHtml(topic.title) + '</b> · ' + escapeHtml(topic.authorName || 'Игрок') + '</p>';
      });
      row.innerHTML = '<div class="forum-icon">' + escapeHtml(category.icon || '◉') + '</div>' +
        '<div class="forum-main"><h3>' + escapeHtml(forum[0]) + '</h3><p>' + escapeHtml(forum[1] || 'Общение и новости сообщества Upacreek RP.') + '</p>' + previews + '</div>' +
        '<div class="forum-count"><b>' + matching.length + '</b>тем<br>0 ответов</div>';
      section.appendChild(row);
    });
    root.appendChild(section);
  });
  if ($('#statTopics')) $('#statTopics').textContent = total.toLocaleString('ru-RU');
  if ($('#statMembers')) $('#statMembers').textContent = user ? '1+' : '—';
}
function updateAccount() {
  const area = $('#account');
  if (!area) return;
  if (!user) {
    area.innerHTML = '<button class="login" id="loginBtn">Войти / зарегистрироваться <span>↗</span></button>';
    $('#loginBtn').onclick = login;
    $('#adminEntry').hidden = true;
    return;
  }
  area.innerHTML = '<button class="login" id="logoutBtn">' + escapeHtml(user.displayName || user.email) + '　↗</button>';
  $('#logoutBtn').onclick = function () { signOut(auth); };
  $('#adminEntry').hidden = !isAdmin;
  $('#statMembers').textContent = '1+';
}
async function login() {
  if (!auth) { toast('Сервис входа сейчас недоступен. Попробуйте обновить страницу.'); return; }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/web-storage-unsupported'].includes(error.code)) {
      try { await signInWithRedirect(auth, provider); return; } catch (redirectError) { error = redirectError; }
    }
    const messages = {
      'auth/popup-closed-by-user': 'Окно входа закрыто. Нажмите кнопку и повторите вход.',
      'auth/unauthorized-domain': 'Домен форума не разрешён в Firebase Authentication.',
      'auth/operation-not-allowed': 'В Firebase выключен вход через Google.',
      'auth/network-request-failed': 'Не удалось подключиться к Firebase. Проверьте интернет.'
    };
    toast(messages[error.code] || 'Не удалось войти через Google (' + (error.code || 'ошибка') + ').');
  }
}
function openTopicDialog() {
  if (!user) { toast('Первый вход через Google создаёт аккаунт.'); login(); return; }
  const select = $('#topicCategory');
  select.innerHTML = '';
  categories.forEach(function (category) {
    (category.forums || []).forEach(function (forum) {
      const option = document.createElement('option');
      option.value = category.id + '|' + forum[0];
      option.textContent = category.title + ' — ' + forum[0];
      select.appendChild(option);
    });
  });
  $('#topicDialog').showModal();
}
$('#newTopicBtn').onclick = openTopicDialog;
$('#sideJoin').onclick = login;
$('#loginBtn').onclick = login;
$('#topicForm').onsubmit = async function (event) {
  event.preventDefault();
  if (!db || !user) { toast('Войдите через Google, чтобы опубликовать тему.'); return; }
  const parts = $('#topicCategory').value.split('|');
  const topic = { categoryId: parts[0], forum: parts.slice(1).join('|'), title: $('#topicTitle').value.trim(), body: $('#topicBody').value.trim(), authorName: user.displayName || user.email, authorUid: user.uid, createdAt: Date.now() };
  try {
    await push(ref(db, 'topics'), topic);
    event.target.reset();
    $('#topicDialog').close();
    toast('Тема опубликована.');
  } catch (error) { toast('Не удалось опубликовать тему (' + (error.code || 'ошибка') + ').'); }
};
$('#adminBtn').onclick = function () { $('#adminDialog').showModal(); showAdminTab('overview'); };
$('#adminClose').onclick = function () { $('#adminDialog').close(); };
document.querySelectorAll('.tab').forEach(function (button) { button.onclick = function () { showAdminTab(button.dataset.tab); }; });
function showAdminTab(tab) {
  document.querySelectorAll('.tab').forEach(function (button) { button.classList.toggle('active', button.dataset.tab === tab); });
  const panel = $('#adminPanel');
  panel.className = 'admin-content';
  if (!isAdmin) { panel.textContent = 'Войдите под аккаунтом администратора.'; return; }
  if (tab === 'overview') {
    panel.innerHTML = '<p>Добро пожаловать, ' + escapeHtml(user.displayName || user.email) + '.</p>' +
      '<div class="admin-item"><span>Категорий форума</span><b>' + categories.length + '</b></div>' +
      '<div class="admin-item"><span>Тем в базе данных</span><b>' + Object.keys(topics).length + '</b></div>' +
      '<p>Управляйте разделами, темами и доступом во вкладках выше.</p>';
    return;
  }
  if (tab === 'admins') {
    panel.textContent = 'Загружаю список аккаунтов…';
    Promise.all([get(ref(db, 'adminsByUid')), get(ref(db, 'profiles'))]).then(function (results) {
      const adminMap = results[0].val() || {};
      const profileMap = results[1].val() || {};
      const rows = Object.entries(profileMap);
      let adminRows = '';
      Object.keys(adminMap).forEach(function (uid) {
        adminRows += '<div class="admin-item"><span>' + escapeHtml((profileMap[uid] && profileMap[uid].email) || uid) + '</span><button data-remove-admin="' + escapeHtml(uid) + '">Убрать доступ</button></div>';
      });
      panel.innerHTML = '<p>Выдать права можно аккаунту, который уже входил на форум через Google.</p>' +
        '<div class="admin-item"><span>' + INITIAL_ADMIN + '</span><b>главный администратор</b></div>' +
        (adminRows || '<p>Дополнительных администраторов пока нет.</p>') +
        '<div class="admin-actions"><input id="adminEmail" type="email" placeholder="почта Google аккаунта"><button class="create-topic" id="grantAdmin">Выдать доступ</button></div>' +
        '<p>Зарегистрировано аккаунтов: ' + rows.length + '.</p>';
      $('#grantAdmin').onclick = async function () {
        const email = $('#adminEmail').value.trim().toLowerCase();
        const match = rows.find(function (entry) { return (entry[1].email || '').toLowerCase() === email; });
        if (!email.includes('@')) { toast('Введите корректную почту.'); return; }
        if (email === INITIAL_ADMIN) { toast('Это главный администратор.'); return; }
        if (!match) { toast('Пользователь должен сначала войти на форум через Google.'); return; }
        try { await set(ref(db, 'adminsByUid/' + match[0]), true); toast('Права администратора выданы.'); showAdminTab('admins'); }
        catch (error) { toast('Не удалось выдать права (' + (error.code || 'ошибка') + ').'); }
      };
      panel.querySelectorAll('[data-remove-admin]').forEach(function (button) {
        button.onclick = async function () {
          try { await remove(ref(db, 'adminsByUid/' + button.dataset.removeAdmin)); showAdminTab('admins'); }
          catch (error) { toast('Не удалось убрать права (' + (error.code || 'ошибка') + ').'); }
        };
      });
    }).catch(function (error) { panel.textContent = 'Не удалось загрузить администраторов (' + (error.code || 'ошибка доступа') + ').'; });
    return;
  }
  let categoryRows = '';
  categories.forEach(function (category) {
    categoryRows += '<div class="admin-item"><span>' + escapeHtml(category.title) + '</span><button data-delcat="' + escapeHtml(category.id) + '">Удалить</button></div>';
  });
  let topicRows = '';
  Object.entries(topics).forEach(function (entry) {
    topicRows += '<div class="admin-item"><span>' + escapeHtml(entry[1].title) + '</span><button data-deltopic="' + escapeHtml(entry[0]) + '">Удалить</button></div>';
  });
  panel.innerHTML = '<p>Управление разделами и обсуждениями.</p><div class="admin-actions"><input id="catTitle" placeholder="Название нового раздела"><button class="create-topic" id="addCategory">Добавить раздел</button></div>' + categoryRows + '<h3>Последние темы</h3>' + (topicRows || '<p>Тем пока нет.</p>');
  $('#addCategory').onclick = async function () {
    const title = $('#catTitle').value.trim();
    if (!title) return;
    try { await push(ref(db, 'categories'), { title: title, icon: '✦', forums: [['Общий раздел', 'Обсуждение и новости.']] }); toast('Раздел добавлен.'); }
    catch (error) { toast('Ошибка сохранения (' + (error.code || 'ошибка') + ').'); }
  };
  panel.querySelectorAll('[data-delcat]').forEach(function (button) {
    button.onclick = async function () {
      if (!confirm('Удалить раздел?')) return;
      try { await remove(ref(db, 'categories/' + button.dataset.delcat)); }
      catch (error) { toast('Не удалось удалить раздел (' + (error.code || 'ошибка') + ').'); }
    };
  });
  panel.querySelectorAll('[data-deltopic]').forEach(function (button) {
    button.onclick = async function () {
      if (!confirm('Удалить тему?')) return;
      try { await remove(ref(db, 'topics/' + button.dataset.deltopic)); }
      catch (error) { toast('Не удалось удалить тему (' + (error.code || 'ошибка') + ').'); }
    };
  });
}
function startFirebase() {
  if (!firebaseConfig || !firebaseConfig.apiKey) { toast('Firebase не настроен.'); return; }
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getDatabase(app);
    getRedirectResult(auth).catch(function (error) { toast('Не удалось завершить вход (' + (error.code || 'ошибка') + ').'); });
    onValue(ref(db, 'categories'), function (snapshot) {
      categories = snapshot.exists() ? Object.entries(snapshot.val()).map(function (entry) { return Object.assign({ id: entry[0] }, entry[1]); }) : defaults.slice();
      render();
    }, function (error) { toast('Не удалось загрузить разделы (' + (error.code || 'ошибка') + ').'); });
    onValue(ref(db, 'topics'), function (snapshot) { topics = snapshot.val() || {}; render(); }, function (error) { toast('Не удалось загрузить темы (' + (error.code || 'ошибка') + ').'); });
    onAuthStateChanged(auth, async function (nextUser) {
      user = nextUser;
      isAdmin = !!user && (user.email || '').toLowerCase() === INITIAL_ADMIN;
      if (user) {
        try {
          await set(ref(db, 'profiles/' + user.uid), { email: user.email || '', displayName: user.displayName || '', lastSeenAt: Date.now() });
          if (!isAdmin) isAdmin = (await get(ref(db, 'adminsByUid/' + user.uid))).val() === true;
          if (isAdmin) {
            const existing = await get(ref(db, 'categories'));
            if (!existing.exists()) await set(ref(db, 'categories'), Object.fromEntries(defaults.map(function (category) { return [category.id, { title: category.title, icon: category.icon, forums: category.forums }]; })));
          }
        } catch (error) { console.error('Firebase profile/admin check:', error.code); }
      }
      updateAccount();
      render();
    });
  } catch (error) { console.error(error); toast('Не удалось запустить Firebase. Проверьте настройки проекта.'); }
}
$('#menuBtn').onclick = function () { document.querySelector('.topbar nav').classList.toggle('menu-open'); };
render();
startFirebase();

