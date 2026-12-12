// COOMMON component = usebl component
import { Box, Button, Container, Stack } from "@mui/material";
import { NavLink, useLocation } from "react-router-dom"; //@ts-ignore
import Basket from "./Basket";
import { Member } from "../../lib/types/member";

interface OtherNavbarProps {
  authMember?: Member | null;
  onSignupOpen?: () => void;
  setLoginOpen: (open: boolean) => void;
}

export default function OtherNavbar({
  authMember = null,
  onSignupOpen,
  setLoginOpen,
}: OtherNavbarProps) {
  const pathname = useLocation().pathname;
  const isShopPage = pathname.startsWith("/products");
  const isHelpPage = pathname === "/help";

  return (
    <div
      className={`other-navbar${isShopPage ? " other-navbar-shop" : ""}${isHelpPage ? " other-navbar-help" : ""}`}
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
            <Basket />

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
              <img
                className="user-avatar"
                // src={"/icons/default-user.svg"}
                aria-haspopup={"true"}
              />
            )}
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
