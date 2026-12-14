import type { Metadata } from "next";
import Link from "next/link";
import { SupportRequestForm } from "@/components/support-request-form";

export const metadata: Metadata = {
  title: "Soporte técnico | Nexo Tech",
  description: "Solicita soporte técnico para computadoras y dispositivos en Nexo Tech.",
};

const services = [
  { number: "01", title: "Computadoras y laptops", description: "Revisión de fallas, lentitud, problemas de inicio y orientación para mejoras." },
  { number: "02", title: "Celulares y tablets", description: "Evaluación inicial de problemas de funcionamiento y ayuda para encontrar el siguiente paso." },
  { number: "03", title: "Configuración y mantenimiento", description: "Ayuda con instalación de programas, puesta a punto y configuración de dispositivos." },
];

export default function SupportPage() {
  return (
    <main id="main-content" className="inner-page support-page">
      <section className="page-intro support-intro">
        <div className="eyebrow"><span className="eyebrow-line" /> SOPORTE TÉCNICO</div>
        <h1>Volvamos a ponerlo en marcha.</h1>
        <p>Cuéntanos qué le pasa a tu equipo y te contactaremos para coordinar el siguiente paso.</p>
        <a className="button button-dark" href="#solicitud">Solicitar soporte <span aria-hidden="true">↘</span></a>
      </section>

      <section className="service-section">
        <div className="eyebrow"><span className="eyebrow-line" /> EQUIPOS QUE PODEMOS REVISAR</div>
        <h2>¿Con qué necesitas ayuda?</h2>
        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <span className="service-number">{service.number}</span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </section>

      <SupportRequestForm />

      <section className="support-next-step">
        <div><span className="support-kicker">¿BUSCABAS UN ACCESORIO?</span><h2>También tenemos tecnología para tu día a día.</h2></div>
        <Link className="button button-light" href="/tienda">Explorar la tienda <span aria-hidden="true">↗</span></Link>
      </section>
    </main>
  );
}
