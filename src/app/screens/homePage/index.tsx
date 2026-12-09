import React, { useEffect } from "react";
import Statistics from "./Statistics";
import NewProducts from "./NewProducts";
import BestSellers from "./BestSellers";
import Advertisement from "./Advertisement";
import Events from "./Events"; //@ts-ignore
import "../../../css/home.css";

import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { setBestSellers } from "./slice";
import { retrieveBestSellers } from "./selector";
import { Product } from "../../lib/types/product";

/** REDUX SLICE & SELECTOR*/
const actionDispatch = (dispatch: Dispatch) => ({
  setBestSellers: (data: Product[]) => dispatch(setBestSellers(data)),
});

export default function HomePage() {
  // Selector: Store => Data to View

  useEffect(() => {
    // Backend'dan => Data
    // slice: Data => Store;
  }, []);

  return (
    <div className={"homepage"}>
      <Statistics />
      <BestSellers />
      <NewProducts />
      <Advertisement />
      <Events />
    </div>
  );
}
