// GET /api/auth/me — текущий пользователь или 401.
import { json, currentUser } from "../../../server/auth.js";

export async function onRequestGet(context) {
  const user = await currentUser(context);
  if (!user) return json({ error: "Не выполнен вход" }, 401);
  return json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
