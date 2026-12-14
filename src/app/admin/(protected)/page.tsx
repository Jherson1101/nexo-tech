import Link from "next/link";
import { getAdminSummary } from "@/data/admin";

export default async function AdminHomePage() {
  const summary = await getAdminSummary();

  const cards = [
    { label: "Productos activos", value: summary.products, href: "/admin/productos" },
    { label: "Categorías activas", value: summary.categories, href: "/admin/categorias" },
    { label: "Solicitudes nuevas", value: summary.newRequests, href: "/admin/solicitudes" },
    { label: "Pedidos abiertos", value: summary.openOrders, href: "/admin/pedidos" },
    { label: "Pedidos totales", value: summary.orders, href: "/admin/pedidos" },
  ];

  return (
    <>
      <div className="admin-page-heading">
        <div><div className="eyebrow"><span className="eyebrow-line" /> ESPACIO DE TRABAJO</div><h1>Resumen</h1><p>Gestiona el catálogo y revisa las solicitudes de soporte.</p></div>
      </div>

      <section className="admin-stat-grid" aria-label="Resumen del negocio">
        {cards.map((card) => <Link className="admin-stat-card" href={card.href} key={card.label}><span>{card.label}</span><strong>{card.value}</strong><span className="admin-card-arrow">Abrir →</span></Link>)}
      </section>

      <section className="admin-shortcuts">
        <h2>Accesos rápidos</h2>
        <div className="admin-shortcut-grid">
          <Link href="/admin/productos">+ Añadir producto</Link>
          <Link href="/admin/categorias">+ Añadir categoría</Link>
          <Link href="/admin/solicitudes">Revisar solicitudes nuevas →</Link>
        </div>
      </section>
    </>
  );
}
