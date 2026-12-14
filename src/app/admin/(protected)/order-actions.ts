"use server";

import { revalidatePath } from "next/cache";
import { dbPool } from "@/lib/db";
import { requireStaff } from "@/lib/require-admin";

export async function updateOrder(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  const orderStatus = String(formData.get("orderStatus") ?? "");
  const paymentStatus = String(formData.get("paymentStatus") ?? "");
  const orderStatuses = new Set(["new", "confirmed", "preparing", "ready", "completed", "cancelled"]);
  const paymentStatuses = new Set(["unpaid", "paid", "refunded"]);
  if (!/^\d{1,18}$/.test(id) || !orderStatuses.has(orderStatus) || !paymentStatuses.has(paymentStatus)) {
    throw new Error("El pedido o su estado no son válidos.");
  }

  const client = await dbPool.connect();
  try {
    await client.query("BEGIN");
    const current = await client.query<{ paymentStatus: string; orderStatus: string; stockReleasedAt: Date | null }>(
      "SELECT payment_status AS \"paymentStatus\", order_status AS \"orderStatus\", stock_released_at AS \"stockReleasedAt\" FROM orders WHERE id = $1 FOR UPDATE",
      [id],
    );
    if (!current.rowCount) throw new Error("No se encontró el pedido.");
    if (orderStatus === "cancelled" && current.rows[0].paymentStatus !== "unpaid") {
      throw new Error("Solo se puede cancelar y devolver stock de un pedido que todavía no se haya pagado.");
    }
    if (orderStatus === "cancelled" && !["new", "confirmed", "preparing", "ready"].includes(current.rows[0].orderStatus)) {
      throw new Error("Solo puedes cancelar pedidos que todavía no se hayan completado.");
    }
    if (orderStatus === "completed" && paymentStatus !== "paid") {
      throw new Error("Marca el pago como recibido antes de completar el pedido.");
    }
    if (current.rows[0].orderStatus === "cancelled" && paymentStatus === "paid") {
      throw new Error("No puedes registrar un pago para un pedido cancelado.");
    }
    const transitions: Record<string, string[]> = {
      new: ["confirmed", "cancelled"],
      confirmed: ["preparing", "cancelled"],
      preparing: ["ready", "cancelled"],
      ready: ["completed", "cancelled"],
      completed: [],
      cancelled: [],
    };
    if (orderStatus !== current.rows[0].orderStatus && !transitions[current.rows[0].orderStatus]?.includes(orderStatus)) {
      throw new Error("El estado solicitado no sigue el flujo permitido del pedido.");
    }
    if (paymentStatus === "refunded" && current.rows[0].paymentStatus !== "paid" && current.rows[0].paymentStatus !== "refunded") {
      throw new Error("Solo puedes registrar un reembolso después de marcar el pago como recibido.");
    }
    if (current.rows[0].paymentStatus === "refunded" && paymentStatus !== "refunded") {
      throw new Error("El reembolso registrado no se puede deshacer desde el panel.");
    }
    if (current.rows[0].paymentStatus === "paid" && paymentStatus === "unpaid") {
      throw new Error("Un pago recibido no se puede volver a marcar como pendiente.");
    }

    if (orderStatus === "cancelled" && !current.rows[0].stockReleasedAt) {
      await client.query(
        `UPDATE products p SET stock_quantity = p.stock_quantity + item.quantity
         FROM order_items item WHERE item.order_id = $1 AND p.id = item.product_id`, [id],
      );
      await client.query("UPDATE orders SET stock_released_at = CURRENT_TIMESTAMP WHERE id = $1", [id]);
    }

    await client.query("UPDATE orders SET order_status = $1, payment_status = $2 WHERE id = $3", [orderStatus, paymentStatus, id]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/admin");
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin/productos");
  revalidatePath("/tienda");
  revalidatePath("/");
}
