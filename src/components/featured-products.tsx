import Image from "next/image";
import Link from "next/link";
import { getCatalogProducts } from "@/data/catalog";
import { AddToCartButton } from "@/components/add-to-cart-button";

const categoryVisuals: Record<string, { icon: string; tone: string }> = {
  perifericos: { icon: "⌨", tone: "mint" },
  computacion: { icon: "▣", tone: "blue" },
  audio: { icon: "◖))", tone: "lavender" },
  conectividad: { icon: "⌁", tone: "blue" },
  almacenamiento: { icon: "◩", tone: "peach" },
  "accesorios-moviles": { icon: "▯", tone: "mint" },
};

const soles = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

type FeaturedProductsProps = {
  showAll?: boolean;
};

export async function FeaturedProducts({ showAll = false }: FeaturedProductsProps) {
  const products = await getCatalogProducts({ featuredOnly: !showAll });

  return (
    <section className="products-section" id={showAll ? undefined : "tienda"}>
      <div className="section-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" />{showAll ? "CATÁLOGO NEXO TECH" : "SELECCIONADOS PARA TI"}</div>
          <h2>{showAll ? "Productos disponibles." : <>Pequeños upgrades,<br className="mobile-break" /> grandes diferencias.</>}</h2>
        </div>
        {!showAll && <Link className="text-link" href="/tienda">Ver la tienda <span>→</span></Link>}
      </div>

      {products.length === 0 ? (
        <div className="product-empty">
          <span className="product-empty-icon" aria-hidden="true">✳</span>
          <h3>Aún no hay productos publicados</h3>
          <p>Cuando carguemos el catálogo, los productos aparecerán aquí.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => {
            const visual = categoryVisuals[product.categorySlug] ?? { icon: "◇", tone: "blue" };
            const badge = product.stockQuantity > 0
              ? product.isFeatured ? "DESTACADO" : "DISPONIBLE"
              : "AGOTADO";

            return (
              <article className="product-card" key={product.id}>
                <div className={`product-visual ${visual.tone}`}>
                  <span className="product-badge">{badge}</span>
                  {product.imageUrl
                    ? <Image className="product-photo" src={product.imageUrl} alt={product.name} fill sizes="(max-width: 650px) 45vw, (max-width: 1000px) 30vw, 240px" />
                    : <span className="product-emoji" aria-hidden="true">{visual.icon}</span>}
                </div>
                <div className="product-info">
                  <span className="product-category">{product.brand ? `${product.brand} · ${product.category}` : product.category}</span>
                  <h3>{product.name}</h3>
                  <div className="product-prices">
                    <strong>{soles.format(Number(product.price))}</strong>
                    {product.compareAtPrice && <del>{soles.format(Number(product.compareAtPrice))}</del>}
                  </div>
                  <AddToCartButton product={product} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function CatalogLoadingState() {
  return (
    <section className="products-section" aria-live="polite">
      <p className="catalog-loading">Cargando catálogo…</p>
    </section>
  );
}
