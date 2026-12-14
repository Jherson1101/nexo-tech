import { featuredProducts } from "@/data/catalog";

export function FeaturedProducts() {
  return (
    <section className="products-section" id="tienda">
      <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> SELECCIONADOS PARA TI</div><h2>Pequeños upgrades,<br className="mobile-break" /> grandes diferencias.</h2></div><a className="text-link" href="#tienda">Ver la tienda <span>→</span></a></div>
      <div className="product-grid">
        {featuredProducts.map((product) => (
          <article className="product-card" key={product.name}>
            <div className={`product-visual ${product.tone}`}>
              <span className="product-badge">{product.badge}</span><span className="product-emoji" aria-hidden="true">{product.icon}</span><button className="favorite-button" aria-label={`Guardar ${product.name}`}>♡</button>
            </div>
            <div className="product-info"><span className="product-category">{product.category}</span><h3>{product.name}</h3><div className="product-prices"><strong>{product.price}</strong>{product.oldPrice && <del>{product.oldPrice}</del>}</div></div>
          </article>
        ))}
      </div>
    </section>
  );
}
