"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { CART_STORAGE_KEY, type CartItem } from "@/lib/cart";

type CartContextValue = {
  items: CartItem[];
  count: number;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
};

const EMPTY_CART: CartItem[] = [];
const CartContext = createContext<CartContextValue | null>(null);
let currentCart: CartItem[] | null = null;
const subscribers = new Set<() => void>();

function readCart(): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return EMPTY_CART;
    return parsed.filter((item): item is CartItem =>
      item && typeof item.productId === "string" && typeof item.name === "string" &&
      typeof item.price === "string" && Number.isInteger(item.quantity) && item.quantity > 0 &&
      Number.isInteger(item.stockQuantity) && item.stockQuantity >= 0,
    );
  } catch {
    return EMPTY_CART;
  }
}

function getCartSnapshot() {
  if (typeof window === "undefined") return EMPTY_CART;
  currentCart ??= readCart();
  return currentCart;
}

function subscribe(listener: () => void) {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
}

function saveCart(next: CartItem[]) {
  currentCart = next;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // The cart remains available in memory for the current page session.
  }
  subscribers.forEach((listener) => listener());
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getCartSnapshot, () => EMPTY_CART);

  const addItem = useCallback((item: Omit<CartItem, "quantity">) => {
    const current = getCartSnapshot();
    const found = current.find((entry) => entry.productId === item.productId);
    if (found) {
      saveCart(current.map((entry) => entry.productId === item.productId
        ? { ...entry, ...item, quantity: Math.min(entry.quantity + 1, item.stockQuantity) }
        : entry));
    } else if (item.stockQuantity > 0 && current.length < 20) {
      saveCart([...current, { ...item, quantity: 1 }]);
    }
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const current = getCartSnapshot();
    saveCart(current.map((item) => item.productId === productId
      ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stockQuantity)) }
      : item));
  }, []);

  const removeItem = useCallback((productId: string) => {
    saveCart(getCartSnapshot().filter((item) => item.productId !== productId));
  }, []);

  const clear = useCallback(() => saveCart(EMPTY_CART), []);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const value = useMemo(() => ({ items, count, addItem, setQuantity, removeItem, clear }), [items, count, addItem, setQuantity, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider.");
  return context;
}
