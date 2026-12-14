"use server";

import { unlink } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { dbPool } from "@/lib/db";
import { requireStaff } from "@/lib/require-admin";

function readText(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

function checked(formData: FormData, field: string) {
  return formData.get(field) === "on";
}

function readProductImageUrl(formData: FormData) {
  const imageUrl = readText(formData, "imageUrl");
  if (imageUrl && !/^\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:png|jpg|webp)$/i.test(imageUrl)) {
    throw new Error("La imagen seleccionada no tiene una ruta válida. Vuelve a subirla.");
  }
  return imageUrl || null;
}

async function removeUnusedUploadedImages(imageUrls: string[]) {
  for (const imageUrl of new Set(imageUrls)) {
    if (!/^\/uploads\/[0-9a-f-]{36}\.(?:png|jpg|webp)$/i.test(imageUrl)) continue;
    const reference = await dbPool.query("SELECT 1 FROM product_images WHERE image_url = $1 LIMIT 1", [imageUrl]);
    if (reference.rowCount === 0) {
      const filename = imageUrl.slice("/uploads/".length);
      await unlink(path.join(process.cwd(), "public", "uploads", filename)).catch(() => undefined);
    }
  }
}

function validateSlug(slug: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

function validateProduct(formData: FormData) {
  const categoryId = readText(formData, "categoryId");
  const name = readText(formData, "name");
  const slug = readText(formData, "slug");
  const price = readText(formData, "price");
  const compareAtPrice = readText(formData, "compareAtPrice");
  const stockQuantity = readText(formData, "stockQuantity");

  if (!/^\d{1,18}$/.test(categoryId)) throw new Error("Selecciona una categoría válida.");
  if (!name || name.length > 160) throw new Error("El nombre es obligatorio y admite hasta 160 caracteres.");
  if (!validateSlug(slug) || slug.length > 160) throw new Error("El slug solo puede usar minúsculas, números y guiones.");
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(price) || Number(price) <= 0) throw new Error("Ingresa un precio válido en soles.");
  if (compareAtPrice && (!/^\d{1,8}(?:\.\d{1,2})?$/.test(compareAtPrice) || Number(compareAtPrice) <= Number(price))) {
    throw new Error("El precio anterior debe ser mayor al precio actual.");
  }
  if (!/^\d{1,8}$/.test(stockQuantity)) throw new Error("El stock debe ser un número entero igual o mayor que cero.");

  return {
    categoryId,
    name,
    slug,
    sku: readText(formData, "sku") || null,
    brand: readText(formData, "brand") || null,
    model: readText(formData, "model") || null,
    description: readText(formData, "description"),
    imageUrl: readProductImageUrl(formData),
    price,
    compareAtPrice: compareAtPrice || null,
    stockQuantity: Number(stockQuantity),
    isFeatured: checked(formData, "isFeatured"),
    isActive: checked(formData, "isActive"),
  };
}

export async function createCategory(formData: FormData) {
  await requireStaff();
  const name = readText(formData, "name");
  const slug = readText(formData, "slug");
  const description = readText(formData, "description");

  if (!name || name.length > 80) throw new Error("El nombre de categoría es obligatorio.");
  if (!validateSlug(slug) || slug.length > 100) throw new Error("El slug solo puede usar minúsculas, números y guiones.");

  await dbPool.query(
    "INSERT INTO categories (name, slug, description) VALUES ($1, $2, $3)",
    [name, slug, description || null],
  );

  revalidatePath("/admin");
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/productos");
}

export async function updateCategory(formData: FormData) {
  await requireStaff();
  const id = readText(formData, "id");
  const name = readText(formData, "name");
  const slug = readText(formData, "slug");
  const description = readText(formData, "description");
  if (!/^\d{1,18}$/.test(id)) throw new Error("Categoría inválida.");
  if (!name || name.length > 80) throw new Error("El nombre de categoría es obligatorio.");
  if (!validateSlug(slug) || slug.length > 100) throw new Error("El slug solo puede usar minúsculas, números y guiones.");

  await dbPool.query(
    "UPDATE categories SET name = $1, slug = $2, description = $3, is_active = $4 WHERE id = $5",
    [name, slug, description || null, checked(formData, "isActive"), id],
  );

  revalidatePath("/admin");
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/productos");
}

export async function createProduct(formData: FormData) {
  await requireStaff();
  const product = validateProduct(formData);
  const client = await dbPool.connect();
  try {
    await client.query("BEGIN");
    const inserted = await client.query<{ id: string }>(
      `INSERT INTO products (
         category_id, name, slug, sku, brand, model, description, price,
         compare_at_price, stock_quantity, is_featured, is_active
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id::text AS id`,
      [product.categoryId, product.name, product.slug, product.sku, product.brand, product.model, product.description, product.price, product.compareAtPrice, product.stockQuantity, product.isFeatured, product.isActive],
    );
    if (product.imageUrl) {
      await client.query("INSERT INTO product_images (product_id, image_url, alt_text) VALUES ($1, $2, $3)", [inserted.rows[0].id, product.imageUrl, product.name]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/");
  revalidatePath("/tienda");
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
}

export async function updateProduct(formData: FormData) {
  await requireStaff();
  const id = readText(formData, "id");
  if (!/^\d{1,18}$/.test(id)) throw new Error("Producto inválido.");
  const product = validateProduct(formData);

  const client = await dbPool.connect();
  let oldImageUrls: string[] = [];
  try {
    await client.query("BEGIN");
    const currentImages = await client.query<{ image_url: string }>(
      "SELECT image_url FROM product_images WHERE product_id = $1 ORDER BY sort_order, id FOR UPDATE",
      [id],
    );
    oldImageUrls = currentImages.rows.map((row) => row.image_url);
    const currentPrimaryImage = oldImageUrls[0] ?? null;

    await client.query(
      `UPDATE products SET
         category_id = $1, name = $2, slug = $3, sku = $4, brand = $5,
         model = $6, description = $7, price = $8, compare_at_price = $9,
         stock_quantity = $10, is_featured = $11, is_active = $12
       WHERE id = $13`,
      [product.categoryId, product.name, product.slug, product.sku, product.brand, product.model, product.description, product.price, product.compareAtPrice, product.stockQuantity, product.isFeatured, product.isActive, id],
    );

    if (currentPrimaryImage !== product.imageUrl) {
      await client.query("DELETE FROM product_images WHERE product_id = $1", [id]);
      if (product.imageUrl) {
        await client.query("INSERT INTO product_images (product_id, image_url, alt_text) VALUES ($1, $2, $3)", [id, product.imageUrl, product.name]);
      }
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  if (oldImageUrls.length && oldImageUrls[0] !== product.imageUrl) await removeUnusedUploadedImages(oldImageUrls);

  revalidatePath("/");
  revalidatePath("/tienda");
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
}

export async function updateSupportStatus(formData: FormData) {
  await requireStaff();
  const id = readText(formData, "id");
  const status = readText(formData, "status");
  const allowedStatuses = new Set(["new", "in_progress", "resolved", "cancelled"]);

  if (!/^\d{1,18}$/.test(id) || !allowedStatuses.has(status)) {
    throw new Error("La solicitud o el estado no son válidos.");
  }

  await dbPool.query("UPDATE support_requests SET status = $1 WHERE id = $2", [status, id]);
  revalidatePath("/admin");
  revalidatePath("/admin/solicitudes");
}
