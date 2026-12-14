"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AdminLoginForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      const result = await authClient.signIn.email({ email, password, callbackURL: "/admin" });

      if (result.error) {
        setErrorMessage("No pudimos iniciar sesión. Revisa tu correo y contraseña.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMessage("No se pudo conectar. Inténtalo nuevamente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="admin-login-form" onSubmit={handleSubmit}>
      {errorMessage && <p className="admin-form-error" role="alert">{errorMessage}</p>}
      <label htmlFor="admin-email">Correo</label>
      <input id="admin-email" name="email" type="email" autoComplete="username" required />
      <label htmlFor="admin-password">Contraseña</label>
      <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
      <button className="button button-dark" type="submit" disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar al panel"}<span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
