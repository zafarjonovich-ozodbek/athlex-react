import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import AddShoppingCartOutlinedIcon from "@mui/icons-material/AddShoppingCartOutlined";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { ProductCollection } from "../../lib/enums/product.enum";
import { Product } from "../../lib/types/product";
import { Member } from "../../lib/types/member";
import { AppDispatch } from "../../store";
import { serverApi } from "../../lib/config";
import ProductService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import { setAdmin, setChosenProduct } from "./slice";
import { retrieveAdmin, retrieveChosenProduct } from "./selector";

const CART_STORAGE_KEY = "athlex-shop-cart";

const chosenProductRetriever = createSelector(
  retrieveChosenProduct,
  (chosenProduct) => ({ chosenProduct }),
);
const adminRetriever = createSelector(retrieveAdmin, (admin) => ({ admin }));

function getCategoryLabel(collection: ProductCollection): string {
  switch (collection) {
    case ProductCollection.CLOTHES:
      return "Gym clothes";
    case ProductCollection.EQUIPMENT:
      return "Equipment";
    case ProductCollection.SUPPLEMENT:
      return "Supplements";
    default:
      return "Other";
  }
}

function getProductMeasure(product: Product): string {
  if (
    product.productCollection === ProductCollection.SUPPLEMENT &&
    product.productVolume > 0
  ) {
    return `${product.productVolume} g`;
  }
  return product.productSize;
}

function getImageUrl(path: string): string {
  return `${serverApi.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

function readCartIds(): string[] {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(stored)
      ? stored.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export default function ChosenProduct() {
  const { productId } = useParams<{ productId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { chosenProduct } = useSelector(chosenProductRetriever);
  const { admin } = useSelector(adminRetriever);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setSelectedImageIndex(0);
    setQuantity(1);
    setRelatedProducts([]);
    dispatch(setChosenProduct(null));

    const productService = new ProductService();
    productService
      .getProduct(productId)
      .then((product) => {
        if (isCurrent) dispatch(setChosenProduct(product));
      })
      .catch((error) => {
        console.error("Could not load product details:", error);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    new MemberService()
      .getRestaurant()
      .then((member: Member) => {
        if (isCurrent) dispatch(setAdmin(member));
      })
      .catch((error) => {
        console.error("Could not load seller information:", error);
      });

    productService
      .getProducts({ page: 1, limit: 8, order: "productViews" })
      .then((products) => {
        if (isCurrent) {
          setRelatedProducts(
            products
              .filter((product) => product._id !== productId)
              .slice(0, 4),
          );
        }
      })
      .catch((error) => {
        console.error("Could not load related products:", error);
      });

    return () => {
      isCurrent = false;
    };
  }, [dispatch, productId]);

  const addToCart = () => {
    if (!chosenProduct || chosenProduct.productLeftCount < 1) return;

    const cartIds = readCartIds();
    for (let index = 0; index < quantity; index += 1) {
      cartIds.push(chosenProduct._id);
    }

    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartIds));
      setAddedToCart(true);
      window.setTimeout(() => setAddedToCart(false), 1600);
    } catch (error) {
      console.error("Could not update the cart:", error);
    }
  };

  if (isLoading) {
    return (
      <main className="chosen-product-page chosen-product-state">
        Loading product…
      </main>
    );
  }

  if (!chosenProduct) {
    return (
      <main className="chosen-product-page chosen-product-state">
        <p>Product not found.</p>
        <Link to="/products">Back to products</Link>
      </main>
    );
  }

  const category = getCategoryLabel(chosenProduct.productCollection);
  const measure = getProductMeasure(chosenProduct);
  const images = chosenProduct.productImages || [];
  const selectedImage = images[selectedImageIndex];
  const inStock = chosenProduct.productLeftCount > 0;

  return (
    <main className="chosen-product-page">
      <div className="chosen-product-content">
        <nav className="chosen-product-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Products</Link>
          <span>/</span>
          <Link to="/products">{category}</Link>
          <span>/</span>
          <span aria-current="page">{chosenProduct.productName}</span>
        </nav>

        <div className="chosen-product-layout">
          <section className="chosen-product-gallery" aria-label="Product images">
            <div className="chosen-product-main-image">
              {selectedImage ? (
                <img
                  key={selectedImage}
                  src={getImageUrl(selectedImage)}
                  alt={chosenProduct.productName}
                />
              ) : (
                <div className="chosen-product-image-placeholder">ATHLEX</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="chosen-product-thumbnails">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    className={index === selectedImageIndex ? "is-selected" : ""}
                    type="button"
                    aria-label={`Show product image ${index + 1}`}
                    aria-pressed={index === selectedImageIndex}
                    onClick={() => setSelectedImageIndex(index)}
                  >
                    <img src={getImageUrl(image)} alt="" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="chosen-product-information">
            <span className="chosen-product-category">{category}</span>
            <h1>{chosenProduct.productName}</h1>
            {admin && (admin.memberNick || admin.memberPhone) && (
              <div className="chosen-product-seller">
                {admin.memberNick && <span>{admin.memberNick}</span>}
                {admin.memberNick && admin.memberPhone && <span aria-hidden="true">·</span>}
                {admin.memberPhone && <span>{admin.memberPhone}</span>}
              </div>
            )}

            <div className="chosen-product-stock-row">
              <span className={inStock ? "stock-available" : "stock-unavailable"}>
                <span aria-hidden="true" />
                {inStock ? "In stock" : "Out of stock"}
              </span>
              <span>{chosenProduct.productLeftCount} left</span>
            </div>

            <p className="chosen-product-price">
              ${chosenProduct.productPrice.toFixed(2)}
            </p>
            <p className="chosen-product-description">
              {chosenProduct.productDesc || "Product description is not available."}
            </p>

            <div className="chosen-product-specifications">
              <div>
                <span>Category</span>
                <strong>{category}</strong>
              </div>
              <div>
                <span>{chosenProduct.productCollection === ProductCollection.SUPPLEMENT ? "Weight" : "Size"}</span>
                <strong>{measure}</strong>
              </div>
            </div>

            <div className="chosen-product-purchase">
              <div className="chosen-product-quantity" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  <RemoveIcon fontSize="small" />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= chosenProduct.productLeftCount}
                  onClick={() =>
                    setQuantity((value) =>
                      Math.min(chosenProduct.productLeftCount, value + 1),
                    )
                  }
                >
                  <AddIcon fontSize="small" />
                </button>
              </div>
              <button
                className="chosen-product-add-button"
                type="button"
                disabled={!inStock}
                onClick={addToCart}
              >
                <AddShoppingCartOutlinedIcon />
                {addedToCart ? "Added to cart" : "Add to cart"}
              </button>
            </div>

            <details className="chosen-product-details">
              <summary>Product details</summary>
              <dl>
                <div>
                  <dt>Category</dt>
                  <dd>{category}</dd>
                </div>
                <div>
                  <dt>{chosenProduct.productCollection === ProductCollection.SUPPLEMENT ? "Weight" : "Size"}</dt>
                  <dd>{measure}</dd>
                </div>
                <div>
                  <dt>Available quantity</dt>
                  <dd>{chosenProduct.productLeftCount}</dd>
                </div>
              </dl>
            </details>
          </section>
        </div>

        {relatedProducts.length > 0 && (
          <section className="chosen-related-products">
            <div className="chosen-related-heading">
              <span>Discover more</span>
              <h2>Related products</h2>
            </div>
            <div className="chosen-related-grid">
              {relatedProducts.map((product) => (
                <Link
                  className="chosen-related-card"
                  key={product._id}
                  to={`/products/${product._id}`}
                >
                  <div className="shop-product-image-wrap">
                    {product.productImages?.[0] ? (
                      <img
                        className="shop-product-image"
                        src={getImageUrl(product.productImages[0])}
                        alt={product.productName}
                        loading="lazy"
                      />
                    ) : (
                      <div className="shop-product-image-placeholder">ATHLEX</div>
                    )}
                  </div>
                  <div className="shop-product-info">
                    <span className="shop-product-category">
                      {getCategoryLabel(product.productCollection)}
                    </span>
                    <h2>{product.productName}</h2>
                    <div className="shop-product-meta">
                      <span>{getProductMeasure(product)}</span>
                      <strong>${product.productPrice.toFixed(2)}</strong>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
