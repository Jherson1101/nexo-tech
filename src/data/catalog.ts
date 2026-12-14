export type Product = {
  category: string;
  name: string;
  price: string;
  oldPrice?: string;
  icon: string;
  tone: "mint" | "lavender" | "peach" | "blue";
  badge: string;
};

export const featuredProducts: Product[] = [
  { category: "TECLADOS", name: "Teclado mecánico Nova 75", price: "S/ 189", oldPrice: "S/ 229", icon: "⌨", tone: "mint", badge: "MÁS VENDIDO" },
  { category: "AUDIO", name: "Audífonos Pulse inalámbricos", price: "S/ 149", oldPrice: "S/ 189", icon: "◖))", tone: "lavender", badge: "-20%" },
  { category: "MOUSE", name: "Mouse inalámbrico Orbit", price: "S/ 79", icon: "◉", tone: "peach", badge: "NUEVO" },
  { category: "HUBS & CABLES", name: "Hub USB-C 6 en 1", price: "S/ 119", oldPrice: "S/ 149", icon: "⌁", tone: "blue", badge: "-20%" },
  {category: "WEBCAMS", name: "Webcam Full HD Focus", price: "S/ 139", icon: "◎", tone: "blue", badge: "NUEVO",},
];
