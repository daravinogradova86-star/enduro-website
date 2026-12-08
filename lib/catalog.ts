export const products = [
  { id: "ktm-250-xcf", name: "KTM 250 XC-F", engine: 250, price: 1250000 },
  { id: "kawasaki-kx250", name: "Kawasaki KX250", engine: 250, price: 850000 },
  { id: "husqvarna-fe250", name: "Husqvarna FE 250", engine: 250, price: 900000 },
  { id: "ktm-300-exc", name: "KTM 300 EXC", engine: 300, price: 1590000 },
  { id: "kawasaki-klx300r", name: "Kawasaki KLX300R", engine: 300, price: 620000 },
  { id: "husqvarna-te300", name: "Husqvarna TE 300", engine: 300, price: 1265000 },
  { id: "ktm-450-excf", name: "KTM 450 EXC-F", engine: 450, price: 12000000 },
  { id: "kawasaki-kx450", name: "Kawasaki KX450", engine: 450, price: 719950 },
  { id: "husqvarna-fe450", name: "Husqvarna FE 450", engine: 450, price: 1679900 },
] as const;
export type Product = (typeof products)[number];
export type Cart = Record<string, number>;
export const money = (amount: number) => new Intl.NumberFormat("ru-RU").format(amount) + " ₽";
export const photo = (product: Product) => "/bikes/" + product.id + ".webp";
export const shippingMethods = ["До пункта выдачи", "До адреса"] as const;
export const cartLimit = 99;
export function normalizeCart(value: unknown): Cart {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const cart: Cart = {};
  for (const { id } of products) {
    const count = (value as Record<string, unknown>)[id];
    if (typeof count === "number" && Number.isInteger(count) && count > 0) {
      cart[id] = Math.min(cartLimit, count);
    }
  }
  return cart;
}
