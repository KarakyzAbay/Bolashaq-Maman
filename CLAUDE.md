# BolashaqMaman — контекст проекта для Claude

Сайт профориентации для школьников 9–12 классов и студентов Казахстана: психотест (Big Five, TIPI) и профтест (RIASEC Холланда), 100 профессий с «днём из жизни», зарплатами и вузами, 32 вуза РК с порогами ЕНТ, учёба за рубежом, сравнение профессий, избранное, платные услуги (заявка + Kaspi), регистрация и админ-аналитика.

**Язык интерфейса, текстов и общения с владельцем — русский.** Пользователи — школьники: тексты простые, дружелюбные, на «ты».

## Стек (не менять без явной просьбы)
- Фронтенд: статичные HTML/CSS/JS **без сборки и фреймворков** в `site/`. Приложение — SPA с hash-роутингом (`/app#/professions`, `/app#/p/<id>`).
- Сервер: Cloudflare Pages Functions (`functions/`), общий код — в `server/` (вне `functions/`, чтобы не стать маршрутом).
- База: Cloudflare D1, привязка `env.DB`, схема — только миграциями в `migrations/`.
- Деплой: `wrangler pages deploy site` (см. команды ниже). Git-интеграции с Cloudflare нет — деплой вручную.

## Структура
- `site/index.html` — лендинг с регистрацией (`/`); `login.html` (`/login`); `app.html` (`/app`, само приложение); `admin.html` (`/admin`); `legal.html` (`/legal#offer|#privacy`, публично).
- `site/js/app.js` — всё приложение: страницы в объекте `pages`, роутер `render()`, делегирование кликов через `data-act`, события `track()`.
- `site/js/auth-page.js` — формы входа/регистрации; `site/js/admin.js` — админка (графики на чистом SVG); `site/js/legal.js` — тексты оферты и политики.
- `site/js/config.js` — контакты, Kaspi, юрлицо, тарифы (`window.CONFIG`).
- `site/js/data/` — контент: `prof-1..4.js` (100 профессий, `window.PROF`), `tests.js`, `universities.js`, `abroad.js`, `opportunities.js`.
- `site/css/style.css` — единый стиль; блоки в конце файла переопределяют базовые цвета.
- `site/_routes.json` — какие пути идут через Functions. **Новую страницу, требующую входа, добавляй и сюда, и в `functions/_middleware.js`.**
- `functions/_middleware.js` — редиректы (`/`, `/login` → `/app` или `/admin`; `/app` без входа → `/`; `/admin` только `role=admin`, иначе 403), проверка `Origin` для POST в `/api/*`.
- `functions/api/auth/*` — register, login, logout, me. `functions/api/admin/*` — stats, users (поиск, пагинация, CSV), leads. `functions/api/event.js` — события, `lead.js` — заявки (→ D1 и Telegram).
- `server/auth.js` — PBKDF2 (100 000 итераций — максимум в Workers), сессии, cookie, rate limit, `ensureAdmin`, `logEvent`. `server/admin.js` — `requireAdmin`, `csvCell`.

## Команды (PowerShell, из папки проекта)
- Установка: `npm install` (нужен Node.js LTS). Первый раз: `npx wrangler login`.
- Локально: скопировать `.dev.vars.example` → `.dev.vars` (тестовые `ADMIN_EMAIL`/`ADMIN_PASSWORD`), затем `npm run db:migrate:local` и `npm run dev` → http://localhost:8788 (локальная база в `.wrangler/`, боевую не трогает).
- Миграции на боевую базу: `npm run db:migrate` (= `wrangler d1 migrations apply bolashaq-db --remote`).
- Деплой: `npm run deploy` (= `wrangler pages deploy site --project-name bolashaqmaman --branch main`). Если имя Pages-проекта другое — поправь скрипт в `package.json`.
- Секреты: `npx wrangler pages secret put ИМЯ --project-name bolashaqmaman`, затем **обязательно передеплой** — новые значения действуют только в новом деплое.

## Правила работы
- **Деплой, миграции `--remote`, изменение секретов и удаление данных — только после явного «да» владельца.** Сначала проверить локально (`npm run dev`).
- Перед миграцией на боевой базе — бэкап: `npx wrangler d1 export bolashaq-db --remote --output backups/<дата>.sql` (папка `backups/` в `.gitignore`: там персональные данные).
- Изменение схемы — **новый** файл `migrations/000N_*.sql` (`CREATE … IF NOT EXISTS`), уже применённые миграции не редактировать. Миграцию применять до деплоя кода, который от неё зависит.
- Секреты, пароли, `.dev.vars`, экспорт базы — никогда не коммитить и не выводить в логи.
- SQL — только параметризованные запросы (`prepare(...).bind(...)`). Любой пользовательский текст в HTML — через `esc()`.
- После изменения CSS/JS увеличь версию `?v=N` во всех `site/*.html` (одинаковую), иначе браузеры возьмут старые файлы.
- Дизайн: палитра из CSS-переменных (`--primary` синий, `--accent` жёлтый, `--navy`, `--mint` только для «совпадения»/плюсов); не добавлять новые случайные цвета. Mobile first: основной текст ≥16px, проверять на 375px и ≥1060px (брейкпоинт таб-бара). Кнопки — существующие классы `.btn .btn-primary/.btn-light/.btn-accent/.btn-ghost`.
- Тексты о зарплатах, баллах ЕНТ и вузах — ориентиры; при изменении фактов указывай источник и обновляй `UPDATED` в `app.js`.

## Языки (ru / kk / en)
- `site/js/i18n.js` — выбор языка (`?lang=` → `localStorage bm_lang` → язык браузера → ru), переключатель (`<div data-lang-switch>`), функция перевода `I18N.t`. В `app.js` она называется **`tr`** (имя `t` занято локальными переменными).
- Перевод интерфейса в стиле gettext: **ключ — русская строка**. Словари: `site/js/i18n/kk.js`, `site/js/i18n/en.js` (`window.I18N_DICT`). Подстановки: `tr("от {n} лет", { n })`. Статичный HTML размечается `data-i18n` (текст), `data-i18n-html` (HTML), `data-i18n-attr="placeholder,aria-label"`.
- Данные переведены целиком: `site/js/data/kk/*.js`, `site/js/data/en/*.js` — **та же структура и те же id/числа**, что у русских `site/js/data/*.js`; подключаются через `I18N.writeData([...])`. Оферта и политика: `site/js/legal.js` (ru), `site/js/i18n/legal-kk.js`, `legal-en.js`.
- **Добавил/изменил русский текст — добавь перевод в оба словаря** (иначе покажется русский). Изменил данные — правь все три версии. Проверки: `node scripts/check-i18n.mjs kk|en` (данные), `node scripts/check-dict.mjs kk|en <keys.json>` (словари).
- Админка (`/admin`) и текст заявки, уходящий команде в WhatsApp, остаются на русском.

## Личный кабинет
- `/app#/profile` — имя, email, дата регистрации, результаты тестов, избранное, «Мои заявки», активность. API: `GET /api/me/profile`, `POST /api/me/favorites` (`{id,on}` или `{ids}`), `PUT /api/me/results`.
- Избранное (★) и ответы тестов хранятся в аккаунте (таблицы `favorites`, `user_results`), `localStorage` — кеш; при входе `syncAccount()` объединяет данные устройства и аккаунта.

## Google-таблица
- `server/sheets.js` → веб-приложение Apps Script (`integrations/google-sheets/Code.gs`, инструкция — `README.md` там же). Секреты `SHEETS_WEBHOOK_URL`, `SHEETS_SECRET`; без них отправка выключена. Отправка фоновая (`waitUntil`), ошибки Google не ломают сайт.
- Пишутся: пользователи (upsert по id), события, заявки (upsert по id, статус из админки), избранное, код интересов. Админка: «Выгрузить всё в таблицу» (`POST /api/admin/sheets-sync`) перезаписывает листы из базы.

## Аналитика
Таблица `events (type, sid, user_id, payload, created_at)`. Сервер пишет `register`, `login`; клиент через `track(type, once, payload)` — `visit`, `page_view` (payload = маршрут), `profession_view` (id профессии), `comparison` (id через `|`, отсортированы), `search` (запрос), а также воронку тестов `psy_start/psy_done/career_start/career_done/results_view/order_open/order_sent`. Новый тип события добавляй в белый список `TYPES` в `functions/api/event.js`. Админы исключаются из статистики. Дни считаются по времени Казахстана (UTC+5).

## Подводные камни
- `LIKE` в SQLite не различает регистр только для латиницы — для кириллицы ищи по нескольким вариантам регистра (пример в `functions/api/admin/users.js`).
- В формах не используй `form.name` — это имя самой формы; бери поля через `form.elements.namedItem("name")`.
- `wrangler d1 list` может показывать `num_tables 0` — это устаревшая метрика, не признак пустой базы.
- Результаты тестов, избранное и список сравнения хранятся в `localStorage` браузера (`bm_*`), не в базе.
- Админ не регистрируется через форму: его создаёт сервер при первом входе на `ADMIN_EMAIL` из секретов (`ensureAdmin`).
- На Windows при запуске из приложения Claude (MSIX) переносной Node мог быть установлен в `%LOCALAPPDATA%\Packages\AnthropicPBC.Claude_*\LocalCache\Local\node-portable` — обычный PowerShell его не видит. Надёжнее установить Node.js с nodejs.org.

## Передача проекта
Пошаговая передача владения (GitHub, Cloudflare, база, секреты) — в `HANDOVER.md`.
