import React from "react";
import { Box, Button, IconButton, Menu, Stack } from "@mui/material";
import Badge from "@mui/material/Badge";
import CancelIcon from "@mui/icons-material/Cancel";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { Link, useHistory } from "react-router-dom";
import { CartItem } from "../../lib/types/search";
import { Messages, serverApi } from "../../lib/config";
import { useGlobals } from "../../hooks/useGlobals";
import {
  sweetAuthError,
  sweetErrorHandling,
  sweetSuccessAlert,
  sweetWarningAlert,
} from "../../lib/sweetAlert";
import OrderService from "../../services/OrderService";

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
  const {
    cartItems,
    onAdd,
    onDelete,
    onDeleteAll,
    onRemove,
    totalQuantity: itemCount,
    subtotal,
    shippingCost,
    total: finalTotal,
    freeShippingUnlocked,
    amountToFreeShipping,
  } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const history = useHistory();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = React.useState(false);
  const orderSubmissionInFlight = React.useRef(false);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);

  const proceedOrderHandler = async () => {
    if (orderSubmissionInFlight.current) return;
    if (!authMember) {
      handleClose();
      await sweetAuthError(Messages.error2);
      return;
    }
    if (cartItems.length === 0) {
      await sweetWarningAlert("Your basket is empty. Add products before checkout.");
      return;
    }

    orderSubmissionInFlight.current = true;
    setIsSubmittingOrder(true);
    try {
      const createdOrder = await new OrderService().createOrder(cartItems);
      onDeleteAll();
      setOrderBuilder(new Date());
      handleClose();

      const backendTotal = Number(createdOrder.orderTotal);
      const backendShipping = Number(createdOrder.orderDelivery);
      const totalMismatch =
        Number.isFinite(backendTotal) &&
        Math.round(backendTotal * 100) !== Math.round(finalTotal * 100);
      const shippingMismatch =
        Number.isFinite(backendShipping) &&
        Math.round(backendShipping * 100) !== Math.round(shippingCost * 100);
      if (totalMismatch || shippingMismatch) {
        await sweetWarningAlert(
          "Your order was placed, but its total differs from the basket total. Please review the order details.",
          "Order total updated",
        );
      } else {
        await sweetSuccessAlert("Your order has been placed.");
      }
      history.push("/orders");
    } catch (error: unknown) {
      await sweetErrorHandling(error, Messages.error1);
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
              backgroundColor: "#F4F6F7",
              boxShadow: "0 14px 42px rgba(37, 43, 48, 0.14)",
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
              {cartItems.length > 0 && (
                <span className="basket-heading-count">{itemCount} items</span>
              )}
            </div>
            {cartItems.length > 0 && (
              <Button
                className="basket-clear-button"
                size="small"
                onClick={onDeleteAll}
              >
                Clear all
              </Button>
            )}
          </Box>

          <Box
            className={`basket-content-grid${cartItems.length === 0 ? " is-empty" : ""}`}
          >
            <section
              className="basket-products-column"
              aria-label="Basket products"
            >
              {cartItems.length === 0 ? (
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
                    Products <span>({cartItems.length})</span>
                  </h2>
                  <Box className="orders-main-wrapper">
                    <Box className="orders-wrapper">
                      {cartItems.map((item) => (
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
                                  onClick={() => onDelete(item)}
                              >
                                <RemoveIcon fontSize="small" />
                              </IconButton>
                              <span>{item.quantity}</span>
                              <IconButton
                                size="small"
                                aria-label={`Increase ${item.name} quantity`}
                                disabled={item.quantity >= item.stock}
                                  onClick={() => onAdd(item)}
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
                              onClick={() => onRemove(item)}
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
              {cartItems.length > 0 && (
                <Button
                  className="basket-checkout-button"
                  startIcon={<ShoppingCartIcon />}
                  variant="contained"
                  disabled={isSubmittingOrder}
                  onClick={() => void proceedOrderHandler()}
                >
                  {isSubmittingOrder ? "Placing order..." : "Checkout"}
                </Button>
              )}
            </aside>
          </Box>
        </Stack>
      </Menu>
    </Box>
  );
}
