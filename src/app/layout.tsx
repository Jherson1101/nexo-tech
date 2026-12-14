import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexo Tech | Tecnología para tu día a día",
  description:
    "Encuentra periféricos y accesorios para tus dispositivos. También te ayudamos con soporte técnico.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
