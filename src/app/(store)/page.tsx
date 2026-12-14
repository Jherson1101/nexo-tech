import { Suspense } from "react";
import Link from "next/link";
import { CatalogLoadingState, FeaturedProducts } from "@/components/featured-products";

const categories = [
  { icon: "⌨", label: "Periféricos", detail: "Arma tu espacio" },
  { icon: "▣", label: "Computación", detail: "Laptops y más" },
  { icon: "◉", label: "Audio", detail: "Escucha mejor" },
  { icon: "⌁", label: "Accesorios", detail: "Pequeños upgrades" },
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export default function Home() {
  return (
    <main id="main-content">
      <section className="hero" id="inicio">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> TU MUNDO, MÁS CONECTADO</div>
          <h1>La tecnología<br />que <em>va contigo.</em></h1>
          <p>Encuentra tus próximos favoritos. Y si algo falla, aquí estamos para ayudarte a volver a conectarte.</p>
          <div className="hero-actions"><Link className="button button-dark" href="/tienda">Explorar tienda <Arrow /></Link><Link className="text-link" href="/soporte">Necesito soporte <span>→</span></Link></div>
          <div className="hero-proof"><div className="proof-avatars"><span>J</span><span>M</span><span>A</span></div><span><strong>Gente real, ayuda real.</strong><br />Estamos para ayudarte.</span></div>
        </div>
        <div className="hero-art" aria-label="Ilustración de dispositivos tecnológicos" role="img">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-note note-top"><span>✳</span> Tu setup, tu estilo</div>
          <div className="device laptop"><div className="laptop-screen"><div className="screen-shape shape-a" /><div className="screen-shape shape-b" /><div className="screen-shape shape-c" /><span className="screen-spark">✳</span></div><div className="laptop-base" /></div>
          <div className="device phone"><div className="phone-camera" /><div className="phone-screen"><span>n.</span><i /></div></div>
          <div className="device headphone"><div className="headband" /><div className="ear ear-left" /><div className="ear ear-right" /></div>
          <div className="art-note note-bottom"><span>✦</span> Y soporte cuando lo necesites</div>
          <span className="art-star star-one">✳</span><span className="art-star star-two">✦</span>
        </div>
      </section>

      <section className="category-section" id="categorias">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ENCUENTRA LO TUYO</div><h2>¿Qué te interesa?</h2></div><Link className="text-link" href="/tienda">Ver todo <span>→</span></Link></div>
        <div className="category-grid">{categories.map((category) => <Link className="category-card" href="/tienda" key={category.label}><span className="category-icon" aria-hidden="true">{category.icon}</span><span className="category-label">{category.label}</span><span className="category-detail">{category.detail}</span><span className="category-arrow" aria-hidden="true">↗</span></Link>)}</div>
      </section>

      <Suspense fallback={<CatalogLoadingState />}>
        <FeaturedProducts />
      </Suspense>

      <section className="support-banner" id="soporte"><div className="support-icon">✳</div><div className="support-copy"><span className="support-kicker">TAMBIÉN ESTAMOS CUANDO ALGO FALLA</span><h2>¿Tu equipo necesita<br />un poco de cariño?</h2><p>Diagnóstico claro y soporte técnico para tus dispositivos.</p></div><Link className="button button-light" href="/soporte">Cuéntanos qué pasó <Arrow /></Link><span className="support-spark">✳</span></section>
    </main>
  );
}
