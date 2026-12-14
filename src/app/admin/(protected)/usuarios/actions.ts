"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/require-admin";

const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function adminHeaders() {
  await requireAdmin();
  return headers();
}

export async function createAccount(data: FormData) {
  const requestHeaders = await adminHeaders();
  const name = text(data, "name");
  const email = text(data, "email").toLowerCase();
  const password = text(data, "password");
  const roleValue = text(data, "role");
  if (name.length < 2 || name.length > 120 || !emailPattern.test(email) || email.length > 254 || password.length < 8 || password.length > 128 || !["admin", "user"].includes(roleValue)) {
    throw new Error("Revisa el nombre, correo, contraseña (mínimo 8 caracteres) y rol.");
  }
  const role = roleValue as "admin" | "user";
  await auth.api.createUser({ body: { name, email, password, role }, headers: await requestHeaders });
  revalidatePath("/admin/usuarios");
}

export async function updateAccount(data: FormData) {
  const requestHeaders = await adminHeaders();
  const userId = text(data, "userId");
  const name = text(data, "name");
  const email = text(data, "email").toLowerCase();
  if (!userId || name.length < 2 || name.length > 120 || !emailPattern.test(email) || email.length > 254) {
    throw new Error("Revisa el nombre y correo de la cuenta.");
  }
  await auth.api.adminUpdateUser({ body: { userId, data: { name, email } }, headers: await requestHeaders });
  revalidatePath("/admin/usuarios");
}

export async function changeAccountRole(data: FormData) {
  const session = await requireAdmin();
  const requestHeaders = await headers();
  const userId = text(data, "userId");
  const roleValue = text(data, "role");
  if (!userId || !["admin", "user"].includes(roleValue)) throw new Error("Selecciona una cuenta y un rol válido.");
  const role = roleValue as "admin" | "user";
  if (userId === session.user.id) throw new Error("No puedes cambiar tu propio rol desde esta pantalla.");

  const target = await auth.api.getUser({ query: { id: userId }, headers: requestHeaders });
  if (target.role === "admin" && role !== "admin") {
    const admins = await auth.api.listUsers({
      query: { filterField: "role", filterValue: "admin", filterOperator: "eq", limit: 100 },
      headers: requestHeaders,
    });
    const otherActiveAdmin = admins.users.some((user) => user.id !== userId && !user.banned);
    if (!otherActiveAdmin) throw new Error("Debe quedar al menos otro administrador activo.");
  }
  await auth.api.setRole({ body: { userId, role }, headers: requestHeaders });
  revalidatePath("/admin/usuarios");
}

export async function resetAccountPassword(data: FormData) {
  const requestHeaders = await adminHeaders();
  const userId = text(data, "userId");
  const password = text(data, "password");
  if (!userId || password.length < 8 || password.length > 128) throw new Error("La contraseña temporal debe tener entre 8 y 128 caracteres.");
  await auth.api.setUserPassword({ body: { userId, newPassword: password }, headers: await requestHeaders });
  await auth.api.revokeUserSessions({ body: { userId }, headers: await requestHeaders });
  revalidatePath("/admin/usuarios");
}

export async function toggleAccountAccess(data: FormData) {
  const session = await requireAdmin();
  const requestHeaders = await headers();
  const userId = text(data, "userId");
  const action = text(data, "action");
  if (!userId || userId === session.user.id || !["ban", "unban"].includes(action)) {
    throw new Error("No puedes suspender tu propia cuenta.");
  }
  const target = await auth.api.getUser({ query: { id: userId }, headers: requestHeaders });
  if (action === "ban" && target.role === "admin") {
    const admins = await auth.api.listUsers({ query: { filterField: "role", filterValue: "admin", filterOperator: "eq", limit: 100 }, headers: requestHeaders });
    const otherActiveAdmin = admins.users.some((user) => user.id !== userId && !user.banned);
    if (!otherActiveAdmin) throw new Error("Debe quedar al menos otro administrador activo.");
  }
  if (action === "ban") {
    await auth.api.banUser({ body: { userId, banReason: "Acceso suspendido por administración" }, headers: requestHeaders });
  } else {
    await auth.api.unbanUser({ body: { userId }, headers: requestHeaders });
  }
  revalidatePath("/admin/usuarios");
}
