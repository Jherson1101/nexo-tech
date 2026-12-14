export type CartItem = {
  productId: string;
  name: string;
  price: string;
  stockQuantity: number;
  quantity: number;
};

export const CART_STORAGE_KEY = "nexotech-cart-v1";
