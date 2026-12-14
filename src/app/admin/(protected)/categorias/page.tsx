import { createCategory, updateCategory } from "@/app/admin/(protected)/actions";
import { AdminCategoryFields } from "@/components/admin-category-fields";
import { getAdminCategories } from "@/data/admin";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <>
      <div className="admin-page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> CATÁLOGO</div><h1>Categorías</h1><p>Crea categorías y desactiva las que ya no uses. Las categorías con productos no se eliminan.</p></div></div>

      <section className="admin-panel">
        <h2>Nueva categoría</h2>
        <form action={createCategory} className="admin-form-grid">
          <AdminCategoryFields />
          <label className="admin-form-wide">Descripción<textarea name="description" rows={2} placeholder="Descripción breve de la categoría" /></label>
          <button className="button button-dark admin-submit" type="submit">Crear categoría <span aria-hidden="true">↗</span></button>
        </form>
      </section>

      <section className="admin-list-section">
        <h2>Categorías guardadas <span>{categories.length}</span></h2>
        {categories.length === 0 ? <p className="admin-empty">Todavía no hay categorías. Crea la primera arriba.</p> : (
          <div className="admin-edit-list">
            {categories.map((category) => (
              <details className="admin-edit-item" key={category.id}>
                <summary><strong>{category.name}</strong><span className={category.isActive ? "admin-status status-active" : "admin-status"}>{category.isActive ? "Activa" : "Inactiva"}</span><span className="admin-item-slug">/{category.slug}</span></summary>
                <form action={updateCategory} className="admin-form-grid admin-edit-form">
                  <input type="hidden" name="id" value={category.id} />
                  <AdminCategoryFields name={category.name} slug={category.slug} />
                  <label className="admin-form-wide">Descripción<textarea name="description" defaultValue={category.description ?? ""} rows={2} /></label>
                  <label className="admin-checkbox"><input type="checkbox" name="isActive" defaultChecked={category.isActive} /> Visible en la tienda</label>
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
