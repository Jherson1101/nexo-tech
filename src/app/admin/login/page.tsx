import type { Metadata } from "next";
import Link from "next/link";
import { AdminLoginForm } from "@/components/admin-login-form";

export const metadata: Metadata = {
  title: "Acceso administrativo | Nexo Tech",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main id="main-content" className="admin-login-page">
      <section className="admin-login-card">
        <Link className="brand" href="/" aria-label="Nexo Tech, inicio"><span className="brand-mark">n<span>.</span></span><span className="brand-name">nexo<span>tech</span></span></Link>
        <div className="eyebrow"><span className="eyebrow-line" /> ÁREA PRIVADA</div>
        <h1>Panel de administración</h1>
        <p>Ingresa con la cuenta administradora del negocio.</p>
        <AdminLoginForm />
      </section>
    </main>
  );
}
