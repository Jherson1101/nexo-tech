"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useActionState } from "react";
import { placeOrder, type CheckoutState } from "@/app/carrito/actions";
import { useCart } from "@/components/cart-provider";

const initialState: CheckoutState = { status: "idle", message: "" };
const soles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 2 });
const toCents = (price: string) => { const [whole, fraction = ""] = price.split("."); return Number(whole) * 100 + Number(fraction.padEnd(2, "0")); };

export function CartCheckout({ checkoutKey }: { checkoutKey: string }) {
  const { items, setQuantity, removeItem, clear } = useCart();
  const [state, formAction, pending] = useActionState(placeOrder, initialState);
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");
  const [paymentMethod, setPaymentMethod] = useState("cash_at_pickup");
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + toCents(item.price) * item.quantity, 0) / 100, [items]);

  useEffect(() => {
    if (state.status === "success") {
      clear();
    }
  }, [state.status, clear]);

  if (state.status === "success") {
    return (
      <section className="checkout-success" role="status" aria-live="polite">
        <span className="form-success-mark" aria-hidden="true">✓</span>
        <div className="eyebrow"><span className="eyebrow-line" /> PEDIDO REGISTRADO</div>
        <h2>{state.orderNumber}</h2>
        <p>{state.message}</p>
        {state.publicToken && <Link className="button button-dark" href={`/pedido/${state.publicToken}`}>Ver el pedido <span aria-hidden="true">→</span></Link>}
        <Link className="text-link checkout-back" href="/tienda">Seguir comprando</Link>
      </section>
    );
  }

  if (items.length === 0) {
    return <section className="cart-empty"><span aria-hidden="true">♧</span><h2>Tu carrito está vacío</h2><p>Explora la tienda y agrega los productos que necesitas.</p><Link className="button button-dark" href="/tienda">Ir a la tienda <span aria-hidden="true">→</span></Link></section>;
  }

  return (
    <div className="cart-layout">
      <section className="cart-items-panel">
        <h2>Productos <span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span></h2>
        <div className="cart-item-list">
          {items.map((item) => (
            <article className="cart-item" key={item.productId}>
              <div className="cart-item-visual" aria-hidden="true">⌘</div>
              <div className="cart-item-copy"><strong>{item.name}</strong><span>{soles.format(Number(item.price))}</span></div>
              <label className="cart-quantity">Cantidad
                <select aria-label={`Cantidad de ${item.name}`} value={item.quantity} onChange={(event) => setQuantity(item.productId, Number(event.target.value))}>
                  {Array.from({ length: Math.min(item.stockQuantity, 10) }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}
                </select>
              </label>
              <button className="cart-remove" type="button" onClick={() => removeItem(item.productId)}>Quitar</button>
            </article>
          ))}
        </div>
      </section>

      <form action={formAction} className="checkout-panel">
        <h2>Datos para el pedido</h2>
        <input type="hidden" name="items" value={JSON.stringify(items.map(({ productId, quantity }) => ({ productId, quantity })))} />
        <input type="hidden" name="checkoutKey" value={checkoutKey} />
        <label className="form-honeypot" aria-hidden="true">No completar<input name="website" tabIndex={-1} autoComplete="off" /></label>
        {state.status === "error" && <p className="form-error" role="alert">{state.message}</p>}
        <div className="checkout-fields">
          <label>Nombre completo<input name="customerName" required minLength={2} maxLength={120} autoComplete="name" /></label>
          <label>Correo electrónico<input name="customerEmail" type="email" required maxLength={254} autoComplete="email" /></label>
          <label>Teléfono o WhatsApp<input name="customerPhone" type="tel" required maxLength={30} autoComplete="tel" /></label>
          <label>Forma de entrega<select name="deliveryMethod" value={deliveryMethod} onChange={(event) => { setDeliveryMethod(event.target.value); if (event.target.value === "delivery") setPaymentMethod("coordinate"); }}><option value="pickup">Recojo en tienda</option><option value="delivery">Envío a domicilio</option></select></label>
          {deliveryMethod === "delivery" && <>
            <label className="checkout-field-wide">Dirección<input name="deliveryAddress" required maxLength={300} autoComplete="street-address" placeholder="Av., calle, número y referencia" /></label>
            <label>Distrito<input name="deliveryDistrict" required maxLength={100} autoComplete="address-level3" /></label>
          </>}
          <label className="checkout-field-wide">Nota para el negocio <span>(opcional)</span><textarea name="customerNotes" maxLength={1000} rows={3} placeholder="Horario preferido u otra indicación" /></label>
        </div>
        <fieldset className="payment-options">
          <legend>Forma de pago</legend>
          {deliveryMethod === "pickup" && <label><input type="radio" name="paymentMethod" value="cash_at_pickup" checked={paymentMethod === "cash_at_pickup"} onChange={() => setPaymentMethod("cash_at_pickup")} /> Pagar al recoger en tienda</label>}
          <label><input type="radio" name="paymentMethod" value="coordinate" checked={paymentMethod === "coordinate"} onChange={() => setPaymentMethod("coordinate")} /> Coordinar el pago con el negocio</label>
          <small>El costo de envío se coordina antes de confirmar el despacho.</small>
        </fieldset>
        <label className="checkout-consent"><input type="checkbox" name="contactConsent" required /> Acepto que Nexo Tech me contacte para gestionar la entrega y el pago de este pedido.</label>
        <div className="checkout-total"><span>Subtotal de productos</span><strong>{soles.format(subtotal)}</strong></div>
        {deliveryMethod === "delivery" && <p className="checkout-shipping-note">Envío: por coordinar. No está incluido en este subtotal.</p>}
        <button className="button button-dark checkout-submit" type="submit" disabled={pending}>{pending ? "Registrando pedido…" : "Confirmar pedido"}<span aria-hidden="true">→</span></button>
        <p className="checkout-privacy">El equipo revisará la disponibilidad. Si elegiste envío o pago coordinado, usará el contacto registrado para acordar los detalles.</p>
      </form>
    </div>
  );
}
