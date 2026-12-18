# BolashaqMaman — сайт

Живой сайт: https://bolashaqmaman.pages.dev (Cloudflare Pages + Pages Functions + база D1, бесплатный тариф)

- **Передача проекта новому владельцу** — [HANDOVER.md](HANDOVER.md)
- **Контекст для Claude Code** (архитектура, команды, правила) — [CLAUDE.md](CLAUDE.md)

## Адреса
| Адрес | Что это | Кто видит |
|---|---|---|
| `/` | Главная страница сайта с формой регистрации | гости (вошедших перенаправляет в `/app`, админа — в `/admin`) |
| `/about`, `/project`, `/news`, `/gallery`, `/contacts` | О нас, О проекте (бизнес-идея, видео, презентация), Новости, Галерея, Контакты с картой | все |
| `/login` | Вход | гости (вошедших перенаправляет так же) |
| `/app` | Само приложение: тесты, 100 профессий, сравнение, вузы, тарифы (`/app#/professions` и т. д.) | только вошедшие, гостей → `/` |
| `/admin` | Админ-панель: пользователи, поведение, заявки | только `role = admin`, гостей → `/`, остальным 403 |
| `/legal#offer`, `/legal#privacy` | Оферта и политика конфиденциальности | все (на них ссылается форма регистрации) |

Старые ссылки вида `/#/p/data-analyst` продолжают работать: после входа открывается `/app#/p/data-analyst`.

## Лендинги (отдельный сайт)
Адрес: https://bolashaqmaman-landing.pages.dev — папка `landing/`, отдельный проект Cloudflare Pages `bolashaqmaman-landing`.

| Адрес | Для кого |
|---|---|
| `/` | школьники |
| `/parents` | родители (форма заявки) |
| `/students` | студенты и выпускники |

Запуск: `npm run dev:landing`, публикация: `npm run deploy:landing`. Старые адреса `/school`, `/parents`, `/students` на сайте продукта перенаправляют сюда (`site/_redirects`).

## Структура
- `site/` — фронтенд без сборки (HTML/CSS/JS)
  - `index.html` — главная, `login.html` — вход, `app.html` — приложение, `admin.html` — админка, `legal.html` — документы
  - `js/app.js` — приложение, `js/auth-page.js` — формы входа и регистрации, `js/admin.js` — админка, `js/legal.js` — тексты оферты и политики
  - `js/config.js` — **контакты, Kaspi, юрлицо, тарифы**
  - `js/data/*` — профессии, тесты, вузы, зарубежье, возможности
  - `_routes.json` — какие адреса проходят через серверный код (страницы и `/api/*`; статика идёт мимо и не тратит лимит запросов)
  - `_headers` — заголовки безопасности для статики
- `functions/` — сервер (Cloudflare Pages Functions)
  - `_middleware.js` — редиректы и проверка роли для `/app`, `/admin`, `/api/admin/*`, защита от запросов с чужих сайтов
  - `api/auth/register.js`, `login.js`, `logout.js`, `me.js` — аккаунты
  - `api/admin/stats.js`, `users.js`, `leads.js` — данные админки (роль проверяется ещё раз в каждом обработчике)
  - `api/event.js` — события аналитики, `api/lead.js` — заявки (→ D1 и Telegram)
- `server/` — общий серверный код (пароли, сессии, rate limit); лежит вне `functions/`, чтобы не стать маршрутом
- `migrations/` — схема базы D1 по шагам
- `wrangler.toml` — настройки проекта и привязка базы (`binding = "DB"`, `database_id = c003c514-…`)
- `package.json` — короткие команды (`npm run …`)
- `REPORT_TSIS4.md` — отчёт TSIS4

## База данных и миграции
Схема описана файлами в `migrations/`; wrangler сам помнит, какие уже применены (таблица `d1_migrations`), и применяет только новые.

| Файл | Что делает |
|---|---|
| `0001_init.sql` | заявки `leads` и события `events` (исходная схема) |
| `0002_auth.sql` | `users`, `sessions`, `auth_attempts` (счётчик попыток входа) |
| `0003_events_user.sql` | колонки `user_id` и `payload` в `events` (старые строки сохраняются) |

Все `CREATE TABLE` / `CREATE INDEX` — с `IF NOT EXISTS`. Единственное исключение — `ALTER TABLE` в 0003 (в SQLite нет `ADD COLUMN IF NOT EXISTS`): от повторного запуска его защищает журнал миграций; если выполнить файл вручную второй раз, он упадёт с «duplicate column name», ничего не изменив.

Поднять базу одной командой (на любом компьютере, после `npm install`):
```powershell
npx wrangler d1 migrations apply bolashaq-db --remote
```
Локальная копия для разработки — то же самое с `--local`.

> Про «база сбросилась после смены дизайна»: 12.12.2026 проверено — привязка и `database_id` в `wrangler.toml` совпадают с реальной базой `bolashaq-db`, данные на месте (заявки и события с 9 декабря). Сбрасывались результаты тестов в браузере (они хранятся в localStorage) и ключ старой админки (он жил до закрытия вкладки).

## Аккаунты и безопасность
- Пароли: PBKDF2-SHA256, 100 000 итераций, случайная соль 16 байт; в базе только хеш.
- Сессия: случайный токен 32 байта в cookie `bm_session` (HttpOnly, Secure, SameSite=Lax, 7 дней); в базе — только SHA-256 токена.
- Rate limit: 5 неудачных входов на email или 20 с одного IP за 15 минут → 429; не больше 10 регистраций с одного IP в час. IP хранится только в виде хеша.
- Неверный email и неверный пароль дают одно и то же сообщение; время ответа одинаковое.
- SQL — только параметризованные запросы; вывод в админке экранируется; CSV защищён от формул Excel.
- Изменяющие запросы к `/api/*` с чужого `Origin` отклоняются.

### Администратор
Через публичную регистрацию админа создать нельзя (email админа зарегистрировать нельзя). Админ задаётся секретами Cloudflare `ADMIN_EMAIL` и `ADMIN_PASSWORD`: при первом входе на этот email сервер сам создаёт учётную запись с ролью `admin`. Если позже сменить `ADMIN_PASSWORD`, вход с новым паролем обновит хеш. Секреты не попадают в репозиторий.

## Запуск: пошагово
Команды выполняются из папки проекта в PowerShell. Если Node.js не установлен, подключите переносной Node, который скачивался через приложение Claude. Он лежит в папке приложения, а не в обычном `%LOCALAPPDATA%`:
```powershell
$env:PATH="$env:LOCALAPPDATA\Packages\AnthropicPBC.Claude_fnn82j28hfe8t\LocalCache\Local\node-portable\node-v22.21.1-win-x64;$env:LOCALAPPDATA\Packages\AnthropicPBC.Claude_fnn82j28hfe8t\LocalCache\Local\node-portable\wrangler\node_modules\.bin;$env:PATH"
```
После этого вместо `npx wrangler` можно писать просто `wrangler`. На другом компьютере проще поставить Node.js с nodejs.org и выполнить `npm install` в папке проекта.

При первом запуске wrangler в вашем PowerShell откроется браузер со входом в Cloudflare. Войдите и нажмите **Allow**: это разовая настройка для этого компьютера.

Секреты можно задать и без терминала: Cloudflare → Workers & Pages → bolashaqmaman → Settings → Variables and Secrets → Production → **Add**, тип **Secret**. После добавления сайт нужно задеплоить заново: переменные начинают действовать только в новом деплое.

1. **Миграции на боевую базу** (обязательно до деплоя — новый код пишет в новые колонки):
   ```powershell
   npx wrangler d1 migrations apply bolashaq-db --remote
   ```
2. **Секреты админа** (вводятся в консоли, в файлы не сохраняются):
   ```powershell
   npx wrangler pages secret put ADMIN_EMAIL --project-name bolashaqmaman
   ```
   ```powershell
   npx wrangler pages secret put ADMIN_PASSWORD --project-name bolashaqmaman
   ```
   Пароль — не короче 8 символов, лучше 12+. Старый секрет `ADMIN_KEY` больше не используется — его можно удалить: `npx wrangler pages secret delete ADMIN_KEY --project-name bolashaqmaman`.
3. **Деплой:**
   ```powershell
   npx wrangler pages deploy site --project-name bolashaqmaman --branch main --commit-dirty=true
   ```
4. **Вход админа:** https://bolashaqmaman.pages.dev/login → email и пароль из шага 2 → откроется `/admin`.

### Локальная разработка
```powershell
copy .dev.vars.example .dev.vars
```
Впишите в `.dev.vars` тестовые `ADMIN_EMAIL` и `ADMIN_PASSWORD` (файл не коммитится), затем:
```powershell
npx wrangler d1 migrations apply bolashaq-db --local
```
```powershell
npx wrangler pages dev site --port 8788
```
Сайт: http://localhost:8788 (локальная база лежит в `.wrangler/`, боевую не трогает).

## Админ-панель
- Карточки: всего пользователей, новые сегодня / за 7 / за 30 дней, активные сегодня (DAU) и за 7 дней (WAU). Админы в эти цифры не входят; дни считаются по времени Казахстана (UTC+5).
- График регистраций по дням (чистый SVG), фильтр периода и кнопка «Обновить».
- Поведение: самые просматриваемые профессии, частые сравнения, поисковые запросы, воронка «регистрация → просмотр профессии → сравнение».
- Таблица пользователей: поиск по имени и email, пагинация, выгрузка CSV.
- Заявки и воронка тестов (перенесены из старой админки): статусы Новая / Связались / Оплачено / Оказано / Отказ, выгрузка CSV. Ставьте «Оплачено», когда пришёл перевод Kaspi.

События, которые пишутся в `events`: `register`, `login` (сервер), `page_view`, `profession_view`, `comparison`, `search`, а также прежние события воронки тестов (`visit`, `psy_start`, … `order_sent`).

## Заявки в Telegram
1. Создайте бота у @BotFather — получите токен.
2. Добавьте бота в чат команды, узнайте chat_id (например, через @userinfobot или getUpdates).
3. Секреты `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID` (`npx wrangler pages secret put …` или Cloudflare → Workers & Pages → bolashaqmaman → Settings → Variables and Secrets), затем переразверните сайт.

## Свой домен
Cloudflare → bolashaqmaman → Custom domains → Set up a custom domain (например, bolashaqmaman.kz).
