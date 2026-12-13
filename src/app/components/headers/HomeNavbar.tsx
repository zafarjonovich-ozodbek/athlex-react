import { Avatar, Button, Menu, MenuItem } from "@mui/material";
import { NavLink } from "react-router-dom";
import { MouseEvent, useState } from "react";
import Basket from "./Basket";
import { Member } from "../../lib/types/member";
import useBasket from "../../hooks/useBasket";

interface HomeNavbarProps {
  authMember?: Member | null;
  onSignupOpen?: () => void;
  setLoginOpen: (open: boolean) => void;
  handleLogoutRequest: () => Promise<void>;
}

export default function HomeNavbar({
  authMember = null,
  onSignupOpen,
  setLoginOpen,
  handleLogoutRequest,
}: HomeNavbarProps) {
  const basket = useBasket();
  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);
  const profileMenuOpen = Boolean(profileAnchor);

  const handleProfileOpen = (event: MouseEvent<HTMLElement>) => {
    setProfileAnchor(event.currentTarget);
  };

  const handleProfileClose = () => setProfileAnchor(null);

  const handleLogoutClick = () => {
    handleProfileClose();
    void handleLogoutRequest();
  };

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
          <Basket
            cartItems={basket.cartItems} //@ts-ignore
            onAdd={(item) => basket.increaseQuantity(item._id, item.variant)} //@ts-ignore
            onDelete={(item) => basket.decreaseQuantity(item._id, item.variant)}
            onDeleteAll={basket.clearBasket} //@ts-ignore
            onRemove={(item) => basket.removeFromBasket(item._id, item.variant)}
            totalQuantity={basket.totalQuantity}
            subtotal={basket.calculateSubtotal()}
            shippingCost={basket.calculateShipping()}
            total={basket.calculateTotal()}
            freeShippingUnlocked={basket.freeShippingUnlocked}
            amountToFreeShipping={basket.amountToFreeShipping}
          />
          {!authMember ? (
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
          ) : (
            <>
              <Button
                className="home-profile-button"
                onClick={handleProfileOpen}
                aria-label="Open profile menu"
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen ? "true" : undefined}
              >
                <Avatar
                  src={authMember.memberImage}
                  alt={authMember.memberNick}
                  sx={{ width: 32, height: 32 }}
                >
                  {authMember.memberNick.slice(0, 1).toUpperCase()}
                </Avatar>
              </Button>
              <Menu
                anchorEl={profileAnchor}
                open={profileMenuOpen}
                onClose={handleProfileClose}
                MenuListProps={{ "aria-label": "Profile menu" }}
              >
                <MenuItem onClick={handleLogoutClick}>Logout</MenuItem>
              </Menu>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
