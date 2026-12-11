import { Box, Button, Container, Stack, Typography } from "@mui/material";
import { Link, Route, Switch, useLocation } from "react-router-dom";
import HomePage from "./screens/homePage";
import ProductsPage from "./screens/productsPage";
import OrdersPage from "./screens/ordersPage";
import UserPage from "./screens/userPage";
import OtherNavbar from "./components/headers/OtherNavbar";
import HomeNavbar from "./components/headers/HomeNavbar";
import Footer from "./components/footer"; //@ts-ignore
import "../css/app.css"; //@ts-ignore
import "../css/navbar.css";
import HelpPage from "./screens/helpPage";

function App() {
  const location = useLocation();
  console.log("Locaiton:", location);
  return (
    <>
      {location.pathname === "/" ? (
        <HomeNavbar />
      ) : location.pathname.startsWith("/products") ? null : (
        <OtherNavbar />
      )}
      <Switch>
        {" "}
        {/* SWITCH - page'lar orasida otish imkonini beradi*/}
        <Route path="/products">
          {/* ROUTE - ozini ichidagi component'ga jonatib beradi */}
          <ProductsPage />
        </Route>
        <Route path="/orders">
          <OrdersPage />
        </Route>
        <Route path="/member-page">
          <UserPage />
        </Route>
        <Route path="/help">
          <HelpPage />
        </Route>
        <Route path="/" exact>
          {/* exact - bu  routerni oxirigacha oqish mantigi */}
          <HomePage />
        </Route>
      </Switch>
      <Footer />
    </>
  );
}

export default App;
