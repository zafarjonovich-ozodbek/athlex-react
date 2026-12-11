import React, { useEffect } from "react";
import ProductCategories from "./ProductCategories";
import Statistics from "./Statistics";
import BestSellers from "./BestSellers";
import NewProducts from "./NewProducts";
import Advertisement from "./Advertisement";
import Events from "./Events"; //@ts-ignore
import "../../../css/home.css";

import { Dispatch } from "@reduxjs/toolkit";
import { useDispatch } from "react-redux";
import { setBestSellers } from "./slice";
import { Product } from "../../lib/types/product";
import ProductService from "../../services/ProductService";
import { ProductCollection } from "../../lib/enums/product.enum";

const actionDispatch = (dispatch: Dispatch) => ({
  setPopularDishes: (data: Product[]) => dispatch(setBestSellers(data)),
});

export default function HomePage() {
  const dispatch = useDispatch();

  useEffect(() => {
    //@ts-ignore
    const { setPopularDishes } = actionDispatch(useDispatch);
    // Backend'dan => Data
    const product = new ProductService();
    product
      .getProducts({
        page: 1,
        limit: 4,
        order: "productViews",
        // productCollection: ProductCollection.CLOTHES,
      })
      .then((data) => {
        setPopularDishes(data);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <main className="homepage">
      <ProductCategories />
      <NewProducts />
      <Statistics />
      <BestSellers />
      <Advertisement />
      <Events />
    </main>
  );
}
