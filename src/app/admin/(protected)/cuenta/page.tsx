import { headers } from "next/headers";
import { AccountSettingsForm } from "@/components/account-settings-form";
import { auth } from "@/lib/auth";
import { requireStaff } from "@/lib/require-admin";

export default async function AccountPage() {
  await requireStaff();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  return (
    <>
      <div className="admin-page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PERFIL</div><h1>Mi cuenta</h1><p>Actualiza tu nombre y contraseña de acceso.</p></div></div>
      <section className="admin-panel account-identity">
        <div><span>Correo de acceso</span><strong>{session.user.email}</strong></div>
        <div><span>Rol</span><strong>{session.user.role === "admin" ? "Administrador" : "Empleado"}</strong></div>
        <p>Para cambiar el correo, un administrador puede actualizarlo desde Usuarios.</p>
      </section>
      <AccountSettingsForm currentName={session.user.name} />
    </>
  );
}
