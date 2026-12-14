import type { QueryResultRow } from "pg";
import { dbPool } from "@/lib/db";

export type AdminCategory = QueryResultRow & {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
};

export type AdminProduct = QueryResultRow & {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  slug: string;
  sku: string | null;
  brand: string | null;
  model: string | null;
  description: string;
  imageUrl: string | null;
  price: string;
  compareAtPrice: string | null;
  stockQuantity: number;
  isFeatured: boolean;
  isActive: boolean;
};

export type AdminSupportRequest = QueryResultRow & {
  id: string;
  customerName: string;
  deviceType: string;
  deviceBrand: string | null;
  deviceModel: string | null;
  problemDescription: string;
  contactMethod: "email" | "whatsapp";
  contactValue: string;
  status: "new" | "in_progress" | "resolved" | "cancelled";
  createdAt: Date;
};

export async function getAdminSummary() {
  const [products, categories, requests, orders] = await Promise.all([
    dbPool.query<{ total: string; active: string }>(`
      SELECT COUNT(*)::text AS total,
             COUNT(*) FILTER (WHERE is_active = TRUE)::text AS active
      FROM products
    `),
    dbPool.query<{ total: string }>("SELECT COUNT(*)::text AS total FROM categories WHERE is_active = TRUE"),
    dbPool.query<{ total: string; new: string }>(`
      SELECT COUNT(*)::text AS total,
             COUNT(*) FILTER (WHERE status = 'new')::text AS new
      FROM support_requests
    `),
    dbPool.query<{ total: string; open: string }>(`
      SELECT COUNT(*)::text AS total,
             COUNT(*) FILTER (WHERE order_status IN ('new', 'confirmed', 'preparing', 'ready'))::text AS open
      FROM orders
    `),
  ]);

  return {
    products: Number(products.rows[0].active),
    totalProducts: Number(products.rows[0].total),
    categories: Number(categories.rows[0].total),
    requests: Number(requests.rows[0].total),
    newRequests: Number(requests.rows[0].new),
    orders: Number(orders.rows[0].total),
    openOrders: Number(orders.rows[0].open),
  };
}

export async function getAdminCategories() {
  const result = await dbPool.query<AdminCategory>(`
    SELECT id::text AS id, name, slug, description, is_active AS "isActive"
    FROM categories
    ORDER BY is_active DESC, name ASC
  `);
  return result.rows;
}

export async function getAdminProducts() {
  const result = await dbPool.query<AdminProduct>(`
    SELECT p.id::text AS id,
           p.category_id::text AS "categoryId",
           c.name AS "categoryName",
           p.name,
           p.slug,
           p.sku,
           p.brand,
           p.model,
           p.description,
           (SELECT pi.image_url FROM product_images AS pi WHERE pi.product_id = p.id ORDER BY pi.sort_order, pi.id LIMIT 1) AS "imageUrl",
           p.price::text AS price,
           p.compare_at_price::text AS "compareAtPrice",
           p.stock_quantity AS "stockQuantity",
           p.is_featured AS "isFeatured",
           p.is_active AS "isActive"
    FROM products AS p
    INNER JOIN categories AS c ON c.id = p.category_id
    ORDER BY p.created_at DESC, p.id DESC
  `);
  return result.rows;
}

export async function getAdminSupportRequests() {
  const result = await dbPool.query<AdminSupportRequest>(`
    SELECT id::text AS id,
           customer_name AS "customerName",
           device_type AS "deviceType",
           device_brand AS "deviceBrand",
           device_model AS "deviceModel",
           problem_description AS "problemDescription",
           contact_method AS "contactMethod",
           contact_value AS "contactValue",
           status,
           created_at AS "createdAt"
    FROM support_requests
    ORDER BY CASE status WHEN 'new' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END,
             created_at DESC
    LIMIT 100
  `);
  return result.rows;
}

export async function getAdminOrders() {
  const result = await dbPool.query<{
    id: string; customerName: string; customerEmail: string; customerPhone: string;
    deliveryMethod: string; deliveryAddress: string | null; deliveryDistrict: string | null;
    customerNotes: string | null; total: string; paymentMethod: string; paymentStatus: string;
    orderStatus: string; stockReleasedAt: Date | null; createdAt: Date;
    items: Array<{ name: string; sku: string | null; quantity: number; unitPrice: string; lineTotal: string }>;
  }>(`
    SELECT o.id::text AS id, o.customer_name AS "customerName", o.customer_email AS "customerEmail",
      o.customer_phone AS "customerPhone", o.delivery_method AS "deliveryMethod",
      o.delivery_address AS "deliveryAddress", o.delivery_district AS "deliveryDistrict",
      o.customer_notes AS "customerNotes", o.total::text AS total, o.payment_method AS "paymentMethod",
      o.payment_status AS "paymentStatus", o.order_status AS "orderStatus",
      o.stock_released_at AS "stockReleasedAt", o.created_at AS "createdAt",
      COALESCE(json_agg(json_build_object('name', i.product_name, 'sku', i.sku, 'quantity', i.quantity,
        'unitPrice', i.unit_price::text, 'lineTotal', i.line_total::text))
        FILTER (WHERE i.id IS NOT NULL), '[]'::json) AS items
    FROM orders o LEFT JOIN order_items i ON i.order_id = o.id
    GROUP BY o.id
    ORDER BY CASE o.order_status WHEN 'new' THEN 0 WHEN 'confirmed' THEN 1 WHEN 'preparing' THEN 2 ELSE 3 END,
      o.created_at DESC
    LIMIT 200
  `);
  return result.rows;
}
