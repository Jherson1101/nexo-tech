import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function requireStaff() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session || !["admin", "user"].includes(session.user.role ?? "")) {
    redirect("/admin/login");
  }

  return session;
}

export async function requireAdmin() {
  const session = await requireStaff();
  if (session.user.role !== "admin") redirect("/admin");
  return session;
}
