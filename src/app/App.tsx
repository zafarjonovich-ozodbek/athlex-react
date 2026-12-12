import { Box, Button, Container, Stack, Typography } from "@mui/material";
import { Link, Route, Switch, useLocation } from "react-router-dom";
import HomePage from "./screens/homePage";
import ProductsPage from "./screens/productsPage";
import OrdersPage from "./screens/ordersPage";
import UserPage from "./screens/userPage";
import OtherNavbar from "./components/headers/OtherNavbar";
import HomeNavbar from "./components/headers/HomeNavbar";
import Footer from "./components/footer"; //@ts-ignore
import HelpPage from "./screens/helpPage";
import AuthenticationModal from "./components/auth"; //@ts-ignore
import "../css/app.css"; //@ts-ignore
import "../css/navbar.css"; //@ts-ignore
import "../css/footer.css";
import { useState } from "react";
import { Member } from "./lib/types/member";

function App() {
  const location = useLocation();
  console.log("Locaiton:", location);
  const [signupOpen, setSignupOpen] = useState<boolean>(false);
  const [loginOpen, setLoginOpen] = useState<boolean>(false);
  const [authMember, setAuthMember] = useState<Member | null>(() => {
    try {
      const savedMember = localStorage.getItem("memberData");
      return savedMember ? (JSON.parse(savedMember) as Member) : null;
    } catch {
      return null;
    }
  });

  /** HANDLERS */

  const handleSignupClose = () => setSignupOpen(false);
  const handleLoginClose = () => setLoginOpen(false);

  return (
    <>
      {location.pathname === "/" ? (
        <HomeNavbar
          authMember={authMember}
          onSignupOpen={() => setSignupOpen(true)}
          setLoginOpen={setLoginOpen}
        />
      ) : location.pathname.startsWith("/products") ? null : (
        <OtherNavbar
          authMember={authMember}
          onSignupOpen={() => setSignupOpen(true)}
          setLoginOpen={setLoginOpen}
        />
      )}
      <Switch>
        {" "}
        {/* SWITCH - page'lar orasida otish imkonini beradi*/}
        <Route path="/products">
          {/* ROUTE - ozini ichidagi component'ga jonatib beradi */}
          <ProductsPage
            authMember={authMember}
            onSignupOpen={() => setSignupOpen(true)}
            setLoginOpen={setLoginOpen}
          />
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

      <AuthenticationModal
        signupOpen={signupOpen}
        loginOpen={loginOpen}
        handleLoginClose={handleLoginClose}
        handleSignupClose={handleSignupClose}
        setAuthMember={setAuthMember}
        setLoginOpen={setLoginOpen}
      />
    </>
  );
}

export default App;
