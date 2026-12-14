// POST /api/auth/logout — удаляет сессию из базы и стирает cookie.
import { json, destroySession, clearSessionCookie } from "../../../server/auth.js";

export async function onRequestPost(context) {
  await destroySession(context);
  return json({ ok: true, redirect: "/" }, 200, { "Set-Cookie": clearSessionCookie });
}
