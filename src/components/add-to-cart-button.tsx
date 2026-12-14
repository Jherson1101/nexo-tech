"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";

export function AddToCartButton({ product }: { product: { id: string; name: string; price: string; stockQuantity: number } }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function add() {
    addItem({ productId: product.id, name: product.name, price: product.price, stockQuantity: product.stockQuantity });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  }

  return <button className="add-to-cart" type="button" onClick={add} disabled={product.stockQuantity < 1}>
    {product.stockQuantity < 1 ? "Agotado" : added ? "Agregado ✓" : "Agregar al carrito"}
  </button>;
}
