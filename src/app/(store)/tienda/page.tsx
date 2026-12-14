import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogLoadingState, FeaturedProducts } from "@/components/featured-products";

export const metadata: Metadata = {
  title: "Tienda | Nexo Tech",
  description: "Explora periféricos y accesorios de tecnología en Nexo Tech.",
};

export default function StorePage() {
  return (
    <main id="main-content" className="inner-page">
      <section className="page-intro store-intro">
        <div className="eyebrow"><span className="eyebrow-line" /> CATÁLOGO NEXO TECH</div>
        <h1>Encuentra tu próximo upgrade.</h1>
        <p>Periféricos y accesorios para hacer que tu día a día con la tecnología funcione mejor.</p>
        <p className="sample-note">Los productos disponibles se mostrarán aquí.</p>
      </section>
      <Suspense fallback={<CatalogLoadingState />}>
        <FeaturedProducts showAll />
      </Suspense>
    </main>
  );
}
