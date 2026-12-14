"use server";

import { randomUUID } from "node:crypto";
import { dbPool } from "@/lib/db";

export type CheckoutState = { status: "idle" | "success" | "error"; message: string; orderNumber?: string; publicToken?: string };

export async function placeOrder(_previous: CheckoutState, formData: FormData): Promise<CheckoutState> {
  if (String(formData.get("website") ?? "").trim()) return { status: "error", message: "No se pudo registrar el pedido." };
  const read = (key: string) => String(formData.get(key) ?? "").trim();
  const name = read("customerName"), email = read("customerEmail"), phone = read("customerPhone");
  const delivery = read("deliveryMethod"), payment = read("paymentMethod"), key = read("checkoutKey");
  const address = read("deliveryAddress"), district = read("deliveryDistrict"), notes = read("customerNotes");
  if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !phone || phone.length > 30 || !["pickup", "delivery"].includes(delivery) || !["cash_at_pickup", "coordinate"].includes(payment) || !/^[0-9a-f-]{36}$/i.test(key) || (delivery === "delivery" && (!address || !district)) || notes.length > 1000 || formData.get("contactConsent") !== "on") {
    return { status: "error", message: "Revisa tus datos, entrega y forma de pago antes de continuar." };
  }
  let items: Array<{ productId: string; quantity: number }>;
  try {
    const parsed: unknown = JSON.parse(read("items"));
    if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 50) throw new Error();
    items = parsed.map((item: unknown) => {
      if (!item || typeof item !== "object") throw new Error();
      const row = item as Record<string, unknown>;
      if (typeof row.productId !== "string" || !/^\d{1,18}$/.test(row.productId) || !Number.isInteger(row.quantity) || Number(row.quantity) < 1 || Number(row.quantity) > 99) throw new Error();
      return { productId: row.productId, quantity: Number(row.quantity) };
    });
    if (new Set(items.map((item) => item.productId)).size !== items.length) throw new Error();
  } catch {
    return { status: "error", message: "El carrito no es válido. Actualiza la página e inténtalo de nuevo." };
  }

  const client = await dbPool.connect();
  try {
    await client.query("BEGIN");
    const previous = await client.query("SELECT id, public_token FROM orders WHERE checkout_key = $1", [key]);
    if (previous.rowCount) {
      await client.query("COMMIT");
      return { status: "success", message: "Este pedido ya fue registrado.", orderNumber: `NT-${previous.rows[0].id}`, publicToken: previous.rows[0].public_token };
    }
    const productIds = items.map((item) => item.productId);
    const products = await client.query(
      `SELECT id, name, sku, price, stock_quantity FROM products WHERE id = ANY($1::bigint[]) AND is_active = TRUE ORDER BY id FOR UPDATE`,
      [productIds],
    );
    if (products.rowCount !== items.length) throw new Error("Uno o más productos ya no están disponibles.");
    const byId = new Map(products.rows.map((product) => [String(product.id), product]));
    let subtotalCents = 0;
    const lines = items.map((item) => {
      const product = byId.get(item.productId);
      if (!product || Number(product.stock_quantity) < item.quantity) throw new Error(`No hay stock suficiente para ${product?.name ?? "un producto"}.`);
      const cents = Math.round(Number(product.price) * 100);
      subtotalCents += cents * item.quantity;
      return { ...item, product, lineTotal: (cents * item.quantity / 100).toFixed(2) };
    });
    const subtotal = (subtotalCents / 100).toFixed(2);
    const publicToken = randomUUID();
    const inserted = await client.query(
      `INSERT INTO orders (public_token, checkout_key, customer_name, customer_email, customer_phone, contact_consent, delivery_method, delivery_address, delivery_district, customer_notes, subtotal, shipping_cost, total, payment_method)
       VALUES ($1, $2, $3, $4, $5, TRUE, $6, $7, $8, $9, $10, 0, $10, $11) RETURNING id`,
      [publicToken, key, name, email, phone, delivery, delivery === "delivery" ? address : null, delivery === "delivery" ? district : null, notes || null, subtotal, payment],
    );
    const orderId = inserted.rows[0].id;
    for (const line of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, sku, unit_price, quantity, line_total) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [orderId, line.product.id, line.product.name, line.product.sku, line.product.price, line.quantity, line.lineTotal],
      );
      await client.query("UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2", [line.quantity, line.product.id]);
    }
    await client.query("COMMIT");
    return { status: "success", message: "Revisaremos la disponibilidad y te contactaremos para coordinar el pago y la entrega.", orderNumber: `NT-${orderId}`, publicToken };
  } catch (error) {
    await client.query("ROLLBACK");
    return { status: "error", message: error instanceof Error ? error.message : "No se pudo registrar el pedido. Inténtalo de nuevo." };
  } finally {
    client.release();
  }
}
