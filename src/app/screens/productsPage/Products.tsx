import React, { FormEvent, useEffect, useRef, useState } from "react";
import { ProductCollection, ProductSize } from "../../lib/enums/product.enum"; //@ts-ignore
import { Product } from "../../lib/types/product";
import SearchIcon from "@mui/icons-material/Search";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";
import { Link } from "react-router-dom";

import { Dispatch } from "@reduxjs/toolkit"; //@ts-ignore
import { setProducts } from "./slice";
import { createSelector } from "reselect";
import { retrieveProducts } from "./selector";
import { useDispatch, useSelector } from "react-redux"; //@ts-ignore
import ProductService from "../../services/ProductService";
import { serverApi } from "../../lib/config";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setProducts: (data: Product[]) => dispatch(setProducts(data)),
});
const productsRetriever = createSelector(retrieveProducts, (products) => ({
  products,
}));

type CategoryFilter = "ALL" | ProductCollection;
type GenderFilter = "All" | "Male" | "Female" | "Unisex";
type SortOption = "newest" | "cheapest" | "popular";

const WISHLIST_STORAGE_KEY = "athlex-shop-wishlist";
const CART_STORAGE_KEY = "athlex-shop-cart";

const categories: { label: string; value: CategoryFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Gym Clothes", value: ProductCollection.CLOTHES },
  { label: "Equipment", value: ProductCollection.EQUIPMENT },
  { label: "Supplements", value: ProductCollection.SUPPLEMENT },
];

const genderOptions: GenderFilter[] = ["All", "Male", "Female", "Unisex"];

function readStoredIds(storageKey: string): string[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    return Array.isArray(stored)
      ? stored.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

function persistStoredIds(storageKey: string, ids: string[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Keep the current session usable when browser storage is unavailable.
  }
}

function formatProductMeasure(product: Product): string {
  if (
    product.productCollection === ProductCollection.SUPPLEMENT &&
    product.productVolume > 0
  ) {
    return `${product.productVolume} g`;
  }

  const sizeLabels: Record<ProductSize, string> = {
    [ProductSize.SMALL]: "Small",
    [ProductSize.NORMAL]: "Standard size",
    [ProductSize.LARGE]: "Large",
  };

  return sizeLabels[product.productSize] || "Standard size";
}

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

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("ALL");
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [searchInput, setSearchInput] = useState("");
  const defaultProducts = useRef<Product[]>([]);
  const searchRequestId = useRef(0);
  const activeSearch = useRef("");
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStoredIds(WISHLIST_STORAGE_KEY),
  );
  const [cartIds, setCartIds] = useState<string[]>(() =>
    readStoredIds(CART_STORAGE_KEY),
  );

  const newArrivalIds = new Set(
    [...products]
      .sort(
        (first, second) =>
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime(),
      )
      .slice(0, 4)
      .map((product) => product._id),
  );

  useEffect(() => {
    new ProductService()
      .getProducts({ page: 1, limit: 100, order: "productViews" })
      .then((fetchedProducts) => {
        const uniqueProducts = Array.from(
          new Map<string, Product>(
            fetchedProducts.map(
              (product) => [product._id, product] as [string, Product],
            ),
          ).values(),
        );
        defaultProducts.current = uniqueProducts;
        if (!activeSearch.current.trim()) setProducts(uniqueProducts);
      })
      .catch((error) => console.error("Could not load shop products:", error));
  }, []);

  useEffect(() => {
    const requestId = ++searchRequestId.current;
    const query = searchInput.trim();

    if (!query) {
      setProducts(defaultProducts.current);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      new ProductService()
        .getProducts({
          page: 1,
          limit: 100,
          order: "productViews",
          search: query,
        })
        .then((fetchedProducts) => {
          if (requestId !== searchRequestId.current) return;
          setProducts(
            Array.from(
              new Map<string, Product>(
                fetchedProducts.map(
                  (product) => [product._id, product] as [string, Product],
                ),
              ).values(),
            ),
          );
        })
        .catch((error) => {
          if (requestId === searchRequestId.current) {
            console.error("Could not search shop products:", error);
          }
        });
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  useEffect(() => {
    persistStoredIds(WISHLIST_STORAGE_KEY, wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    persistStoredIds(CART_STORAGE_KEY, cartIds);
  }, [cartIds]);

  const isClothesCategory = activeCategory === ProductCollection.CLOTHES;
  const visibleProducts = products
    .filter((product) => {
      const matchesCategory =
        activeCategory === "ALL" ||
        product.productCollection === activeCategory;
      const searchableText = [
        product.productName,
        product.productDesc || "",
        getCategoryLabel(product.productCollection),
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !searchInput.trim() ||
        searchableText.includes(searchInput.trim().toLowerCase());

      // Existing product records have no gender field; apparel is unisex by default.
      const productGender: GenderFilter = "Unisex";
      const matchesGender =
        !isClothesCategory ||
        genderFilter === "All" ||
        genderFilter === "Unisex" ||
        productGender === "Unisex";

      return matchesCategory && matchesSearch && matchesGender;
    })
    .sort((first, second) => {
      if (sortBy === "cheapest") {
        return first.productPrice - second.productPrice;
      }

      if (sortBy === "popular") {
        return second.productViews - first.productViews;
      }

      const dateDifference =
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime();
      if (dateDifference !== 0) return dateDifference;
      return (
        Number(newArrivalIds.has(second._id)) -
        Number(newArrivalIds.has(first._id))
      );
    });

  const handleCategoryChange = (category: CategoryFilter) => {
    setActiveCategory(category);
    setGenderFilter("All");
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((currentIds) => {
      const nextIds = currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId];
      return nextIds;
    });
  };

  const addToCart = (productId: string) => {
    setCartIds((currentIds) => {
      return [...currentIds, productId];
    });
  };

  const clearFilters = () => {
    setActiveCategory("ALL");
    setGenderFilter("All");
    setSortBy("newest");
    setSearchInput("");
  };

  return (
    <main className="products athlex-shop-page">
      <div className="shop-page-content">
        <header className="shop-page-header">
          <span className="shop-page-kicker">ATHLEX PERFORMANCE</span>
          <h1>Products</h1>
          <p>Browse everything — from apparel to sports nutrition</p>

          <form className="shop-search" role="search" onSubmit={(event: FormEvent<HTMLFormElement>) => event.preventDefault()}>
            <input
              type="search"
              value={searchInput}
              onChange={(event) => {
                activeSearch.current = event.target.value;
                setSearchInput(event.target.value);
              }}
              placeholder="Search products"
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search">
              <SearchIcon />
            </button>
          </form>
        </header>

        <nav className="shop-category-tabs" aria-label="Product categories">
          {categories.map((category) => (
            <button
              type="button"
              key={category.value}
              className={
                activeCategory === category.value ? "is-selected" : undefined
              }
              aria-pressed={activeCategory === category.value}
              onClick={() => handleCategoryChange(category.value)}
            >
              {category.label}
            </button>
          ))}
        </nav>

        <div className="shop-filter-row">
          {isClothesCategory && (
            <div className="shop-gender-filter" aria-label="Filter by gender">
              {genderOptions.map((gender) => (
                <button
                  type="button"
                  key={gender}
                  className={
                    genderFilter === gender ? "is-selected" : undefined
                  }
                  aria-pressed={genderFilter === gender}
                  onClick={() => setGenderFilter(gender)}
                >
                  {gender}
                </button>
              ))}
            </div>
          )}

          <label className="shop-sort-control">
            <span>Sort by</span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
            >
              <option value="newest">Newest</option>
              <option value="cheapest">Cheapest</option>
              <option value="popular">Popular</option>
            </select>
          </label>
        </div>

        <div className="shop-results-summary" aria-live="polite">
          <span>{visibleProducts.length} products</span>
          {cartIds.length > 0 && <span>Cart · {cartIds.length}</span>}
        </div>

        {visibleProducts.length > 0 ? (
          <div className="shop-product-grid">
            {visibleProducts.map((product) => {
              const isNew = newArrivalIds.has(product._id);
              const isLimited = !isNew && product.productLeftCount <= 10;
              const isWishlisted = wishlistIds.includes(product._id);
              const cartQuantity = cartIds.filter(
                (id) => id === product._id,
              ).length;

              return (
                <article className="shop-product-card" key={product._id}>
                  <div className="shop-product-image-wrap">
                    {product.productImages?.[0] ? (
                      <Link
                        className="shop-product-image-link"
                        to={`/products/${product._id}`}
                        aria-label={`View ${product.productName}`}
                      >
                        <img
                          className="shop-product-image"
                          src={`${serverApi.replace(/\/+$/, "")}/${product.productImages[0].replace(/^\/+/, "")}`}
                          alt={product.productName}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.visibility = "hidden";
                          }}
                        />
                      </Link>
                    ) : (
                      <Link
                        className="shop-product-image-link"
                        to={`/products/${product._id}`}
                        aria-label={`View ${product.productName}`}
                      >
                        <div className="shop-product-image-placeholder">
                          ATHLEX
                        </div>
                      </Link>
                    )}

                    {(isNew || isLimited) && (
                      <span className="shop-product-badge">
                        {isNew ? "New" : "Limited"}
                      </span>
                    )}

                    <button
                      type="button"
                      className={`shop-icon-button shop-wishlist-button${
                        isWishlisted ? " is-active" : ""
                      }`}
                      aria-label={
                        isWishlisted
                          ? `Remove ${product.productName} from wishlist`
                          : `Add ${product.productName} to wishlist`
                      }
                      aria-pressed={isWishlisted}
                      onClick={() => toggleWishlist(product._id)}
                    >
                      {isWishlisted ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                    </button>

                    <button
                      type="button"
                      className={`shop-icon-button shop-cart-button${
                        cartQuantity > 0 ? " is-added" : ""
                      }`}
                      aria-label={`Add ${product.productName} to cart`}
                      title={
                        cartQuantity > 0
                          ? `${cartQuantity} in cart — add another`
                          : "Add to cart"
                      }
                      onClick={() => addToCart(product._id)}
                    >
                      {cartQuantity > 0 ? (
                        <CheckIcon />
                      ) : (
                        <AddShoppingCartIcon />
                      )}
                      {cartQuantity > 0 && (
                        <span className="shop-cart-quantity">
                          {cartQuantity}
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="shop-product-info">
                    <span className="shop-product-category">
                      {getCategoryLabel(product.productCollection)}
                    </span>
                    <h2>
                      <Link
                        className="shop-product-name-link"
                        to={`/products/${product._id}`}
                      >
                        {product.productName}
                      </Link>
                    </h2>
                    <div className="shop-product-meta">
                      <span>{formatProductMeasure(product)}</span>
                      <strong>${product.productPrice.toFixed(2)}</strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="shop-empty-state">
            <h2>No products found</h2>
            <p>Try another search or clear your filters.</p>
            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
