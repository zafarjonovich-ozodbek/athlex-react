// COOMMON component = usebl component
import {
  Avatar,
  Box,
  Button,
  Container,
  IconButton,
  Menu,
  MenuItem,
  Stack,
} from "@mui/material";
import { NavLink, useLocation } from "react-router-dom"; //@ts-ignore
import Basket from "./Basket";
import { Member } from "../../lib/types/member";
import { MouseEvent, useState } from "react";
import useBasket from "../../hooks/useBasket";

interface OtherNavbarProps {
  authMember?: Member | null;
  onSignupOpen?: () => void;
  setLoginOpen: (open: boolean) => void;
  handleLogoutRequest: () => Promise<void>;
}

export default function OtherNavbar({
  authMember = null,
  onSignupOpen,
  setLoginOpen,
  handleLogoutRequest,
}: OtherNavbarProps) {
  const basket = useBasket();
  const pathname = useLocation().pathname;
  const isShopPage = pathname.startsWith("/products");
  const isHelpPage = pathname === "/help";
  const isMemberPage = pathname === "/member-page";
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
    <div
      className={`other-navbar${isShopPage ? " other-navbar-shop" : ""}${isHelpPage ? " other-navbar-help" : ""}${isMemberPage ? " other-navbar-member-page" : ""}`}
      style={
        isHelpPage
          ? {
              //@ts-ignore
              backgroundImage: `url(${process.env.PUBLIC_URL}/img/home-navbar-img.jpeg)`,
            }
          : undefined
      }
    >
      <Container className="navbar-container">
        <Stack className="menu">
          <Box>
            <NavLink to="/">
              {isShopPage && (
                <img
                  className="brand-logo"
                  src="/icons/athlex-logo.svg"
                  alt="Athlex home"
                />
              )}
            </NavLink>
          </Box>
          <Stack className="links">
            <Box className={"hover-line"}>
              <NavLink to="/">Home</NavLink>
            </Box>
            <Box className={"hover-line"}>
              <NavLink to="/products" activeClassName={"underline"}>
                Products
              </NavLink>
            </Box>
            {authMember ? (
              <Box className={"hover-line"}>
                <NavLink to="/orders" activeClassName={"underline"}>
                  Orders
                </NavLink>
              </Box>
            ) : null}
            {authMember ? (
              <Box className={"hover-line"}>
                <NavLink to="/member-page" activeClassName={"underline"}>
                  MyPage
                </NavLink>
              </Box>
            ) : null}
            <Box className={"hover-line"}>
              <NavLink to="/help" activeClassName={"underline"}>
                Help
              </NavLink>
            </Box>

            {/* BUSKET */}
            <Basket
              cartItems={basket.cartItems} //@ts-ignore
              onAdd={(item) => basket.increaseQuantity(item._id, item.variant)} //@ts-ignore
              onDelete={(item) =>
                basket.decreaseQuantity(item._id, item.variant)
              }
              onDeleteAll={basket.clearBasket} //@ts-ignore
              onRemove={(item) =>
                basket.removeFromBasket(item._id, item.variant)
              }
              totalQuantity={basket.totalQuantity}
              subtotal={basket.calculateSubtotal()}
              shippingCost={basket.calculateShipping()}
              total={basket.calculateTotal()}
              freeShippingUnlocked={basket.freeShippingUnlocked}
              amountToFreeShipping={basket.amountToFreeShipping}
            />

            {!authMember ? (
              <Box>
                <Button
                  variant="contained"
                  className="login-button"
                  onClick={() => setLoginOpen(true)}
                >
                  Login
                </Button>
                <Button
                  variant="contained"
                  className="signup-button"
                  onClick={onSignupOpen}
                >
                  Sign Up
                </Button>
              </Box>
            ) : (
              <>
                <IconButton
                  className="user-avatar"
                  onClick={handleProfileOpen}
                  aria-label="Open profile menu"
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen ? "true" : undefined}
                >
                  <Avatar
                    src={authMember.memberImage}
                    alt={authMember.memberNick}
                    sx={{ width: 42, height: 42 }}
                  >
                    {authMember.memberNick.slice(0, 1).toUpperCase()}
                  </Avatar>
                </IconButton>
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
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
