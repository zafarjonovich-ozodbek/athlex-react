import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ProductCollection, ProductSize } from "../../lib/enums/product.enum";
import { Product } from "../../lib/types/product";
import { CartItem } from "../../lib/types/search";

export const CART_STORAGE_KEY = "athlex-shop-cart";

export interface CartState {
  items: CartItem[];
  pendingLegacyIds: string[];
}

function readInitialCart(): CartState {
  if (typeof window === "undefined") {
    return { items: [], pendingLegacyIds: [] };
  }

  try {
    const stored = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (Array.isArray(stored)) {
      if (stored.every((item) => typeof item === "string")) {
        return { items: [], pendingLegacyIds: stored };
      }
      return { items: stored.flatMap(normalizeCartItem), pendingLegacyIds: [] };
    }
    if (stored && typeof stored === "object") {
      return {
        items: Array.isArray(stored.items) ? stored.items.flatMap(normalizeCartItem) : [],
        pendingLegacyIds: Array.isArray(stored.pendingLegacyIds)
          ? stored.pendingLegacyIds.filter((id: unknown): id is string => typeof id === "string")
          : [],
      };
    }
  } catch {
    // Corrupt or unavailable storage should not prevent the app from starting.
  }

  return { items: [], pendingLegacyIds: [] };
}

function isCartItem(item: any): item is CartItem {
  return (
    item &&
    typeof item._id === "string" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    typeof item.quantity === "number" &&
    typeof item.image === "string" &&
    (item.variant === undefined || typeof item.variant === "string") &&
    (item.stock === undefined || typeof item.stock === "number")
  );
}

function normalizeCartItem(item: any): CartItem[] {
  if (!isCartItem(item)) return [];
  const stock = typeof item.stock === "number" ? Math.max(0, item.stock) : Number.MAX_SAFE_INTEGER;
  if (stock === 0) return [];
  return [
    {
      ...item,
      variant: item.variant || "Standard size",
      quantity: Math.min(stock, Math.max(1, Math.floor(item.quantity))),
      stock,
    },
  ];
}

export function getProductVariant(product: Product): string {
  if (
    product.productCollection === ProductCollection.SUPPLEMENT &&
    product.productVolume > 0
  ) {
    return `${product.productVolume} g`;
  }
  const labels: Record<ProductSize, string> = {
    [ProductSize.SMALL]: "Small",
    [ProductSize.NORMAL]: "Standard size",
    [ProductSize.LARGE]: "Large",
  };
  return labels[product.productSize] || "Standard size";
}

export function productToCartItem(product: Product, quantity = 1): CartItem {
  return {
    _id: product._id,
    quantity,
    name: product.productName,
    price: product.productPrice,
    image: product.productImages?.[0] || "",
    variant: getProductVariant(product),
    stock: Math.max(0, product.productLeftCount),
  };
}

const cartSlice = createSlice({
  name: "cart",
  initialState: readInitialCart(),
  reducers: {
    addCartItem: (state, action: PayloadAction<CartItem>) => {
      const incoming = action.payload;
      const existing = state.items.find(
        (item) => item._id === incoming._id && item.variant === incoming.variant,
      );
      const stock = Math.max(0, incoming.stock);

      if (existing) {
        existing.stock = stock;
        existing.quantity = Math.min(stock, existing.quantity + incoming.quantity);
        existing.price = incoming.price;
        existing.name = incoming.name;
        existing.image = incoming.image;
      } else if (stock > 0) {
        state.items.push({
          ...incoming,
          quantity: Math.min(stock, Math.max(1, incoming.quantity)),
        });
      }
    },
    increaseCartItem: (
      state,
      action: PayloadAction<{ id: string; variant: string }>,
    ) => {
      const item = state.items.find(
        (entry) => entry._id === action.payload.id && entry.variant === action.payload.variant,
      );
      if (item && item.quantity < item.stock) item.quantity += 1;
    },
    decreaseCartItem: (
      state,
      action: PayloadAction<{ id: string; variant: string }>,
    ) => {
      const item = state.items.find(
        (entry) => entry._id === action.payload.id && entry.variant === action.payload.variant,
      );
      if (item && item.quantity > 1) item.quantity -= 1;
    },
    removeCartItem: (
      state,
      action: PayloadAction<{ id: string; variant: string }>,
    ) => {
      state.items = state.items.filter(
        (item) => item._id !== action.payload.id || item.variant !== action.payload.variant,
      );
    },
    clearCart: (state) => {
      state.items = [];
      state.pendingLegacyIds = [];
    },
    restoreLegacyCart: (state, action: PayloadAction<CartItem[]>) => {
      if (state.pendingLegacyIds.length === 0) return;
      for (const restored of action.payload) {
        const existing = state.items.find(
          (item) => item._id === restored._id && item.variant === restored.variant,
        );
        if (existing) {
          existing.quantity = Math.min(existing.stock, existing.quantity + restored.quantity);
        } else if (restored.stock > 0) {
          state.items.push(restored);
        }
      }
      state.pendingLegacyIds = [];
    },
  },
});

export const {
  addCartItem,
  increaseCartItem,
  decreaseCartItem,
  removeCartItem,
  clearCart,
  restoreLegacyCart,
} = cartSlice.actions;

export default cartSlice.reducer;
