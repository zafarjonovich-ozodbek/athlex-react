import { useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Product } from "../lib/types/product";
import { CartItem } from "../lib/types/search";
import { AppDispatch, RootState } from "../store";
import ProductService from "../services/ProductService";
import { sweetErrorHandling } from "../lib/sweetAlert";
import {
  addCartItem,
  clearCart,
  decreaseCartItem,
  getProductVariant,
  increaseCartItem,
  productToCartItem,
  removeCartItem,
  restoreLegacyCart,
} from "../screens/productsPage/cartSlice";

const STANDARD_SHIPPING_COST = 5;
const FREE_SHIPPING_THRESHOLD = 100;
let legacyRestoreInFlight: Promise<void> | null = null;

export default function useBasket() {
  const dispatch = useDispatch<AppDispatch>();
  const { items: cartItems, pendingLegacyIds } = useSelector(
    (state: RootState) => state.cart,
  );

  useEffect(() => {
    if (pendingLegacyIds.length === 0 || legacyRestoreInFlight) return;

    const legacyIds = [...pendingLegacyIds];
    legacyRestoreInFlight = new ProductService()
      .getProducts({ page: 1, limit: 100, order: "productViews" })
      .then((products) => {
        const quantityById = new Map<string, number>();
        legacyIds.forEach((id) => {
          quantityById.set(id, (quantityById.get(id) || 0) + 1);
        });
        const restoredItems: CartItem[] = products
          .filter((product) => quantityById.has(product._id))
          .map((product) =>
            productToCartItem(
              product,
              Math.min(
                quantityById.get(product._id) || 1,
                product.productLeftCount,
              ),
            ),
          );
        dispatch(restoreLegacyCart(restoredItems));
      })
      .catch((error) => {
        console.error("Could not restore saved basket:", error);
        void sweetErrorHandling(error, "Unable to restore your saved basket right now.");
      })
      .finally(() => {
        legacyRestoreInFlight = null;
      });
  }, [dispatch, pendingLegacyIds]);

  const addToBasket = useCallback(
    (product: Product, quantity = 1) => {
      const variant = getProductVariant(product);
      const currentQuantity =
        cartItems.find(
          (item) => item._id === product._id && item.variant === variant,
        )?.quantity || 0;
      const requestedQuantity = Number.isFinite(quantity)
        ? Math.max(1, Math.floor(quantity))
        : 1;
      const allowedQuantity = Math.min(
        requestedQuantity,
        Math.max(0, product.productLeftCount - currentQuantity),
      );
      if (allowedQuantity < 1) return false;
      dispatch(addCartItem(productToCartItem(product, allowedQuantity)));
      return true;
    },
    [cartItems, dispatch],
  );

  const removeFromBasket = useCallback(
    (id: string, variant: string) => dispatch(removeCartItem({ id, variant })),
    [dispatch],
  );

  const increaseQuantity = useCallback(
    (id: string, variant: string) =>
      dispatch(increaseCartItem({ id, variant })),
    [dispatch],
  );

  const decreaseQuantity = useCallback(
    (id: string, variant: string) =>
      dispatch(decreaseCartItem({ id, variant })),
    [dispatch],
  );

  const clearBasket = useCallback(() => dispatch(clearCart()), [dispatch]);

  const getQuantityInBasket = useCallback(
    (product: Product) => {
      const variant = getProductVariant(product);
      return (
        cartItems.find(
          (item) => item._id === product._id && item.variant === variant,
        )?.quantity || 0
      );
    },
    [cartItems],
  );

  const getRemainingStock = useCallback(
    (product: Product) =>
      Math.max(0, product.productLeftCount - getQuantityInBasket(product)),
    [getQuantityInBasket],
  );

  const totals = useMemo(() => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const totalQuantity = cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    const shipping =
      totalQuantity === 0
        ? 0
        : subtotal > FREE_SHIPPING_THRESHOLD
          ? 0
          : STANDARD_SHIPPING_COST;

    return {
      subtotal,
      shipping,
      total: subtotal + shipping,
      totalQuantity,
      freeShippingUnlocked:
        totalQuantity > 0 && subtotal > FREE_SHIPPING_THRESHOLD,
      amountToFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    };
  }, [cartItems]);

  const calculateSubtotal = useCallback(
    () => totals.subtotal,
    [totals.subtotal],
  );
  const calculateShipping = useCallback(
    () => totals.shipping,
    [totals.shipping],
  );
  const calculateTotal = useCallback(() => totals.total, [totals.total]);

  return {
    cartItems,
    addToBasket,
    removeFromBasket,
    increaseQuantity,
    decreaseQuantity,
    clearBasket,
    calculateSubtotal,
    calculateShipping,
    calculateTotal,
    totalQuantity: totals.totalQuantity,
    freeShippingUnlocked: totals.freeShippingUnlocked,
    amountToFreeShipping: totals.amountToFreeShipping,
    getQuantityInBasket,
    getRemainingStock,
  };
}
