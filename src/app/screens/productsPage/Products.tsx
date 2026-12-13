import React, { FormEvent, useEffect, useState } from "react";
import { ProductCollection, ProductGender, ProductSize } from "../../lib/enums/product.enum"; //@ts-ignore
import { Product } from "../../lib/types/product";
import SearchIcon from "@mui/icons-material/Search";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";
import { Link, useHistory, useLocation } from "react-router-dom";
import CustomDropdown from "../../components/common/CustomDropdown";

import ProductService from "../../services/ProductService";
import { serverApi } from "../../lib/config";
import useBasket from "../../hooks/useBasket";
import { sweetErrorHandling } from "../../lib/sweetAlert";

type CategoryFilter = "ALL" | ProductCollection;
type GenderFilter = "ALL" | ProductGender;
type SortOption = "newest" | "cheapest" | "popular";

const PAGE_SIZE = 24;
const sortFields: Record<SortOption, string> = {
  newest: "createdAt",
  cheapest: "productPrice",
  popular: "productViews",
};

const WISHLIST_STORAGE_KEY = "athlex-shop-wishlist";

const categories: { label: string; value: CategoryFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Gym Clothes", value: ProductCollection.CLOTHES },
  { label: "Equipment", value: ProductCollection.EQUIPMENT },
  { label: "Supplements", value: ProductCollection.SUPPLEMENT },
  { label: "Other", value: ProductCollection.OTHER },
];

function getCategoryFromSearch(search: string): CategoryFilter {
  const params = new URLSearchParams(search);
  const requestedCategory =
    params.get("collection") || params.get("productCollection");

  return categories.some(({ value }) => value === requestedCategory)
    ? (requestedCategory as CategoryFilter)
    : "ALL";
}

const genderOptions: { value: GenderFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: ProductGender.MALE, label: "Male" },
  { value: ProductGender.FEMALE, label: "Female" },
  { value: ProductGender.UNISEX, label: "Unisex" },
];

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
  const history = useHistory();
  const location = useLocation();
  const { cartItems, addToBasket, totalQuantity, getQuantityInBasket } = useBasket();
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(() =>
    getCategoryFromSearch(location.search),
  );
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const isClothesCategory = activeCategory === ProductCollection.CLOTHES;
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStoredIds(WISHLIST_STORAGE_KEY),
  );

  useEffect(() => {
    const category = getCategoryFromSearch(location.search);
    setActiveCategory(category);
    setGenderFilter("ALL");
    setPage(1);

    const params = new URLSearchParams(location.search);
    const collectionValue =
      params.get("collection") || params.get("productCollection");
    if (collectionValue && category === "ALL") {
      params.delete("collection");
      params.delete("productCollection");
      const search = params.toString();
      history.replace({
        pathname: location.pathname,
        search: search ? `?${search}` : "",
        hash: location.hash,
      });
    }
  }, [history, location.hash, location.pathname, location.search]);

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
    let canceled = false;
    const search = searchInput.trim();

    setLoading(true);
    const timer = window.setTimeout(() => {
      new ProductService()
        .getProducts({
          page,
          limit: PAGE_SIZE,
          order: sortFields[sortBy],
          productCollection: activeCategory === "ALL" ? undefined : activeCategory,
          productGender: isClothesCategory && genderFilter !== "ALL" ? genderFilter : undefined,
          search: search || undefined,
        })
        .then((result) => {
          if (!canceled) setProducts(result);
        })
        .catch((error) => {
          if (canceled) return;
          setProducts([]);
          void sweetErrorHandling(error, "Unable to load products right now.");
        })
        .finally(() => {
          if (!canceled) setLoading(false);
        });
    }, search ? 300 : 0);

    return () => {
      canceled = true;
      window.clearTimeout(timer);
    };
  }, [activeCategory, genderFilter, isClothesCategory, page, searchInput, sortBy]);

  useEffect(() => {
    persistStoredIds(WISHLIST_STORAGE_KEY, wishlistIds);
  }, [wishlistIds]);

  const handleCategoryChange = (category: CategoryFilter) => {
    setActiveCategory(category);
    setGenderFilter("ALL");
    setPage(1);

    const params = new URLSearchParams(location.search);
    params.delete("productCollection");
    if (category === "ALL") params.delete("collection");
    else params.set("collection", category);

    const search = params.toString();
    const nextSearch = search ? `?${search}` : "";
    if (nextSearch !== location.search) {
      history.push({
        pathname: location.pathname,
        search: nextSearch,
        hash: location.hash,
      });
    }
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((currentIds) => {
      const nextIds = currentIds.includes(productId)
        ? currentIds.filter((id) => id !== productId)
        : [...currentIds, productId];
      return nextIds;
    });
  };

  const clearFilters = () => {
    handleCategoryChange("ALL");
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
                setSearchInput(event.target.value);
                setPage(1);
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
              {genderOptions.map(({ value, label }) => (
                <button
                  type="button"
                  key={value}
                  className={
                    genderFilter === value ? "is-selected" : undefined
                  }
                  aria-pressed={genderFilter === value}
                  onClick={() => {
                    setGenderFilter(value);
                    setPage(1);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <div className="shop-sort-control">
            <span>Sort by</span>
            <CustomDropdown
              ariaLabel="Sort products"
              className="shop-sort-dropdown"
              value={sortBy}
              onChange={(value) => {
                setSortBy(value as SortOption);
                setPage(1);
              }}
              options={[
                { value: "newest", label: "Newest" },
                { value: "cheapest", label: "Cheapest" },
                { value: "popular", label: "Popular" },
              ]}
            />
          </div>
        </div>

        <div className="shop-results-summary" aria-live="polite">
          <span>{loading ? "Loading products…" : `${products.length} products`}</span>
          {cartItems.length > 0 && (
            <span>
              Cart · {totalQuantity}
            </span>
          )}
        </div>

        {!loading && products.length > 0 ? (
          <div className="shop-product-grid">
            {products.map((product) => {
              const isNew = newArrivalIds.has(product._id);
              const isLimited = !isNew && product.productLeftCount <= 10;
              const isWishlisted = wishlistIds.includes(product._id);
              const cartQuantity = getQuantityInBasket(product);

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
                      disabled={cartQuantity >= product.productLeftCount}
                      onClick={() => addToBasket(product)}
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
        ) : !loading && (
          <div className="shop-empty-state">
            <h2>No products found</h2>
            <p>Try another search or clear your filters.</p>
            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
        {!loading && (page > 1 || products.length === PAGE_SIZE) && (
          <nav className="shop-pagination" aria-label="Product pages">
            <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>Page {page}</span>
            <button type="button" disabled={products.length < PAGE_SIZE} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </nav>
        )}
      </div>
    </main>
  );
}
