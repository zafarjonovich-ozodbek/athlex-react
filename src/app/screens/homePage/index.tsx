import React from "react";
import Statistics from "./Statistics";
import NewProducts from "./NewProducts";
import BestSellers from "./BestSellers";
import Advertisement from "./Advertisement";
import Events from "./Events"; //@ts-ignore
import "../../../css/home.css";

export default function HomePage() {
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
