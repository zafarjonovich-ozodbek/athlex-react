import { Button } from "@mui/material";
import { Link } from "react-router-dom";

export default function Basket() {
  return (
    <Button
      component={Link}
      to="/products"
      className="basket-button"
      color="inherit"
      aria-label="Cart — open shop"
    >
      Cart <span aria-hidden="true">🛒</span>
    </Button>
  );
}
