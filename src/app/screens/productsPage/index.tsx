import { Route, Switch, useRouteMatch } from "react-router-dom"; //@ts-ignore
import ChosenProduct from "./ChosenProduct";
import Products from "./Products"; //@ts-ignore
import HeroBanner from "../../components/headers/HeroBanner";
import "../../../css/products.css";

export default function ProductsPage() {
  const products = useRouteMatch();
  console.log("products:", products);

  return (
    <>
      <HeroBanner className="athlex-page-hero-products" />
      <div className={"products-page"}>
        <Switch>
          <Route path={`${products.path}/:productId`}>
            <ChosenProduct />
          </Route>
          <Route path={`${products.path}`}>
            <Products />
          </Route>
        </Switch>
      </div>
    </>
  );
}
