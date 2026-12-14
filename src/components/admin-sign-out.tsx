"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AdminSignOut() {
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return <button className="admin-signout" type="button" onClick={handleSignOut}>Cerrar sesión</button>;
}
