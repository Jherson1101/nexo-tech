import type { QueryResultRow } from "pg";
import { dbPool } from "@/lib/db";

export type CatalogProduct = QueryResultRow & {
  id: string;
  name: string;
  category: string;
  categorySlug: string;
  brand: string | null;
  model: string | null;
  description: string;
  imageUrl: string | null;
  price: string;
  compareAtPrice: string | null;
  stockQuantity: number;
  isFeatured: boolean;
};

export async function getCatalogProducts({ featuredOnly = false } = {}) {
  const result = await dbPool.query<CatalogProduct>(
    `
      SELECT
        p.id::text AS id,
        p.name,
        c.name AS category,
        c.slug AS "categorySlug",
        p.brand,
        p.model,
        p.description,
        (SELECT pi.image_url FROM product_images AS pi WHERE pi.product_id = p.id ORDER BY pi.sort_order, pi.id LIMIT 1) AS "imageUrl",
        p.price::text AS price,
        p.compare_at_price::text AS "compareAtPrice",
        p.stock_quantity AS "stockQuantity",
        p.is_featured AS "isFeatured"
      FROM products AS p
      INNER JOIN categories AS c ON c.id = p.category_id
      WHERE p.is_active = TRUE
        AND c.is_active = TRUE
        AND ($1::boolean = FALSE OR p.is_featured = TRUE)
      ORDER BY p.is_featured DESC, p.created_at DESC, p.id DESC
    `,
    [featuredOnly],
  );

  return result.rows;
}
