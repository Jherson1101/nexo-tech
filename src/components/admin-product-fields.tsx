"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import type { AdminCategory, AdminProduct } from "@/data/admin";

type AdminProductFieldsProps = {
  categories: AdminCategory[];
  product?: AdminProduct;
};

export function AdminProductFields({ categories, product }: AdminProductFieldsProps) {
  const activeCategories = categories.filter((category) => category.isActive);
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [imageMessage, setImageMessage] = useState("");

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setImageMessage("");
    setUploading(true);
    const data = new FormData();
    data.append("file", file);

    try {
      const response = await fetch("/api/admin/product-images", { method: "POST", body: data });
      const result = await response.json() as { imageUrl?: string; error?: string };
      if (!response.ok || !result.imageUrl) {
        setImageMessage(result.error ?? "No se pudo subir la imagen.");
      } else {
        setImageUrl(result.imageUrl);
        setImageMessage("Imagen cargada. Guarda el producto para publicarla.");
      }
    } catch {
      setImageMessage("No se pudo conectar para subir la imagen.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <>
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="imageUrl" value={imageUrl} />
      <label>Nombre<input name="name" defaultValue={product?.name} maxLength={160} required /></label>
      <label>Slug<input name="slug" defaultValue={product?.slug} maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" required /></label>
      <label>Categoría
        <select name="categoryId" defaultValue={product?.categoryId ?? activeCategories[0]?.id ?? ""} required disabled={activeCategories.length === 0}>
          {activeCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label>SKU <span>(opcional)</span><input name="sku" defaultValue={product?.sku ?? ""} maxLength={64} /></label>
      <label>Marca <span>(opcional)</span><input name="brand" defaultValue={product?.brand ?? ""} maxLength={80} /></label>
      <label>Modelo <span>(opcional)</span><input name="model" defaultValue={product?.model ?? ""} maxLength={120} /></label>
      <label>Precio (S/)<input name="price" type="number" min="0.01" step="0.01" defaultValue={product?.price} required /></label>
      <label>Precio anterior (S/) <span>(opcional)</span><input name="compareAtPrice" type="number" min="0.01" step="0.01" defaultValue={product?.compareAtPrice ?? ""} /></label>
      <label>Unidades en stock<input name="stockQuantity" type="number" min="0" step="1" defaultValue={product?.stockQuantity ?? 0} required /></label>
      <label className="admin-form-wide">Descripción<textarea name="description" defaultValue={product?.description ?? ""} rows={3} /></label>
      <label className="admin-form-wide">Imagen del producto
        <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={handleImageChange} disabled={uploading} />
        <small>Formatos: JPG/JPEG, PNG y WebP. Tamaño máximo: 5 MB.</small>
      </label>
      {uploading && <p className="admin-image-message" role="status" aria-live="polite">Subiendo imagen…</p>}
      {imageMessage && <p className="admin-image-message" role="status" aria-live="polite">{imageMessage}</p>}
      {imageUrl && <div className="admin-product-image-preview admin-form-wide">
        <Image src={imageUrl} alt={`Imagen de ${product?.name ?? "vista previa del producto"}`} width={240} height={160} unoptimized />
        <button className="text-link" type="button" onClick={() => { setImageUrl(""); setImageMessage("La imagen se quitará al guardar el producto."); }}>Quitar imagen</button>
      </div>}
      <div className="admin-checkbox-row">
        <label className="admin-checkbox"><input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} /> Mostrar en portada</label>
        <label className="admin-checkbox"><input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} /> Publicado en tienda</label>
      </div>
    </>
  );
}
