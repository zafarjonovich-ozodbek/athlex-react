import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { HomePageState } from "../../lib/types/screen";

const initialState: HomePageState = {
  bestSellers: [],
  newProducts: [],
  //   topUsers: [],
};

const homePageSlice = createSlice({
  name: "homePage",
  initialState,
  reducers: {
    setPopularDishes: (state, action) => {
      state.bestSellers = action.payload;
    },
    setNewDishes: (state, action) => {
      state.newProducts = action.payload;
    },
    // setTopUsers: (state, action) => {
    //   state.topUsers = action.payload;
    // },
  },
});

export const { setPopularDishes, setNewDishes /**setTopUsers */ } =
  homePageSlice.actions;

const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
