"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartButton() {
  const { count } = useCart();
  return <Link className="cart-link" href="/carrito" aria-label={`Carrito, ${count} productos`}>♧ <span className="cart-count">{count}</span></Link>;
}
