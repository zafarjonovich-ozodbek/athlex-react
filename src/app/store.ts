import { configureStore, ThunkAction, Action } from "@reduxjs/toolkit";
import HomePageReducer from "./screens/homePage/slice";
import reduxLogger from "redux-logger";
import ProductsPageReducers from "./screens/productsPage/slice";
import CartReducer, {
  CART_STORAGE_KEY,
} from "./screens/productsPage/cartSlice";
import OrdersPageReducer from "./screens/ordersPage/slice";

export const store = configureStore({
  // Log qoldirish uchun
  middleware: (getDefaultMiddleware) =>
    //@ts-ignore
    getDefaultMiddleware().concat(reduxLogger),
  reducer: {
    homePage: HomePageReducer,
    productsPage: ProductsPageReducers,
    cart: CartReducer,
    ordersPage: OrdersPageReducer,
  },
});

let previousCartState = store.getState().cart;
store.subscribe(() => {
  const cartState = store.getState().cart;
  if (cartState === previousCartState) return;
  previousCartState = cartState;
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        items: cartState.items,
        pendingLegacyIds: cartState.pendingLegacyIds,
      }),
    );
  } catch {
    // Keep the in-memory basket usable when storage is unavailable.
  }
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
