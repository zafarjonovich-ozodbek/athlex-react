import { Button } from "@mui/material";
import { NavLink } from "react-router-dom";
import Basket from "./Basket";
import { Member } from "../../lib/types/member";

interface HomeNavbarProps {
  authMember?: Member | null;
  onSignupOpen?: () => void;
  setLoginOpen: (open: boolean) => void;
}

export default function HomeNavbar({
  authMember = null,
  onSignupOpen,
  setLoginOpen,
}: HomeNavbarProps) {

  return (
    <header
      className="home-navbar"
      style={{
        //@ts-ignore
        backgroundImage: `url(${process.env.PUBLIC_URL}/img/home-navbar-img.jpeg)`,
        backgroundPosition: "center",
        backgroundSize: "100% 100%",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="home-navbar-inner">
        <NavLink to="/" className="athlex-wordmark" aria-label="Athlex home">
          <img
            src="/icons/athlex-logo.svg"
            width="123"
            height="32"
            alt="Athlex"
          />
        </NavLink>
        <nav className="home-nav-links" aria-label="Main navigation">
          <NavLink exact to="/" activeClassName="active">
            Home
          </NavLink>
          <NavLink to="/products" activeClassName="active">
            Shop
          </NavLink>
          {authMember && (
            <NavLink to="/orders" activeClassName="active">
              Orders
            </NavLink>
          )}
          {authMember && (
            <NavLink to="/member-page" activeClassName="active">
              My account
            </NavLink>
          )}
          <NavLink to="/help" activeClassName="active">
            Help
          </NavLink>
        </nav>
        <div className="home-nav-actions">
          <Basket />
          {!authMember && (
            <>
              <Button
                onClick={() => setLoginOpen(true)}
                className="home-login-button"
                variant="contained"
              >
                Login
              </Button>
              <Button
                onClick={onSignupOpen}
                className="home-signup-button"
                variant="contained"
              >
                Sign Up
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
