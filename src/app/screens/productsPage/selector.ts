import { createSelector } from "reselect";
import { AppRootState } from "../../lib/types/screen";

const selectProductsPage = (state: AppRootState) => state.productsPage;

export const retrieveAdmin = createSelector(
  selectProductsPage,
  (Products) => Products.admin,
);

export const retrieveChosenProduct = createSelector(
  selectProductsPage,
  (Products) => Products.chosenProduct,
);

export const retrieveProducts = createSelector(
  selectProductsPage,
  (Products) => Products.products,
);
