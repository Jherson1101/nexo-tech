import type { QueryResultRow } from "pg";
import { dbPool } from "@/lib/db";

export type PublicOrder = QueryResultRow & {
  orderNumber: string;
  createdAt: Date;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  deliveryMethod: string;
  subtotal: string;
  items: Array<{ name: string; quantity: number; unitPrice: string; lineTotal: string }>;
};

export async function getPublicOrder(token: string) {
  const result = await dbPool.query<PublicOrder>(
    `SELECT 'NT-' || o.id::text AS "orderNumber", o.created_at AS "createdAt",
       o.order_status AS "orderStatus", o.payment_status AS "paymentStatus",
       o.payment_method AS "paymentMethod", o.delivery_method AS "deliveryMethod",
       o.total::text AS subtotal,
       COALESCE(json_agg(json_build_object('name', i.product_name, 'quantity', i.quantity,
         'unitPrice', i.unit_price::text, 'lineTotal', i.line_total::text))
         FILTER (WHERE i.id IS NOT NULL), '[]'::json) AS items
     FROM orders o LEFT JOIN order_items i ON i.order_id = o.id
     WHERE o.public_token = $1::uuid
     GROUP BY o.id`,
    [token],
  );
  return result.rows[0] ?? null;
}
