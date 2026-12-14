import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublicOrder } from "@/data/orders";

export const metadata: Metadata = { title: "Estado del pedido | Nexo Tech", robots: { index: false, follow: false } };
const soles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 2 });
const orderStatusLabels: Record<string, string> = { new: "Recibido", confirmed: "Confirmado", preparing: "En preparación", ready: "Listo para entregar", completed: "Completado", cancelled: "Cancelado" };
const paymentStatusLabels: Record<string, string> = { unpaid: "Pendiente de coordinación", paid: "Pagado", refunded: "Reembolsado" };

async function OrderDetails({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) notFound();
  const order = await getPublicOrder(token);
  if (!order) notFound();

  return <main id="main-content" className="inner-page order-page">
    <section className="checkout-success order-status-card">
      <span className="form-success-mark" aria-hidden="true">{order.orderStatus === "cancelled" ? "!" : "✓"}</span>
      <div className="eyebrow"><span className="eyebrow-line" /> ESTADO DE TU COMPRA</div>
      <h1>{order.orderNumber}</h1>
      <p>Pedido recibido el {new Intl.DateTimeFormat("es-PE", { dateStyle: "long", timeStyle: "short" }).format(order.createdAt)}.</p>
      <div className="order-status-grid"><div><span>Estado</span><strong>{orderStatusLabels[order.orderStatus] ?? order.orderStatus}</strong></div><div><span>Pago</span><strong>{paymentStatusLabels[order.paymentStatus] ?? order.paymentStatus}</strong></div><div><span>Entrega</span><strong>{order.deliveryMethod === "pickup" ? "Recojo en tienda" : "Envío por coordinar"}</strong></div></div>
      <div className="order-receipt"><h2>Detalle</h2>{order.items.map((item, index) => <div className="order-receipt-row" key={`${item.name}-${index}`}><span>{item.quantity} × {item.name}</span><strong>{soles.format(Number(item.lineTotal))}</strong></div>)}<div className="order-receipt-row order-receipt-total"><span>Total de productos</span><strong>{soles.format(Number(order.subtotal))}</strong></div></div>
      <p className="checkout-privacy">El equipo revisará tu pedido. Si elegiste envío o pago coordinado, se acordarán los detalles usando el contacto que registraste. Guarda este enlace para volver a revisar el pedido.</p>
      <Link className="button button-dark" href="/tienda">Volver a la tienda <span aria-hidden="true">→</span></Link>
    </section>
  </main>;
}

export default function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  return <Suspense fallback={<main id="main-content" className="inner-page order-page"><div className="checkout-success" aria-busy="true">Cargando el pedido…</div></main>}><OrderDetails params={params} /></Suspense>;
}
