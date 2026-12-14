"use server";

import { dbPool } from "@/lib/db";
import type { SupportActionState } from "@/types/support";

export async function submitSupportRequest(_previous: SupportActionState, formData: FormData): Promise<SupportActionState> {
  if (String(formData.get("website") ?? "").trim()) return { status: "success", message: "Gracias. Recibimos tu solicitud y nos pondremos en contacto contigo." };
  const value = (key: string) => String(formData.get(key) ?? "").trim();
  const name = value("customerName");
  const deviceType = value("deviceType");
  const brand = value("deviceBrand");
  const model = value("deviceModel");
  const problem = value("problemDescription");
  const method = value("contactMethod");
  const contact = value("contactValue");
  if (name.length < 2 || name.length > 120 || !["desktop", "laptop", "phone", "tablet", "other"].includes(deviceType) || problem.length < 10 || problem.length > 3000 || !["email", "whatsapp"].includes(method) || !contact || contact.length > 254 || formData.get("contactConsent") !== "on") {
    return { status: "error", message: "Revisa los campos e indica que aceptas que te contactemos." };
  }
  try {
    await dbPool.query(
      `INSERT INTO support_requests (customer_name, device_type, device_brand, device_model, problem_description, contact_method, contact_value, contact_consent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)`,
      [name, deviceType, brand || null, model || null, problem, method, contact],
    );
    return { status: "success", message: "Recibimos tu solicitud. Nos pondremos en contacto contigo para coordinar una revisión." };
  } catch {
    return { status: "error", message: "No pudimos guardar la solicitud. Inténtalo nuevamente." };
  }
}
