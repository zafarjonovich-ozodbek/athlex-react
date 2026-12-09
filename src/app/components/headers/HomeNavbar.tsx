import { Button } from "@mui/material";
import { NavLink } from "react-router-dom";
import Basket from "./Basket";

export default function HomeNavbar() {
  const authMember = null;

  return (
    <header className="home-navbar">
      <div className="home-navbar-inner">
        <NavLink to="/" className="athlex-wordmark" aria-label="Athlex home">
          <span className="athlex-mark" aria-hidden="true">A</span>
          <span>ATHLEX</span>
        </NavLink>
        <nav className="home-nav-links" aria-label="Main navigation">
          <NavLink exact to="/" activeClassName="active">Home</NavLink>
          <NavLink to="/products" activeClassName="active">Shop</NavLink>
          {authMember && <NavLink to="/orders" activeClassName="active">Orders</NavLink>}
          {authMember && <NavLink to="/member-page" activeClassName="active">My account</NavLink>}
          <NavLink to="/help" activeClassName="active">Help</NavLink>
        </nav>
        <div className="home-nav-actions">
          <Basket />
          {!authMember && <Button className="home-login-button" variant="contained">Log in</Button>}
        </div>
      </div>
    </header>
  );
}
