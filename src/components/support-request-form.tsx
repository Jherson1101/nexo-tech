"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { submitSupportRequest } from "@/app/soporte/actions";
import { initialSupportActionState } from "@/types/support";

export function SupportRequestForm() {
  const [state, formAction, pending] = useActionState(
    submitSupportRequest,
    initialSupportActionState,
  );
  const [contactMethod, setContactMethod] = useState<"email" | "whatsapp">("email");

  return (
    <section className="support-form-section" id="solicitud">
      <div className="support-form-wrap">
        <div className="eyebrow"><span className="eyebrow-line" /> CUÉNTANOS QUÉ SUCEDE</div>
        <h2>Solicita una revisión</h2>
        <p className="support-form-intro">Déjanos los datos básicos y nos pondremos en contacto contigo para coordinar el siguiente paso.</p>

        {state.status === "success" ? (
          <div className="form-success" role="status">
            <span className="form-success-mark" aria-hidden="true">✓</span>
            <h3>Solicitud recibida</h3>
            <p>{state.message}</p>
            <Link className="text-link" href="/">Volver al inicio <span>→</span></Link>
          </div>
        ) : (
          <form action={formAction} className="support-form">
            {state.status === "error" && <p className="form-error" role="alert">{state.message}</p>}

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="customerName">Tu nombre</label>
                <input id="customerName" name="customerName" type="text" autoComplete="name" minLength={2} maxLength={120} required />
              </div>
              <div className="form-field">
                <label htmlFor="deviceType">Tipo de dispositivo</label>
                <select id="deviceType" name="deviceType" defaultValue="" required>
                  <option value="" disabled>Elige una opción</option>
                  <option value="desktop">PC de escritorio</option>
                  <option value="laptop">Laptop</option>
                  <option value="phone">Celular</option>
                  <option value="tablet">Tablet</option>
                  <option value="other">Otro dispositivo</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="deviceBrand">Marca <span>(opcional)</span></label>
                <input id="deviceBrand" name="deviceBrand" type="text" maxLength={80} />
              </div>
              <div className="form-field">
                <label htmlFor="deviceModel">Modelo <span>(opcional)</span></label>
                <input id="deviceModel" name="deviceModel" type="text" maxLength={120} />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="problemDescription">¿Qué problema presenta?</label>
              <textarea id="problemDescription" name="problemDescription" minLength={10} maxLength={3000} rows={5} required />
              <small>No incluyas contraseñas, códigos de desbloqueo ni datos bancarios.</small>
            </div>

            <div className="form-grid contact-grid">
              <div className="form-field">
                <label htmlFor="contactMethod">¿Cómo prefieres que te contactemos?</label>
                <select id="contactMethod" name="contactMethod" value={contactMethod} onChange={(event) => setContactMethod(event.target.value as "email" | "whatsapp")}>
                  <option value="email">Correo electrónico</option>
                  <option value="whatsapp">WhatsApp o teléfono</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="contactValue">{contactMethod === "email" ? "Tu correo electrónico" : "Tu número de contacto"}</label>
                <input
                  id="contactValue"
                  name="contactValue"
                  type={contactMethod === "email" ? "email" : "tel"}
                  autoComplete={contactMethod === "email" ? "email" : "tel"}
                  maxLength={contactMethod === "email" ? 254 : 30}
                  required
                />
              </div>
            </div>

            <div className="form-honeypot" aria-hidden="true">
              <label htmlFor="website">Deja este campo vacío</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <label className="form-consent">
              <input type="checkbox" name="contactConsent" required />
              <span>Acepto que Nexo Tech me contacte para responder esta solicitud.</span>
            </label>

            <button className="button button-dark form-submit" type="submit" disabled={pending}>
              {pending ? "Enviando solicitud…" : "Enviar solicitud"}<span aria-hidden="true">↗</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
