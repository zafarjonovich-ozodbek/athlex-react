import React from "react";
import ProductCategories from "./ProductCategories";
import NewProducts from "./NewProducts";
import Statistics from "./Statistics";
import BestSellers from "./BestSellers";
import Advertisement from "./Advertisement";
import Events from "./Events"; //@ts-ignore
import "../../../css/home.css";

export default function HomePage() {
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
