// POST /api/lead — сохраняет заявку в базу D1 и (если настроено) пересылает в Telegram.
// Переменные (необязательно): TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  const clean = (v, n = 300) => String(v ?? "").replace(/[<>]/g, "").trim().slice(0, n);
  const lead = {
    plan: clean(d.plan, 80), extra: clean(d.extra, 120), name: clean(d.name, 60),
    phone: clean(d.phone, 30), grade: clean(d.grade, 40), comment: clean(d.comment, 500), code: clean(d.code, 10)
  };
  if (lead.name.length < 2 || lead.phone.replace(/\D/g, "").length < 11) return json({ ok: false, error: "invalid" }, 400);
  if (clean(d.website)) return json({ ok: true }); // ловушка для ботов

  let saved = false, sent = false;
  if (env.DB) {
    await env.DB.prepare("INSERT INTO leads (plan, extra, name, phone, grade, comment, code) VALUES (?,?,?,?,?,?,?)")
      .bind(lead.plan, lead.extra, lead.name, lead.phone, lead.grade, lead.comment, lead.code).run();
    saved = true;
  }
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    const text = ["🆕 Заявка с сайта BolashaqMaman", "Тариф: " + lead.plan + (lead.extra ? " (" + lead.extra + ")" : ""),
      "Имя: " + lead.name, "Телефон: " + lead.phone, "Статус: " + lead.grade,
      lead.code ? "Код интересов: " + lead.code : "", lead.comment ? "Комментарий: " + lead.comment : ""].filter(Boolean).join("\n");
    const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text })
    }).catch(() => null);
    sent = !!(r && r.ok);
  }
  return json({ ok: saved || sent, saved, sent }, saved || sent ? 200 : 501);
}
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
