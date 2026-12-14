import Link from "next/link";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { AdminSignOut } from "@/components/admin-sign-out";
import { requireStaff } from "@/lib/require-admin";

async function ProtectedAdmin({ children }: Readonly<{ children: ReactNode }>) {
  const session = await requireStaff();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="brand" href="/admin" aria-label="Nexo Tech, panel">
          <span className="brand-mark">n<span>.</span></span>
          <span className="brand-name">nexo<span>tech</span></span>
        </Link>
        <p className="admin-sidebar-label">Administración</p>
        <nav className="admin-nav" aria-label="Menú de administración">
          <Link href="/admin">Resumen</Link>
          <Link href="/admin/productos">Productos</Link>
          <Link href="/admin/pedidos">Pedidos</Link>
          <Link href="/admin/categorias">Categorías</Link>
          <Link href="/admin/solicitudes">Soporte</Link>
          {session.user.role === "admin" && <Link href="/admin/usuarios">Usuarios</Link>}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link className="admin-store-link" href="/admin/cuenta">Mi cuenta <span aria-hidden="true">↗</span></Link>
          <Link className="admin-store-link" href="/">Ver tienda <span aria-hidden="true">↗</span></Link>
          <AdminSignOut />
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <span>Panel de administración · {session.user.name}</span>
          <Link href="/">Ir a la tienda ↗</Link>
        </header>
        <main id="main-content" className="admin-main">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense fallback={<div className="admin-main" aria-busy="true">Cargando panel…</div>}>
      <ProtectedAdmin>{children}</ProtectedAdmin>
    </Suspense>
  );
}
