import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { Suspense } from "react";
import { connection } from "next/server";
import { CartCheckout } from "@/components/cart-checkout";

export const metadata: Metadata = { title: "Carrito | Nexo Tech", robots: { index: false, follow: false } };

async function CartCheckoutSession() {
  await connection();
  return <CartCheckout checkoutKey={randomUUID()} />;
}

export default function CartPage() {
  return <main id="main-content" className="inner-page cart-page">
    <section className="page-intro cart-intro">
      <div className="eyebrow"><span className="eyebrow-line" /> TU COMPRA</div>
      <h1>Tu carrito.</h1>
      <p>Revisa tus productos y completa los datos para coordinar tu pedido.</p>
    </section>
    <Suspense fallback={<div className="catalog-loading" aria-busy="true">Preparando tu carrito…</div>}><CartCheckoutSession /></Suspense>
  </main>;
}
