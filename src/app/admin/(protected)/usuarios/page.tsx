import { Suspense } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/require-admin";
import { createAccount, updateAccount, changeAccountRole, resetAccountPassword, toggleAccountAccess } from "./actions";

async function UserDirectory() {
  const session = await requireAdmin();
  const result = await auth.api.listUsers({ query: { limit: 100, sortBy: "createdAt", sortDirection: "asc" }, headers: await headers() });

  return (
    <section className="admin-list-section">
      <h2>Cuentas registradas <span>{result.total}</span></h2>
      {result.users.length === 0 ? <p className="admin-empty">Todavía no hay cuentas.</p> : (
        <div className="admin-edit-list">
          {result.users.map((user) => {
            const isSelf = user.id === session.user.id;
            const isAdmin = user.role === "admin";
            return (
              <details className="admin-edit-item" key={user.id}>
                <summary>
                  <strong>{user.name}</strong>
                  <span className="admin-user-email">{user.email}</span>
                  <span className={`admin-status ${isAdmin ? "status-active" : ""}`}>{isAdmin ? "Administrador" : "Empleado"}</span>
                  <span className={`admin-status ${user.banned ? "request-cancelled" : "status-active"}`}>{user.banned ? "Suspendido" : "Activo"}</span>
                </summary>
                <div className="admin-user-details">
                  <form action={updateAccount} className="admin-form-grid">
                    <input type="hidden" name="userId" value={user.id} />
                    <label>Nombre<input name="name" defaultValue={user.name} maxLength={120} required /></label>
                    <label>Correo de acceso<input name="email" type="email" defaultValue={user.email} maxLength={254} required /></label>
                    <button className="button button-dark admin-submit" type="submit">Guardar datos</button>
                  </form>
                  {!isSelf && <>
                    <form action={changeAccountRole} className="admin-user-action-form">
                      <input type="hidden" name="userId" value={user.id} />
                      <label>Rol<select name="role" defaultValue={isAdmin ? "admin" : "user"}><option value="user">Empleado</option><option value="admin">Administrador</option></select></label>
                      <button className="button button-light" type="submit">Guardar rol</button>
                    </form>
                    <details className="admin-password-reset">
                      <summary>Restablecer contraseña</summary>
                      <form action={resetAccountPassword} className="admin-user-action-form">
                        <input type="hidden" name="userId" value={user.id} />
                        <label>Nueva contraseña temporal<input name="password" type="password" minLength={8} maxLength={128} autoComplete="new-password" required /></label>
                        <button className="button button-light" type="submit">Cambiar contraseña</button>
                        <small>La contraseña no se muestra después de guardarla. Comunícala al empleado por un canal privado.</small>
                      </form>
                    </details>
                    <form action={toggleAccountAccess} className="admin-user-suspend-form">
                      <input type="hidden" name="userId" value={user.id} />
                      <input type="hidden" name="action" value={user.banned ? "unban" : "ban"} />
                      <button className="button button-light" type="submit">{user.banned ? "Reactivar acceso" : "Suspender acceso"}</button>
                      <small>Las cuentas no se eliminan para conservar el historial de actividad.</small>
                    </form>
                  </>}
                </div>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}

async function AdminUsersContent() {
  await requireAdmin();
  return (
    <>
      <div className="admin-page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ACCESOS</div><h1>Usuarios</h1><p>Crea cuentas y define quién puede administrar el negocio. Los empleados pueden operar el catálogo, pedidos y soporte.</p></div></div>
      <section className="admin-panel">
        <h2>Nueva cuenta</h2>
        <form action={createAccount} className="admin-form-grid">
          <label>Nombre<input name="name" minLength={2} maxLength={120} required /></label>
          <label>Correo de acceso<input name="email" type="email" maxLength={254} autoComplete="email" required /></label>
          <label>Contraseña inicial<input name="password" type="password" minLength={8} maxLength={128} autoComplete="new-password" required /><small>Usa al menos 8 caracteres y entrega la clave por un canal privado.</small></label>
          <label>Rol<select name="role" defaultValue="user"><option value="user">Empleado</option><option value="admin">Administrador</option></select></label>
          <button className="button button-dark admin-submit" type="submit">Crear cuenta <span aria-hidden="true">↗</span></button>
        </form>
      </section>
      <Suspense fallback={<section className="admin-panel" aria-busy="true">Cargando cuentas…</section>}><UserDirectory /></Suspense>
    </>
  );
}

export default function AdminUsersPage() {
  return <Suspense fallback={<section className="admin-main" aria-busy="true">Cargando administración de usuarios…</section>}><AdminUsersContent /></Suspense>;
}
