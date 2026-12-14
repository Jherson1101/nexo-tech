"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

export function AccountSettingsForm({ currentName }: { currentName: string }) {
  const [nameMessage, setNameMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [namePending, setNamePending] = useState(false);
  const [passwordPending, setPasswordPending] = useState(false);

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNamePending(true);
    setNameMessage("");
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    const result = await authClient.updateUser({ name });
    setNameMessage(result.error ? "No se pudo guardar el nombre." : "Nombre actualizado.");
    setNamePending(false);
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordPending(true);
    setPasswordMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const currentPassword = String(form.get("currentPassword") ?? "");
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmation = String(form.get("confirmation") ?? "");
    if (newPassword !== confirmation) {
      setPasswordMessage("La nueva contraseña y su confirmación no coinciden.");
      setPasswordPending(false);
      return;
    }
    const result = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
    if (result.error) {
      setPasswordMessage("No se cambió la contraseña. Verifica la actual y vuelve a intentar.");
    } else {
      formElement.reset();
      setPasswordMessage("Contraseña actualizada. Se cerraron tus otras sesiones.");
    }
    setPasswordPending(false);
  }

  return (
    <div className="account-settings-grid">
      <section className="admin-panel">
        <h2>Nombre de la cuenta</h2>
        <form className="admin-form-grid account-form" onSubmit={saveName}>
          <label className="admin-form-wide">Nombre visible<input name="name" defaultValue={currentName} minLength={2} maxLength={120} required /></label>
          <button className="button button-dark admin-submit" type="submit" disabled={namePending}>{namePending ? "Guardando…" : "Guardar nombre"}</button>
          {nameMessage && <p className="account-message" role="status">{nameMessage}</p>}
        </form>
      </section>
      <section className="admin-panel">
        <h2>Cambiar contraseña</h2>
        <form className="admin-form-grid account-form" onSubmit={changePassword}>
          <label className="admin-form-wide">Contraseña actual<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
          <label>Nueva contraseña<input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /><small>Usa al menos 8 caracteres.</small></label>
          <label>Repetir nueva contraseña<input name="confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
          <button className="button button-dark admin-submit" type="submit" disabled={passwordPending}>{passwordPending ? "Actualizando…" : "Actualizar contraseña"}</button>
          {passwordMessage && <p className="account-message" role="status">{passwordMessage}</p>}
        </form>
      </section>
    </div>
  );
}
