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
    setBestSellers: (state, action) => {
      state.bestSellers = action.payload;
    },
    setNewProducts: (state, action) => {
      state.newProducts = action.payload;
    },
    // setTopUsers: (state, action) => {
    //   state.topUsers = action.payload;
    // },
  },
});

export const { setBestSellers, setNewProducts /**setTopUsers */ } =
  homePageSlice.actions;

const HomePageReducer = homePageSlice.reducer;
export default HomePageReducer;
