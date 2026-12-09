import React, { useEffect } from "react";
import Statistics from "./Statistics";
import NewProducts from "./NewProducts";
import BestSellers from "./BestSellers";
import Advertisement from "./Advertisement";
import Events from "./Events"; //@ts-ignore
import "../../../css/home.css";

export default function HomePage() {
  // Selector: Store => Data to View

  useEffect(() => {
    // Backend => Data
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
