import { updateOrder } from "@/app/admin/(protected)/order-actions";
import { getAdminOrders } from "@/data/admin";

const soles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 2 });
const orderLabels: Record<string, string> = { new: "Nuevo", confirmed: "Confirmado", preparing: "Preparando", ready: "Listo", completed: "Completado", cancelled: "Cancelado" };
const paymentLabels: Record<string, string> = { unpaid: "Pendiente", paid: "Pagado", refunded: "Reembolsado" };

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();
  return <>
    <div className="admin-page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> VENTAS</div><h1>Pedidos</h1><p>Revisa compras, coordina la entrega y registra los pagos recibidos.</p></div></div>
    <section className="admin-list-section"><h2>Pedidos recibidos <span>{orders.length}</span></h2>
      {orders.length === 0 ? <p className="admin-empty">Todavía no hay pedidos. Los pedidos nuevos aparecerán aquí.</p> :
        <div className="admin-edit-list">{orders.map((order) => <details className="admin-edit-item request-item" key={order.id}>
          <summary><strong>NT-{order.id} · {order.customerName}</strong><span className={`admin-status request-${order.orderStatus}`}>{orderLabels[order.orderStatus] ?? order.orderStatus}</span><span className="admin-status">{paymentLabels[order.paymentStatus] ?? order.paymentStatus}</span><time>{new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short" }).format(order.createdAt)}</time></summary>
          <div className="request-details">
            <p><strong>Contacto:</strong> {order.customerEmail} · {order.customerPhone}</p>
            <p><strong>Entrega:</strong> {order.deliveryMethod === "pickup" ? "Recojo en tienda" : `${order.deliveryAddress}, ${order.deliveryDistrict} (costo por coordinar)`}</p>
            <div className="order-admin-items">{order.items.map((item, index) => <p key={`${item.name}-${index}`}>{item.quantity} × {item.name}{item.sku ? ` (${item.sku})` : ""} — {soles.format(Number(item.lineTotal))}</p>)}</div>
            <p><strong>Total de productos:</strong> {soles.format(Number(order.total))} · <strong>Pago elegido:</strong> {order.paymentMethod === "cash_at_pickup" ? "Al recoger" : "Por coordinar"}</p>
            {order.customerNotes && <p><strong>Nota del cliente:</strong> {order.customerNotes}</p>}
            {order.stockReleasedAt && <p>El stock fue devuelto al inventario por cancelación.</p>}
            <form action={updateOrder} className="admin-form-grid admin-edit-form order-admin-form">
              <input type="hidden" name="id" value={order.id} />
              <label>Estado del pedido<select name="orderStatus" defaultValue={order.orderStatus}><option value="new">Nuevo</option><option value="confirmed">Confirmado</option><option value="preparing">Preparando</option><option value="ready">Listo para entregar</option><option value="completed">Completado</option><option value="cancelled">Cancelado y devolver stock</option></select></label>
              <label>Estado del pago<select name="paymentStatus" defaultValue={order.paymentStatus}><option value="unpaid">Pendiente</option><option value="paid">Pagado (verificado fuera del sistema)</option><option value="refunded">Reembolsado (procesado fuera del sistema)</option></select></label>
              <button className="button button-dark admin-submit" type="submit">Guardar pedido</button>
            </form>
          </div>
        </details>)}</div>}
    </section>
  </>;
}
