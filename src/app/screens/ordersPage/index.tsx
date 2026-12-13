import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Container,
  Tab,
  Tabs,
} from "@mui/material";
import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { useGlobals } from "../../hooks/useGlobals";
import { Member } from "../../lib/types/member";
import { Order, OrderInquiry } from "../../lib/types/order";
import { OrderStatus } from "../../lib/enums/order.enum";
import { Product } from "../../lib/types/product";
import { serverApi } from "../../lib/config";
import {
  sweetConfirmAlert,
  sweetErrorHandling,
  sweetSuccessAlert,
} from "../../lib/sweetAlert";
import OrderService from "../../services/OrderService";
import { setFinishedOrders, setPausedOrders, setProcessOrders } from "./slice";
import {
  retrieveFinishedOrders,
  retrievePausedOrders,
  retrieveProcessOrders,
} from "./selector";
//ts-ignore
import "../../../css/order.css";

const orderStatuses = [
  OrderStatus.PAUSE,
  OrderStatus.PROCESS,
  OrderStatus.FINISH,
] as const;
const statusByTabValue: Record<string, VisibleOrderStatus> = {
  "1": OrderStatus.PAUSE,
  "2": OrderStatus.PROCESS,
  "3": OrderStatus.FINISH,
};
const ORDERS_PAGE_SIZE = 20;
type VisibleOrderStatus = (typeof orderStatuses)[number];
type StatusPages = Record<VisibleOrderStatus, number>;
type StatusHasMore = Record<VisibleOrderStatus, boolean>;

const statusLabels: Record<(typeof orderStatuses)[number], string> = {
  [OrderStatus.PAUSE]: "Paused",
  [OrderStatus.PROCESS]: "In progress",
  [OrderStatus.FINISH]: "Completed",
};

interface OrdersPageProps {
  authMember: Member | null;
}

function getProductForItem(
  order: Order,
  productId: string,
  index: number,
): Product | undefined {
  const products = order.productData || [];
  return (
    products.find((product) => product._id === productId) || products[index]
  );
}

function getProductImage(product?: Product): string | undefined {
  const image = product?.productImages?.[0];
  if (!image) return undefined;
  if (/^(https?:)?\/\//i.test(image) || image.startsWith("data:")) return image;
  return `${serverApi.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
}

function formatDate(value: Date | string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function toDateTime(value: Date | string): string | undefined {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function OrderCard({
  order,
  busy,
  onUpdate,
}: {
  order: Order;
  busy: boolean;
  onUpdate: (order: Order, nextStatus: OrderStatus) => void;
}) {
  const orderItems = order.orderItems || [];
  const lineSubtotal = orderItems.reduce(
    (sum, item) => sum + item.itemPrice * item.itemQuantity,
    0,
  );

  return (
    <article className="orders-card">
      <header className="orders-card-header">
        <div>
          <span className="orders-card-kicker">Order</span>
          <h2>#{order._id.slice(-8).toUpperCase()}</h2>
          <time dateTime={toDateTime(order.createdAt)}>
            Placed {formatDate(order.createdAt)}
          </time>
        </div>
        <span
          className={`orders-status orders-status-${order.orderStatus.toLowerCase()}`}
        >
          {statusLabels[order.orderStatus as (typeof orderStatuses)[number]] ||
            order.orderStatus}
        </span>
      </header>

      <div className="orders-items">
        {orderItems.length ? (
          orderItems.map((item, index) => {
            const product = getProductForItem(order, item.productId, index);
            const image = getProductImage(product);
            return (
              <div
                className="orders-item"
                key={item._id || `${item.productId}-${index}`}
              >
                {image ? (
                  <img
                    className="orders-item-image"
                    src={image}
                    alt={product?.productName || ""}
                  />
                ) : (
                  <div className="orders-item-placeholder" aria-hidden="true">
                    ATHLEX
                  </div>
                )}
                <div className="orders-item-copy">
                  {product?._id ? (
                    <Link to={`/products/${product._id}`}>
                      {product.productName}
                    </Link>
                  ) : (
                    <span>{product?.productName || "Product"}</span>
                  )}
                  <small>Qty {item.itemQuantity}</small>
                </div>
                <span className="orders-item-price">
                  ${(item.itemPrice * item.itemQuantity).toFixed(2)}
                </span>
              </div>
            );
          })
        ) : (
          <p className="orders-item-missing">
            Order item details are unavailable.
          </p>
        )}
      </div>

      <footer className="orders-card-footer">
        <div className="orders-totals">
          <span>
            Items <strong>${lineSubtotal.toFixed(2)}</strong>
          </span>
          <span>
            Shipping <strong>${order.orderDelivery.toFixed(2)}</strong>
          </span>
          <span className="orders-total">
            Total <strong>${order.orderTotal.toFixed(2)}</strong>
          </span>
        </div>
        {order.orderStatus === OrderStatus.PAUSE && (
          <div className="orders-actions">
            <Button
              className="orders-button orders-button-secondary"
              disabled={busy}
              onClick={() => onUpdate(order, OrderStatus.DELETE)}
            >
              Cancel order
            </Button>
            <Button
              className="orders-button orders-button-primary"
              disabled={busy}
              onClick={() => onUpdate(order, OrderStatus.PROCESS)}
            >
              {busy ? <CircularProgress size={18} /> : "Payment"}
            </Button>
          </div>
        )}
        {order.orderStatus === OrderStatus.PROCESS && (
          <div className="orders-actions">
            <Button
              className="orders-button orders-button-primary"
              disabled={busy}
              onClick={() => onUpdate(order, OrderStatus.FINISH)}
            >
              {busy ? <CircularProgress size={18} /> : "Verify to fulfil"}
            </Button>
          </div>
        )}
      </footer>
    </article>
  );
}

export default function OrdersPage({ authMember }: OrdersPageProps) {
  const dispatch = useAppDispatch();
  const { orderBuilder, setOrderBuilder } = useGlobals();
  const pausedOrders = useAppSelector(retrievePausedOrders);
  const processOrders = useAppSelector(retrieveProcessOrders);
  const finishedOrders = useAppSelector(retrieveFinishedOrders);
  const [value, setValue] = useState("1");
  const activeStatus = statusByTabValue[value];
  const [isLoading, setIsLoading] = useState(Boolean(authMember));
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadingMoreStatus, setLoadingMoreStatus] =
    useState<VisibleOrderStatus | null>(null);
  const [pages, setPages] = useState<StatusPages>({
    [OrderStatus.PAUSE]: 1,
    [OrderStatus.PROCESS]: 1,
    [OrderStatus.FINISH]: 1,
  });
  const [hasMore, setHasMore] = useState<StatusHasMore>({
    [OrderStatus.PAUSE]: false,
    [OrderStatus.PROCESS]: false,
    [OrderStatus.FINISH]: false,
  });
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const orderUpdateInFlight = useRef(false);
  const orderService = useMemo(() => new OrderService(), []);
  const orderFetchSequence = useRef(0);

  const loadOrders = useCallback(async () => {
    const fetchSequence = ++orderFetchSequence.current;
    if (!authMember) {
      dispatch(setPausedOrders([]));
      dispatch(setProcessOrders([]));
      dispatch(setFinishedOrders([]));
      setIsLoading(false);
      return false;
    }

    setIsLoading(true);
    setLoadFailed(false);
    const request = (orderStatus: OrderInquiry["orderStatus"]) =>
      orderService.getMyOrders({
        orderStatus,
        page: 1,
        limit: ORDERS_PAGE_SIZE,
      });

    try {
      const [paused, processing, finished] = await Promise.all([
        request(OrderStatus.PAUSE),
        request(OrderStatus.PROCESS),
        request(OrderStatus.FINISH),
      ]);

      if (fetchSequence !== orderFetchSequence.current) return false;

      dispatch(setPausedOrders(paused));
      dispatch(setProcessOrders(processing));
      dispatch(setFinishedOrders(finished));
      setPages({
        [OrderStatus.PAUSE]: 1,
        [OrderStatus.PROCESS]: 1,
        [OrderStatus.FINISH]: 1,
      });
      setHasMore({
        [OrderStatus.PAUSE]: paused.length === ORDERS_PAGE_SIZE,
        [OrderStatus.PROCESS]: processing.length === ORDERS_PAGE_SIZE,
        [OrderStatus.FINISH]: finished.length === ORDERS_PAGE_SIZE,
      });
      return true;
    } catch (error: unknown) {
      if (fetchSequence !== orderFetchSequence.current) return false;

      setLoadFailed(true);
      await sweetErrorHandling(error, "Unable to load your orders right now.");
      return false;
    } finally {
      if (fetchSequence === orderFetchSequence.current) {
        setIsLoading(false);
      }
    }
  }, [authMember, dispatch, orderService]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders, orderBuilder]);

  const ordersByStatus: Record<OrderStatus, Order[]> = {
    [OrderStatus.PAUSE]: pausedOrders,
    [OrderStatus.PROCESS]: processOrders,
    [OrderStatus.FINISH]: finishedOrders,
    [OrderStatus.DELETE]: [],
  };
  const activeOrders = ordersByStatus[activeStatus];

  const handleLoadMore = async () => {
    if (loadingMoreStatus || isLoading) return;

    const nextPage = pages[activeStatus] + 1;
    setLoadingMoreStatus(activeStatus);
    try {
      const nextOrders = await orderService.getMyOrders({
        orderStatus: activeStatus,
        page: nextPage,
        limit: ORDERS_PAGE_SIZE,
      });
      const currentOrders = ordersByStatus[activeStatus];
      const combinedOrders = [
        ...currentOrders,
        ...nextOrders.filter(
          (nextOrder) =>
            !currentOrders.some((currentOrder) => currentOrder._id === nextOrder._id),
        ),
      ];

      if (activeStatus === OrderStatus.PAUSE) {
        dispatch(setPausedOrders(combinedOrders));
      } else if (activeStatus === OrderStatus.PROCESS) {
        dispatch(setProcessOrders(combinedOrders));
      } else {
        dispatch(setFinishedOrders(combinedOrders));
      }
      setPages((current) => ({ ...current, [activeStatus]: nextPage }));
      setHasMore((current) => ({
        ...current,
        [activeStatus]: nextOrders.length === ORDERS_PAGE_SIZE,
      }));
    } catch (error: unknown) {
      await sweetErrorHandling(error, "Unable to load more orders right now.");
    } finally {
      setLoadingMoreStatus(null);
    }
  };

  const handleOrderUpdate = async (order: Order, nextStatus: OrderStatus) => {
    if (orderUpdateInFlight.current) return;
    orderUpdateInFlight.current = true;
    try {
      const confirmation = await sweetConfirmAlert(
        nextStatus === OrderStatus.DELETE
          ? "Are you sure you want to cancel this order?"
          : nextStatus === OrderStatus.PROCESS
            ? "Continue this order to payment?"
            : "Confirm that you have received this order?",
        nextStatus === OrderStatus.DELETE
          ? "Cancel order"
          : "Confirm order update",
      );
      if (!confirmation) return;

      setPendingOrderId(order._id);
      await orderService.updateOrder({
        orderId: order._id,
        orderStatus: nextStatus,
      });
      if (nextStatus === OrderStatus.PROCESS) setValue("2");
      if (nextStatus === OrderStatus.FINISH) setValue("3");
      setOrderBuilder(new Date());
      await sweetSuccessAlert(
        nextStatus === OrderStatus.DELETE
          ? "Your order has been cancelled."
          : "Your order has been updated.",
      );
    } catch (error: unknown) {
      await sweetErrorHandling(error, "Unable to update this order right now.");
    } finally {
      setPendingOrderId(null);
      orderUpdateInFlight.current = false;
    }
  };

  if (!authMember) {
    return (
      <main className="orders-page">
        <Container className="orders-page-container">
          <section className="orders-empty-state">
            <span className="orders-empty-icon" aria-hidden="true">
              ↗
            </span>
            <h1>Sign in to view your orders</h1>
            <p>Your order history will appear here after you sign in.</p>
            <Button
              component={Link}
              to="/"
              className="orders-button orders-button-primary"
            >
              Back to home
            </Button>
          </section>
        </Container>
      </main>
    );
  }

  return (
    <main className="orders-page">
      <Container className="orders-page-container">
        <div className="orders-heading">
          <div>
            <span className="orders-page-kicker">YOUR ATHLEX ACCOUNT</span>
            <h1>My Orders</h1>
            <p>Track your purchases and view your order history.</p>
          </div>
          <Link className="orders-continue-link" to="/products">
            Continue shopping <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <Tabs
          value={value}
          onChange={(_event, tabValue: string) => setValue(tabValue)}
          className="orders-tabs"
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Order statuses"
        >
          {orderStatuses.map((status, index) => (
            <Tab
              key={status}
              value={String(index + 1)}
              label={`${statusLabels[status]} (${ordersByStatus[status].length})`}
            />
          ))}
        </Tabs>

        <section className="orders-list" aria-live="polite">
          {isLoading ? (
            <div className="orders-state">
              <CircularProgress />
            </div>
          ) : loadFailed ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" onClick={() => void loadOrders()}>
                  Retry
                </Button>
              }
            >
              We couldn't load your orders. Please try again.
            </Alert>
          ) : activeOrders.length ? (
            <>
              {activeOrders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  busy={pendingOrderId === order._id}
                  onUpdate={handleOrderUpdate}
                />
              ))}
              {hasMore[activeStatus] && (
                <div className="orders-load-more">
                  <Button
                    className="orders-button orders-button-secondary"
                    disabled={loadingMoreStatus !== null}
                    onClick={() => void handleLoadMore()}
                  >
                    {loadingMoreStatus === activeStatus ? (
                      <CircularProgress size={18} />
                    ) : (
                      "Load more orders"
                    )}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <section className="orders-empty-state orders-empty-compact">
              <span className="orders-empty-icon" aria-hidden="true">
                ○
              </span>
              <h2>No {statusLabels[activeStatus].toLowerCase()} orders</h2>
              <p>Orders in this section will appear here.</p>
              <Button
                component={Link}
                to="/products"
                className="orders-button orders-button-primary"
              >
                Explore products
              </Button>
            </section>
          )}
        </section>
      </Container>
    </main>
  );
}
