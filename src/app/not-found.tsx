import Link from "next/link";

export default function NotFoundPage() {
  return <main id="main-content" className="inner-page not-found-page">
    <section className="cart-empty">
      <div className="eyebrow"><span className="eyebrow-line" /> PÁGINA NO ENCONTRADA</div>
      <h1>No encontramos esta página.</h1>
      <p>Revisa la dirección o vuelve al inicio para seguir explorando.</p>
      <Link className="button button-dark" href="/">Volver al inicio <span aria-hidden="true">→</span></Link>
    </section>
  </main>;
}
