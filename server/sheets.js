// Отправка данных в Google-таблицу в реальном времени (через веб-приложение Apps Script).
// Настройка: секреты SHEETS_WEBHOOK_URL (адрес веб-приложения) и SHEETS_SECRET (общий пароль со скриптом).
// Если секреты не заданы — функции ничего не делают. Отправка идёт в фоне (waitUntil) и не замедляет ответ сайта;
// ошибка Google не ломает регистрацию, вход или заявку.

export const sheetsEnabled = env => !!(env.SHEETS_WEBHOOK_URL && env.SHEETS_SECRET);

async function post(env, body) {
  const r = await fetch(env.SHEETS_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: env.SHEETS_SECRET, ...body }),
    redirect: "follow"
  });
  const text = await r.text();
  let data = null; try { data = JSON.parse(text); } catch { /* Apps Script иногда отвечает HTML при ошибке */ }
  if (!r.ok || !data || !data.ok) throw new Error("sheets: " + r.status + " " + (data && data.error ? data.error : text.slice(0, 120)));
  return data;
}

// kind: "user" (обновить строку пользователя по id), "event" (добавить строку), "lead" (обновить/добавить заявку по id)
export function sheetsPush(context, kind, data) {
  const env = context.env;
  if (!sheetsEnabled(env)) return;
  const task = post(env, { kind, data: { ...data, ts: new Date().toISOString() } })
    .catch(e => console.log("sheets push failed:", kind, String(e && e.message).slice(0, 200)));
  if (context.waitUntil) context.waitUntil(task);
}

// Полная выгрузка (кнопка в админке): заменяет листы Users, Leads, Events целиком.
export async function sheetsReplaceAll(env, payload) {
  return post(env, { kind: "replace", data: payload });
}
