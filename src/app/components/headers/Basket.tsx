import React from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Menu,
  Stack,
} from "@mui/material";
import Badge from "@mui/material/Badge";
import CancelIcon from "@mui/icons-material/Cancel";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { Link, useHistory } from "react-router-dom";
import useBasket from "../../hooks/useBasket";
import { Messages, serverApi } from "../../lib/config";
import { useGlobals } from "../../hooks/useGlobals";
import { sweetErrorHandling } from "../../lib/sweetAlert";
import OrderService from "../../services/OrderService";
import { CartItem } from "../../lib/types/search";

interface BasketProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  onRemove: (item: CartItem) => void;
  totalQuantity: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  freeShippingUnlocked: boolean;
  amountToFreeShipping: number;
}

function getImageUrl(path: string): string {
  return `${serverApi.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

export default function Basket(props: BasketProps) {
  const { cartItems, onDeleteAll } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const history = useHistory();
  const {
    cartItems: items,
    totalQuantity: itemCount,
    calculateSubtotal,
    calculateShipping,
    calculateTotal,
    freeShippingUnlocked,
    amountToFreeShipping,
    clearBasket,
    removeFromBasket,
    increaseQuantity,
    decreaseQuantity,
  } = useBasket();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = React.useState(false);
  const orderSubmissionInFlight = React.useRef(false);
  const open = Boolean(anchorEl);
  const subtotal = calculateSubtotal();
  const shippingCost = calculateShipping();
  const finalTotal = calculateTotal();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  const proceedOrderHandler = async () => {
    if (orderSubmissionInFlight.current) return;
    orderSubmissionInFlight.current = true;
    setIsSubmittingOrder(true);

    try {
      if (!authMember) {
        await sweetErrorHandling(new Error(Messages.error2), Messages.error2);
        return;
      }
      if (cartItems.length === 0) {
        await sweetErrorHandling(
          new Error("Basket is empty"),
          "Your basket is empty. Add products before placing an order.",
        );
        return;
      }

      const order = new OrderService();
      await order.createOrder(cartItems);

      onDeleteAll();
      setOrderBuilder(new Date());
      handleClose();
      history.push("/orders");
    } catch (error: unknown) {
      await sweetErrorHandling(
        error,
        "Unable to place your order right now. Your basket has been kept.",
      );
    } finally {
      orderSubmissionInFlight.current = false;
      setIsSubmittingOrder(false);
    }
  };

  return (
    <Box className="hover-line">
      <IconButton
        aria-label={`Basket, ${itemCount} items`}
        id="basket-button"
        aria-controls={open ? "basket-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
        className="basket-trigger basket-button"
      >
        <Badge badgeContent={itemCount} color="secondary">
          <ShoppingCartIcon />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        id="basket-menu"
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              width: "min(980px, calc(100vw - 24px))",
              maxWidth: "calc(100vw - 24px)",
              maxHeight: "calc(100vh - 32px)",
              overflow: "auto",
              borderRadius: "18px",
              backgroundColor: "var(--athlex-background)",
              boxShadow: "var(--athlex-shadow)",
              mt: 1.5,
            },
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <Stack className="basket-frame">
          <Box className="basket-heading">
            <div>
              <span className="basket-eyebrow">ATHLEX</span>
              <strong>Your basket</strong>
              {items.length > 0 && (
                <span className="basket-heading-count">{itemCount} items</span>
              )}
            </div>
            {items.length > 0 && (
              <Button
                className="basket-clear-button"
                size="small"
                onClick={clearBasket}
              >
                Clear all
              </Button>
            )}
          </Box>

          <Box
            className={`basket-content-grid${items.length === 0 ? " is-empty" : ""}`}
          >
            <section
              className="basket-products-column"
              aria-label="Basket products"
            >
              {items.length === 0 ? (
                <Box className="basket-empty-state">
                  <ShoppingBagOutlinedIcon className="basket-empty-icon" />
                  <h2>Your basket is empty</h2>
                  <p>
                    Explore the collection and find your next training
                    essential.
                  </p>
                  <Button
                    component={Link}
                    to="/products"
                    variant="contained"
                    onClick={handleClose}
                  >
                    Continue shopping
                  </Button>
                </Box>
              ) : (
                <>
                  <h2 className="basket-section-title">
                    Products <span>({items.length})</span>
                  </h2>
                  <Box className="orders-main-wrapper">
                    <Box className="orders-wrapper">
                      {items.map((item) => (
                        <Box
                          className="basket-info-box"
                          key={`${item._id}-${item.variant}`}
                        >
                          {item.image ? (
                            <img
                              src={getImageUrl(item.image)}
                              className="product-img"
                              alt={item.name}
                            />
                          ) : (
                            <div className="product-img basket-image-placeholder">
                              A
                            </div>
                          )}
                          <div className="basket-item-copy">
                            <span className="product-name">{item.name}</span>
                            <span className="basket-item-variant">
                              {item.variant}
                            </span>
                            <span className="basket-unit-price">
                              ${item.price.toFixed(2)} each
                            </span>
                            <div className="basket-quantity-controls">
                              <IconButton
                                size="small"
                                aria-label={`Decrease ${item.name} quantity`}
                                disabled={item.quantity <= 1}
                                onClick={() =>
                                  decreaseQuantity(item._id, item.variant)
                                }
                              >
                                <RemoveIcon fontSize="small" />
                              </IconButton>
                              <span>{item.quantity}</span>
                              <IconButton
                                size="small"
                                aria-label={`Increase ${item.name} quantity`}
                                disabled={item.quantity >= item.stock}
                                onClick={() =>
                                  increaseQuantity(item._id, item.variant)
                                }
                              >
                                <AddIcon fontSize="small" />
                              </IconButton>
                            </div>
                          </div>
                          <div className="basket-item-trailing">
                            <IconButton
                              className="cancel-btn"
                              aria-label={`Remove ${item.name} from basket`}
                              size="small"
                              onClick={() =>
                                removeFromBasket(item._id, item.variant)
                              }
                            >
                              <CancelIcon fontSize="small" />
                            </IconButton>
                            <strong className="basket-item-subtotal">
                              ${(item.price * item.quantity).toFixed(2)}
                            </strong>
                          </div>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                  <Button
                    component={Link}
                    to="/products"
                    className="basket-continue-link"
                    onClick={handleClose}
                  >
                    Continue shopping
                  </Button>
                </>
              )}
            </section>

            <aside className="basket-summary">
              <h2>Order Summary</h2>
              <div className="basket-summary-row">
                <span>Items</span>
                <span>{itemCount}</span>
              </div>
              <div className="basket-summary-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="basket-summary-row basket-shipping-row">
                <span>Shipping</span>
                <strong
                  className={freeShippingUnlocked ? "is-free" : undefined}
                >
                  {freeShippingUnlocked
                    ? "FREE"
                    : `$${shippingCost.toFixed(2)}`}
                </strong>
              </div>
              {!freeShippingUnlocked && (
                <p className="basket-free-shipping-hint">
                  Add more than{" "}
                  <strong>${amountToFreeShipping.toFixed(2)}</strong> to unlock
                  free shipping.
                </p>
              )}
              <div className="basket-summary-total">
                <span>Total</span>
                <strong>${finalTotal.toFixed(2)}</strong>
              </div>
              {items.length > 0 && (
                <Button
                  className="basket-checkout-button"
                  startIcon={<ShoppingCartIcon />}
                  variant="contained"
                  disabled={isSubmittingOrder}
                  onClick={() => void proceedOrderHandler()}
                >
                  {isSubmittingOrder ? (
                    <CircularProgress size={18} />
                  ) : (
                    "Place Order"
                  )}
                </Button>
              )}
            </aside>
          </Box>
        </Stack>
      </Menu>
    </Box>
  );
}
