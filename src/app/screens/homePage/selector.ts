import { createSelector } from "reselect";
import { AppRootState } from "../../lib/types/screen";

const selectHomePage = (state: AppRootState) => state.homePage;

export const retrieveBestSellers = createSelector(
  selectHomePage,
  (HomePage) => HomePage.bestSellers,
);

export const retrieveNewProducts = createSelector(
  selectHomePage,
  (HomePage) => HomePage.newProducts,
);

// export const retrieveTopUsers = createSelector(
//   selectHomePage,
//   (HomePage) => HomePage.topUsers,
// );
