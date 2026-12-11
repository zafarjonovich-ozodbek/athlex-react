import { Route, Switch, useRouteMatch } from "react-router-dom"; //@ts-ignore
import ChosenProduct from "./ChosenProduct";
import { Container } from "@mui/material"; //@ts-ignore
import Products from "./Products"; //@ts-ignore
import HomeNavbar from "../../components/headers/HomeNavbar"; //@ts-ignore
import "../../../css/products.css";

export default function ProductsPage() {
  const products = useRouteMatch();
  console.log("products:", products);

  return (
    <>
      <HomeNavbar />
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
