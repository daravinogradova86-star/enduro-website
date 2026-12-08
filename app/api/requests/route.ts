import { env } from "cloudflare:workers";
import { products, normalizeCart, shippingMethods } from "../../../lib/catalog";

const fail = (error: string, status = 400) => Response.json({ error }, { status });
const trimmed = (value: unknown) => typeof value === "string" ? value.trim() : "";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) return fail("Неверный формат заявки.", 415);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail("Недопустимый источник запроса.", 403);
  let data;
  try {
    const raw = await request.text();
    if (raw.length > 4800) return fail("Заявка слишком большая.", 413);
    data = JSON.parse(raw);
  } catch {
    return fail("Не удалось прочитать заявку.");
  }
  if (!data || typeof data !== "object") return fail("Проверьте данные заявки.");
  const { id, kind } = data;
  const name = trimmed(data.name), phone = trimmed(data.phone), city = trimmed(data.city);
  const digits = phone.replace(/\D/g, "");
  if (typeof id !== "string" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return fail("Обновите страницу и попробуйте ещё раз.");
  if (kind !== "order" && kind !== "delivery") return fail("Неизвестный тип заявки.");
  if (name.length < 2 || name.length > 80) return fail("Введите имя длиной от 2 до 80 символов.");
  if (!/^[+\d\s().-]+$/.test(phone) || digits.length < 10 || digits.length > 15 || phone.length > 32) return fail("Проверьте номер телефона.");
  if (city.length < 2 || city.length > 100 || !shippingMethods.some(m => m === data.method)) return fail("Укажите город и способ доставки.");
  const cart = normalizeCart(data.cart);
  const lines = products.filter(p => cart[p.id]).map(p => ({ model: p.name, quantity: cart[p.id], unitPrice: p.price }));
  if (kind === "order" && lines.length === 0) return fail("В корзине пока нет товаров.");
  const items = JSON.stringify({ kind, lines });
  if (!env.DB) return fail("Не удалось сохранить заявку. Попробуйте ещё раз.", 503);
  try {
    await env.DB.prepare("INSERT INTO delivery_requests (id, name, phone, city, method, items) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING")
      .bind(id, name, digits, city, data.method, items).run();
    const saved = await env.DB.prepare("SELECT name, phone, city, method, items FROM delivery_requests WHERE id = ?")
      .bind(id).first<{name: string; phone: string; city: string; method: string; items: string}>();
    if (!saved || saved.name !== name || saved.phone !== digits || saved.city !== city || saved.method !== data.method || saved.items !== items) {
      return fail("Предыдущая заявка с этим номером уже принята. Откройте новую форму.", 409);
    }
    return Response.json({ reference: id.slice(0, 8).toUpperCase() }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail("Не удалось сохранить заявку. Попробуйте ещё раз.", 503);
  }
}
