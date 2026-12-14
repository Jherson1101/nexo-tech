import { Suspense } from "react";
import { AdminProductFields } from "@/components/admin-product-fields";
import { createProduct, updateProduct } from "@/app/admin/(protected)/actions";
import { getAdminCategories, getAdminProducts } from "@/data/admin";

const soles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", minimumFractionDigits: 0, maximumFractionDigits: 2 });

async function AdminProductsContent() {
  const [categories, products] = await Promise.all([getAdminCategories(), getAdminProducts()]);
  const activeCategories = categories.some((category) => category.isActive);

  return (
    <>
      <div className="admin-page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> CATÁLOGO</div><h1>Productos</h1><p>Administra precios, existencias y visibilidad en la tienda.</p></div></div>

      <section className="admin-panel">
        <h2>Nuevo producto</h2>
        {!activeCategories ? <p className="admin-empty">Primero crea una categoría activa en <a href="/admin/categorias">Categorías</a>.</p> : (
          <form action={createProduct} className="admin-form-grid">
            <AdminProductFields categories={categories} />
            <button className="button button-dark admin-submit" type="submit">Crear producto <span aria-hidden="true">↗</span></button>
          </form>
        )}
      </section>

      <section className="admin-list-section">
        <h2>Productos guardados <span>{products.length}</span></h2>
        {products.length === 0 ? <p className="admin-empty">Todavía no hay productos cargados.</p> : (
          <div className="admin-edit-list">
            {products.map((product) => (
              <details className="admin-edit-item" key={product.id}>
                <summary><strong>{product.name}</strong><span>{soles.format(Number(product.price))}</span><span className={product.isActive ? "admin-status status-active" : "admin-status"}>{product.isActive ? "Publicado" : "Oculto"}</span></summary>
                <form action={updateProduct} className="admin-form-grid admin-edit-form">
                  <AdminProductFields categories={categories} product={product} />
                  <button className="button button-dark admin-submit" type="submit">Guardar cambios</button>
                </form>
              </details>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<section className="admin-panel" aria-busy="true">Cargando productos y categorías…</section>}>
      <AdminProductsContent />
    </Suspense>
  );
}
