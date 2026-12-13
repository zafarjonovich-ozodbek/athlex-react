import React, { useEffect } from "react";
import ProductCategories from "./ProductCategories";
import Statistics from "./Statistics";
import BestSellers from "./BestSellers";
import NewProducts from "./NewProducts";
import Advertisement from "./Advertisement";
import Events from "./Events"; //@ts-ignore
import HeroBanner from "../../components/headers/HeroBanner"; //@ts-ignore
import "../../../css/home.css";

import { Dispatch } from "@reduxjs/toolkit";
import { useDispatch } from "react-redux";
import { setBestSellers, setNewProducts } from "./slice";
import { Product } from "../../lib/types/product";
import ProductService from "../../services/ProductService";
import { sweetErrorHandling } from "../../lib/sweetAlert";

const actionDispatch = (dispatch: Dispatch) => ({
  setBestSellers: (data: Product[]) => dispatch(setBestSellers(data)),
  setNewProducts: (data: Product[]) => dispatch(setNewProducts(data)),
});

export default function HomePage() {
  const dispatch = useDispatch();

  useEffect(() => {
    const { setBestSellers, setNewProducts } = actionDispatch(dispatch);
    // Backend'dan => Data
    const product = new ProductService();
    product
      .getProducts({
        page: 1,
        limit: 4,
        order: "productViews",
      })
      .then((data) => {
        setBestSellers(data);
      })
      .catch((err) => {
        console.error(err);
        void sweetErrorHandling(
          err,
          "Unable to load popular products right now.",
        );
      });

    product
      .getProducts({
        // input'dagi "data"lar
        page: 1,
        limit: 4,
        order: "createdAt",
      })
      .then((data) => {
        setNewProducts(data); // Slice: Store'ga yuklandi
      })
      .catch((err) => {
        console.error(err);
        void sweetErrorHandling(err, "Unable to load new products right now.");
      });
  }, [dispatch]);

  return (
    <>
      <HeroBanner />
      <main className="homepage">
        <ProductCategories />
        <NewProducts />
        <Statistics />
        <BestSellers />
        <Advertisement />
        <Events />
      </main>
    </>
  );
}
