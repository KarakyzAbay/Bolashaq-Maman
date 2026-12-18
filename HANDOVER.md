# Передача BolashaqMaman новому владельцу

Документ описывает, как передать сайт так, чтобы новый владелец получил **полный доступ ко всему** и дальше развивал проект сам (в том числе с Claude Code — контекст для Claude лежит в `CLAUDE.md`).

## Из чего состоит проект и где что лежит

| Часть | Где сейчас | Что передаём |
|---|---|---|
| Код | GitHub, репозиторий `KarakyzAbay/Bolashaq-Maman` | репозиторий целиком |
| Хостинг сайта | Cloudflare Pages, проект `bolashaqmaman` (адрес https://bolashaqmaman.pages.dev) — в Cloudflare-аккаунте Бауыржана | проект или его копию в аккаунте нового владельца |
| База данных | Cloudflare D1 `bolashaq-db` (там же) — пользователи, заявки, события аналитики | базу целиком (экспорт → импорт) |
| Секреты | Cloudflare Pages → Variables and Secrets: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SHEETS_WEBHOOK_URL`, `SHEETS_SECRET`, по желанию `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Старый `ADMIN_KEY` больше не используется | **не передаются** — новый владелец задаёт свои |
| Google-таблица аналитики | Google-аккаунт того, кто её создал (см. `integrations/google-sheets/README.md`) | «Настройки доступа» → сделать нового владельца **владельцем** таблицы (или создать свою таблицу по инструкции и задать новые `SHEETS_*`) |
| Контакты на сайте | `site/js/config.js` (телефон, WhatsApp, Telegram, команда, Kaspi) | новый владелец меняет на свои |
| Документы | `REPORT_TSIS4.md`, оферта и политика в `site/js/legal.js` | вместе с кодом |

Пароли и ключи в репозитории не хранятся (см. `.gitignore`). Пересылать их в чатах не нужно — новый владелец создаёт собственные.

> **Персональные данные.** В базе лежат имена и e-mail зарегистрированных пользователей и телефоны из заявок. Передавайте экспорт базы только лично новому владельцу (не через GitHub и не в общих чатах), а после передачи обновите в `site/js/config.js` поле `legal` и контакты: в политике конфиденциальности оператором данных станет новый владелец.

---

## Шаг 1. Код: передать GitHub-репозиторий (делает Абай)

1. https://github.com/KarakyzAbay/Bolashaq-Maman → **Settings** → **General** → внизу **Danger Zone** → **Transfer ownership**.
2. Ввести GitHub-логин нового владельца, подтвердить.
3. Новый владелец принимает передачу (письмо от GitHub). Старая ссылка будет автоматически перенаправлять на новую.

Альтернатива без передачи: **Settings → Collaborators → Add people** с ролью Admin — но тогда владельцем остаётся Абай.

## Шаг 2. Хостинг и база — выберите вариант

### Вариант A (рекомендуется): перенос в собственный Cloudflare-аккаунт нового владельца
Новый владелец становится полноценным хозяином: сайт, база, секреты и оплата — в его аккаунте.

**2A.1. Экспорт базы (делает Бауыржан, на своём ноутбуке, из папки проекта):**
```powershell
npx wrangler d1 export bolashaq-db --remote --output bolashaq-db-export.sql
```
Файл `bolashaq-db-export.sql` содержит персональные данные — передайте его новому владельцу лично (флешка, личное сообщение) и удалите у себя после переноса.

**2A.2. Подготовка у нового владельца (один раз):**
1. Установить Node.js LTS: https://nodejs.org
2. Получить код: `git clone <ссылка на репозиторий>` и в папке проекта выполнить:
   ```powershell
   npm install
   ```
3. Создать бесплатный аккаунт Cloudflare: https://dash.cloudflare.com/sign-up и войти из терминала:
   ```powershell
   npx wrangler login
   ```

**2A.3. Создать свою базу и загрузить данные:**
```powershell
npx wrangler d1 create bolashaq-db
```
Команда выведет новый `database_id` — вставьте его в `wrangler.toml` вместо старого. Затем:
```powershell
npx wrangler d1 execute bolashaq-db --remote --file bolashaq-db-export.sql
```
```powershell
npx wrangler d1 migrations apply bolashaq-db --remote
```
(последняя команда должна ответить «No migrations to apply» — экспорт уже содержит журнал миграций; если появятся новые миграции, она их применит).

Если старые данные не нужны и проект начинается с нуля — пропустите `execute --file` и выполните только `migrations apply`.

**2A.4. Создать проект Pages, задать секреты, задеплоить:**
```powershell
npx wrangler pages project create bolashaqmaman --production-branch main
```
Имя `bolashaqmaman` (и адрес `bolashaqmaman.pages.dev`) освободится только после удаления старого проекта (шаг 2A.6). Пока старый жив, возьмите другое имя, например `bolashaqmaman-app`, и используйте его в командах ниже и в `package.json` (скрипт `deploy`).
```powershell
npx wrangler pages secret put ADMIN_EMAIL --project-name bolashaqmaman
```
```powershell
npx wrangler pages secret put ADMIN_PASSWORD --project-name bolashaqmaman
```
```powershell
npx wrangler pages deploy site --project-name bolashaqmaman --branch main
npx wrangler pages deploy --project-name bolashaqmaman-landing --branch main --cwd landing   # лендинги, отдельный сайт
```

**2A.5. Проверка** — пройдите чек-лист в конце этого файла на новом адресе.

**2A.6. Отключить старую копию (делает Бауыржан, только после успешной проверки!):**
Cloudflare → Workers & Pages → `bolashaqmaman` → Settings → **Delete project**; Workers & Pages → D1 → `bolashaq-db` → **Delete**. Это необратимо — сначала убедитесь, что новая копия работает и данные на месте.

Пользователи, вошедшие на старом адресе, на новом войдут заново (cookie привязана к адресу). Аккаунты и пароли переносятся вместе с базой.

### Вариант B (быстро, но владельцем аккаунта остаётся Бауыржан)
Cloudflare → **Manage Account → Members → Invite**: e-mail нового владельца, роль **Super Administrator — All Privileges**. Он получит полный доступ к проекту, базе и секретам, но сам аккаунт и его удаление остаются за Бауыржаном. Подходит как временная мера до варианта A.

## Шаг 3. Что новому владельцу поменять сразу

1. `site/js/config.js` — `whatsapp`, `telegram`, `phone`, `team`, `kaspiPhone`, `kaspiName`, `email`, `instagram`, `legal` (юрлицо/ИП, если появится).
2. Секреты `ADMIN_EMAIL` / `ADMIN_PASSWORD` — свои (вход в `/admin` через `/login`).
3. По желанию — Telegram-бот для заявок (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) и свой домен (Pages → Custom domains).
4. После правок: увеличить версию ассетов `?v=…` в HTML-файлах `site/*.html` (иначе браузеры могут показать старые файлы) и задеплоить.

## Шаг 4. Работа с Claude Code

Откройте папку проекта в Claude Code (CLI, десктоп или VS Code). Claude автоматически прочитает `CLAUDE.md` — там архитектура, команды, правила и подводные камни. Достаточно писать задачи обычным языком, например: «добавь раздел с отзывами», «покажи статистику за неделю», «задеплой».

## Чек-лист после передачи

- [ ] `/` без входа — лендинг с регистрацией; `/app` и `/admin` без входа перенаправляют на `/`
- [ ] Регистрация нового аккаунта → сразу открывается `/app`
- [ ] Вход старым аккаунтом (из перенесённой базы) работает
- [ ] Обычный пользователь на `/admin` получает «Нет доступа» (403)
- [ ] Вход с `ADMIN_EMAIL` / `ADMIN_PASSWORD` открывает `/admin`, в карточках — реальные цифры, видны заявки
- [ ] Тест, страница профессии, сравнение, избранное, форма заявки работают
- [ ] Контакты в подвале — нового владельца
