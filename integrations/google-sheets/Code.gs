/**
 * BolashaqMaman → Google Таблица (аналитика в реальном времени).
 *
 * Как подключить (подробно — integrations/google-sheets/README.md):
 *  1. Создайте пустую Google-таблицу → Расширения → Apps Script → вставьте этот файл целиком → Сохранить.
 *  2. Выберите функцию setup → Выполнить → разрешите доступ. Скрипт создаст листы и дашборд,
 *     выдаст доступ редактора адресам из EDITORS и покажет секретный ключ.
 *  3. Развернуть → Новое развёртывание → тип «Веб-приложение»: «Запуск от имени: я», «Доступ: все» → Развернуть.
 *  4. Адрес веб-приложения (…/exec) и секретный ключ передайте разработчику — они станут секретами
 *     SHEETS_WEBHOOK_URL и SHEETS_SECRET в Cloudflare.
 */

const EDITORS = ['abainuk1@gmail.com'];   // кому выдать доступ «Редактор» при setup()
const TZ = 'Asia/Almaty';

const SHEETS = {
  users:  { name: 'Пользователи', key: 'id',
            cols: ['id', 'name', 'email', 'role', 'created_at', 'last_login_at', 'interest_code', 'updated_at'],
            head: ['ID', 'Имя', 'Email', 'Роль', 'Регистрация', 'Последний вход', 'Код интересов', 'Обновлено'] },
  events: { name: 'События',
            cols: ['ts', 'type', 'user_id', 'email', 'payload', 'sid'],
            head: ['Время', 'Событие', 'ID пользователя', 'Email', 'Данные', 'Сессия'] },
  leads:  { name: 'Заявки', key: 'id',
            cols: ['id', 'created_at', 'name', 'phone', 'grade', 'plan', 'extra', 'comment', 'code', 'status', 'user_id', 'user_email', 'updated_at'],
            head: ['ID', 'Дата', 'Имя', 'Телефон', 'Класс/статус', 'Тариф', 'Детали', 'Комментарий', 'Код интересов', 'Статус', 'ID пользователя', 'Email аккаунта', 'Обновлено'] },
  profs:  { name: 'Профессии', cols: ['id', 'name'], head: ['ID', 'Название'] }
};
const DATE_COLS = ['ts', 'created_at', 'last_login_at', 'updated_at'];

/* ---------------- приём данных с сайта ---------------- */
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: 'bad_json' }); }
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret || body.secret !== secret) return out({ ok: false, error: 'forbidden' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = body.data || {};
    if (body.kind === 'event') appendRow('events', d);
    else if (body.kind === 'user') upsert('users', d);
    else if (body.kind === 'lead') upsert('leads', d);
    else if (body.kind === 'replace') replaceAll(d);
    else return out({ ok: false, error: 'unknown_kind' });
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out({ ok: true, service: 'BolashaqMaman analytics' }); }

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------------- запись ---------------- */
function sheet(kind) {
  const def = SHEETS[kind], ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(def.name);
  if (!sh) {
    sh = ss.insertSheet(def.name);
    sh.getRange(1, 1, 1, def.head.length).setValues([def.head]).setFontWeight('bold').setBackground('#edf1fd');
    sh.setFrozenRows(1);
  }
  return sh;
}

function toCell(col, v) {
  if (v === undefined || v === null) return '';
  if (DATE_COLS.indexOf(col) >= 0 && v) {
    // ISO (2026-12-14T10:00:00Z) или формат D1 «2026-12-14 10:00:00» (UTC)
    const s = String(v), iso = /T/.test(s) ? s : s.replace(' ', 'T') + 'Z';
    const dt = new Date(iso);
    return isNaN(dt) ? s : dt;
  }
  if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;   // защита от формул
  return v;
}

function appendRow(kind, d) {
  const def = SHEETS[kind];
  sheet(kind).appendRow(def.cols.map(c => toCell(c, c === 'ts' ? (d.ts || new Date().toISOString()) : d[c])));
}

// Обновить строку по id (меняются только присланные поля) или добавить новую.
function upsert(kind, d) {
  const def = SHEETS[kind], sh = sheet(kind);
  d.updated_at = d.ts || new Date().toISOString();
  const id = d[def.key];
  if (id === undefined || id === null || id === '') return appendRow(kind, d);
  const found = sh.getRange('A:A').createTextFinder(String(id)).matchEntireCell(true).findNext();
  if (!found || found.getRow() === 1) {
    sh.appendRow(def.cols.map(c => toCell(c, d[c])));
    return;
  }
  const row = found.getRow(), range = sh.getRange(row, 1, 1, def.cols.length), cur = range.getValues()[0];
  range.setValues([def.cols.map((c, i) => (c in d ? toCell(c, d[c]) : cur[i]))]);
}

// Полная синхронизация из админки сайта: листы заполняются заново актуальными данными из базы.
function replaceAll(d) {
  ['users', 'leads', 'events', 'profs'].forEach(kind => {
    const rows = d[kind];
    if (!Array.isArray(rows)) return;
    const def = SHEETS[kind], sh = sheet(kind);
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent();
    if (!rows.length) return;
    const values = rows.map(r => def.cols.map(c => toCell(c, Array.isArray(r) ? r[def.cols.indexOf(c)] : r[c])));
    sh.getRange(2, 1, values.length, def.cols.length).setValues(values);
  });
}

/* ---------------- настройка: листы, дашборд, доступ, секрет ---------------- */
function setup() {
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone(TZ);
  // Формулы дашборда записаны с запятыми (английский синтаксис). В русских региональных настройках
  // разделитель аргументов — «;», и такие формулы дают #ERROR!. Английские настройки таблицы это исключают;
  // меню и интерфейс Google Таблиц остаются на языке аккаунта.
  ss.setSpreadsheetLocale('en_US');
  SpreadsheetApp.flush();
  ['users', 'events', 'leads', 'profs'].forEach(sheet);
  // Пустой лист по умолчанию («Лист1» / «Sheet1») не нужен
  ss.getSheets().forEach(sh => {
    if (/^(Лист|Sheet)\s?\d+$/.test(sh.getName()) && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });
  formatDates();
  buildDashboard();
  EDITORS.forEach(email => { try { ss.addEditor(email); } catch (e) { Logger.log('Не удалось добавить ' + email + ': ' + e); } });

  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty('SECRET');
  if (!secret) { secret = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); props.setProperty('SECRET', secret); }
  Logger.log('SHEETS_SECRET = ' + secret);
  const bad = checkDashboard();
  try {
    SpreadsheetApp.getUi().alert((bad.length ? '⚠️ В дашборде остались ошибки: ' + bad.slice(0, 10).join(', ') : '✅ Дашборд построен без ошибок.') +
      '\n\nСекретный ключ (SHEETS_SECRET):\n' + secret +
      '\n\nТеперь: Развернуть → Новое развёртывание → Веб-приложение (запуск от имени: я, доступ: все) и передайте адрес …/exec и этот ключ разработчику.');
  } catch (e) { /* запуск без интерфейса — ключ в журнале выполнения */ }
}

function formatDates() {
  const fmt = 'dd.mm.yyyy hh:mm';
  sheet('users').getRange('E:F').setNumberFormat(fmt); sheet('users').getRange('H:H').setNumberFormat(fmt);
  sheet('events').getRange('A:A').setNumberFormat(fmt);
  sheet('leads').getRange('B:B').setNumberFormat(fmt); sheet('leads').getRange('M:M').setNumberFormat(fmt);
}

function buildDashboard() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName('Дашборд');
  if (sh) { sh.getCharts().forEach(c => sh.removeChart(c)); sh.clear(); } else sh = ss.insertSheet('Дашборд', 0);
  const U = "'Пользователи'", E = "'События'", L = "'Заявки'", P = "'Профессии'";
  // события без админов уже отфильтрованы на сайте
  const evSince = (type, from) => `COUNTIFS(${E}!B2:B,"${type}",${E}!A2:A,">="&${from})`;
  const uniq = (type, from) => `IFERROR(COUNTUNIQUE(FILTER(${E}!C2:C,${E}!C2:C<>""${type ? `,${E}!B2:B="${type}"` : ''}${from ? `,${E}!A2:A>=${from}` : ''})),0)`;

  sh.getRange('A1').setValue('BolashaqMaman — аналитика в реальном времени').setFontSize(16).setFontWeight('bold');
  sh.getRange('A2').setFormula('="Обновлено: "&TEXT(NOW(),"dd.mm.yyyy hh:mm")&" · данные приходят с сайта автоматически"').setFontColor('#8790a8');

  const kpi = [
    ['Всего пользователей', `=COUNTA(${U}!A2:A)`],
    ['Новые сегодня', `=COUNTIFS(${U}!E2:E,">="&TODAY())`],
    ['Новые за 7 дней', `=COUNTIFS(${U}!E2:E,">="&TODAY()-6)`],
    ['Новые за 30 дней', `=COUNTIFS(${U}!E2:E,">="&TODAY()-29)`],
    ['Активные сегодня (DAU)', '=' + uniq('', 'TODAY()')],
    ['Активные за 7 дней (WAU)', '=' + uniq('', 'TODAY()-6')],
    ['Визиты сегодня', '=' + evSince('visit', 'TODAY()')],
    ['Просмотры профессий сегодня', '=' + evSince('profession_view', 'TODAY()')],
    ['Заявок всего', `=COUNTA(${L}!A2:A)`],
    ['Оплачено / оказано', `=COUNTIF(${L}!J2:J,"paid")+COUNTIF(${L}!J2:J,"done")`]
  ];
  sh.getRange(4, 1, 1, 2).setValues([['Показатель', 'Значение']]).setFontWeight('bold').setBackground('#1c2541').setFontColor('#ffffff');
  kpi.forEach((k, i) => { sh.getRange(5 + i, 1).setValue(k[0]); sh.getRange(5 + i, 2).setFormula(k[1]); });
  sh.getRange(5, 2, kpi.length, 1).setFontWeight('bold').setFontSize(13);

  // Воронка
  const f0 = 5 + kpi.length + 1;
  sh.getRange(f0, 1, 1, 3).setValues([['Воронка', 'Пользователей', '% от регистрации']]).setFontWeight('bold').setBackground('#1c2541').setFontColor('#ffffff');
  const fun = [
    ['Зарегистрировались', `=COUNTA(${U}!A2:A)`],
    ['Открыли профессию', '=' + uniq('profession_view')],
    ['Сравнили профессии', '=' + uniq('comparison')],
    ['Добавили в избранное', '=' + uniq('favorite_add')],
    ['Оставили заявку', `=IFERROR(COUNTUNIQUE(FILTER(${L}!K2:K,${L}!K2:K<>"")),0)`]
  ];
  fun.forEach((r, i) => {
    sh.getRange(f0 + 1 + i, 1).setValue(r[0]); sh.getRange(f0 + 1 + i, 2).setFormula(r[1]);
    sh.getRange(f0 + 1 + i, 3).setFormula(`=IF($B$${f0 + 1}=0,0,B${f0 + 1 + i}/$B$${f0 + 1})`).setNumberFormat('0%');
  });

  // По дням за 30 дней
  const d0 = f0 + fun.length + 2;
  sh.getRange(d0, 1, 1, 5).setValues([['Дата', 'Регистрации', 'Визиты', 'Просмотры профессий', 'Заявки']]).setFontWeight('bold').setBackground('#1c2541').setFontColor('#ffffff');
  const r = `A${d0 + 1}:A${d0 + 30}`;
  sh.getRange(d0 + 1, 1).setFormula('=SEQUENCE(30,1,TODAY()-29,1)');
  sh.getRange(d0 + 1, 1, 30, 1).setNumberFormat('dd.mm');
  sh.getRange(d0 + 1, 2).setFormula(`=ARRAYFORMULA(COUNTIFS(${U}!E2:E,">="&${r},${U}!E2:E,"<"&${r}+1))`);
  sh.getRange(d0 + 1, 3).setFormula(`=ARRAYFORMULA(COUNTIFS(${E}!B2:B,"visit",${E}!A2:A,">="&${r},${E}!A2:A,"<"&${r}+1))`);
  sh.getRange(d0 + 1, 4).setFormula(`=ARRAYFORMULA(COUNTIFS(${E}!B2:B,"profession_view",${E}!A2:A,">="&${r},${E}!A2:A,"<"&${r}+1))`);
  sh.getRange(d0 + 1, 5).setFormula(`=ARRAYFORMULA(COUNTIFS(${L}!B2:B,">="&${r},${L}!B2:B,"<"&${r}+1))`);

  // Топы (справа)
  const top = (col, title, type, label) => {
    sh.getRange(4, col, 1, 3).setValues([[title, 'Раз', 'Название']]).setFontWeight('bold').setBackground('#1c2541').setFontColor('#ffffff');
    sh.getRange(5, col).setFormula(`=IFERROR(QUERY(${E}!A2:F,"select E, count(B) where B='${type}' and E<>'' group by E order by count(B) desc limit 10 label count(B) ''",0),"нет данных")`);
    if (label) sh.getRange(5, col + 2).setFormula(`=ARRAYFORMULA(IF(${columnLetter(col)}5:${columnLetter(col)}14="","",IFERROR(VLOOKUP(${columnLetter(col)}5:${columnLetter(col)}14,${P}!A:B,2,FALSE),${columnLetter(col)}5:${columnLetter(col)}14)))`);
  };
  top(7, 'Топ профессий (id)', 'profession_view', true);
  top(11, 'Частые сравнения', 'comparison', false);
  top(15, 'Поисковые запросы', 'search', false);

  sh.setColumnWidth(1, 230); sh.setColumnWidths(7, 11, 140);

  // Графики
  sh.insertChart(sh.newChart().setChartType(Charts.ChartType.COLUMN)
    .addRange(sh.getRange(d0, 1, 31, 2)).setPosition(18, 7, 0, 0)
    .setOption('title', 'Регистрации по дням (30 дней)').setOption('legend', { position: 'none' })
    .setOption('colors', ['#2f55d4']).setOption('width', 620).setOption('height', 280).build());
  sh.insertChart(sh.newChart().setChartType(Charts.ChartType.LINE)
    .addRange(sh.getRange(d0, 1, 31, 1)).addRange(sh.getRange(d0, 3, 31, 2)).setPosition(33, 7, 0, 0)
    .setOption('title', 'Визиты и просмотры профессий').setOption('colors', ['#2f55d4', '#ffd04d'])
    .setOption('width', 620).setOption('height', 280).build());
  sh.insertChart(sh.newChart().setChartType(Charts.ChartType.BAR)
    .addRange(sh.getRange(5, 9, 10, 1)).addRange(sh.getRange(5, 8, 10, 1)).setPosition(48, 7, 0, 0)
    .setOption('title', 'Самые просматриваемые профессии').setOption('legend', { position: 'none' })
    .setOption('colors', ['#2e9e6b']).setOption('width', 620).setOption('height', 320).build());
}

function columnLetter(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

/* Проверка дашборда: Выполнить → checkDashboard — в журнале будут адреса ячеек с ошибками (пусто = ошибок нет). */
function checkDashboard() {
  SpreadsheetApp.flush();
  const sh = SpreadsheetApp.getActive().getSheetByName('Дашборд');
  const vals = sh.getDataRange().getDisplayValues(), bad = [];
  vals.forEach((row, r) => row.forEach((v, c) => { if (/^#(ERROR|REF|NAME|VALUE|N\/A|DIV)/.test(v)) bad.push(sh.getRange(r + 1, c + 1).getA1Notation() + ' ' + v); }));
  Logger.log(bad.length ? 'Ошибки: ' + bad.join(', ') : 'Ошибок нет ✓');
  return bad;
}

/* Тест из редактора: Выполнить → testWrite — в листе «События» появится строка. */
function testWrite() { appendRow('events', { type: 'test', payload: 'проверка из Apps Script', ts: new Date().toISOString() }); }
