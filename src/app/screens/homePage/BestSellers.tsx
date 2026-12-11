import { Link } from "react-router-dom";
import {
  ProductCollection,
  ProductSize,
  ProductStatus,
} from "../../lib/enums/product.enum";
import { Product } from "../../lib/types/product";

const mockDate = new Date("2026-12-01T00:00:00.000Z");

export const mockBestSellers: Product[] = [
  {
    _id: "mock-best-activewear-set",
    productStatus: ProductStatus.PROCESS,
    productCollection: ProductCollection.CLOTHES,
    productName: "Studio Activewear Set",
    productPrice: 58,
    productLeftCount: 24,
    productSize: ProductSize.NORMAL,
    productVolume: 0,
    productDesc: "Versatile activewear for gym and studio sessions.",
    productImages: ["/img/training-partners.jpg"],
    productViews: 0,
    createdAt: mockDate,
    upadtedAt: mockDate,
  },
  {
    _id: "mock-best-running-shoe",
    productStatus: ProductStatus.PROCESS,
    productCollection: ProductCollection.CLOTHES,
    productName: "Pace Running Shoe",
    productPrice: 92,
    productLeftCount: 14,
    productSize: ProductSize.NORMAL,
    productVolume: 0,
    productDesc: "Lightweight trainer for daily road runs.",
    productImages: ["/img/training-shoes.jpg"],
    productViews: 0,
    createdAt: mockDate,
    upadtedAt: mockDate,
  },
  {
    _id: "mock-best-dumbbells",
    productStatus: ProductStatus.PROCESS,
    productCollection: ProductCollection.EQUIPMENT,
    productName: "Strength Dumbbell Set",
    productPrice: 72,
    productLeftCount: 7,
    productSize: ProductSize.NORMAL,
    productVolume: 0,
    productDesc: "Compact dumbbells for strength sessions.",
    productImages: ["/img/dumbbells.jpg"],
    productViews: 0,
    createdAt: mockDate,
    upadtedAt: mockDate,
  },
  {
    _id: "mock-best-whey-chocolate",
    productStatus: ProductStatus.PROCESS,
    productCollection: ProductCollection.SUPPLEMENT,
    productName: "Whey Protein · Chocolate",
    productPrice: 44,
    productLeftCount: 11,
    productSize: ProductSize.NORMAL,
    productVolume: 900,
    productDesc: "Chocolate whey protein powder for everyday recovery.",
    productImages: ["/img/whey-protein.jpg"],
    productViews: 0,
    createdAt: mockDate,
    upadtedAt: mockDate,
  },
];

export default function BestSellers() {
  return (
    <section className="home-product-section" aria-label="Best sellers">
      <div className="home-section-container">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Customer favorites</span>
            <h2>Best sellers</h2>
          </div>
          <Link className="text-link" to="/products">
            View all <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {mockBestSellers.length > 0 ? (
          <div className="home-product-grid">
            {mockBestSellers.slice(0, 4).map((product) => (
              <Link
                className="home-product-card"
                to={`/products/${product._id}`}
                key={product._id}
              >
                <div className="home-product-image">
                  {product.productImages?.[0] ? (
                    <img
                      src={product.productImages[0]}
                      alt={product.productName}
                    />
                  ) : (
                    <span
                      className="product-image-placeholder"
                      aria-hidden="true"
                    >
                      ATHLEX
                    </span>
                  )}
                </div>
                <div className="home-product-info">
                  <div>
                    <h3>{product.productName}</h3>
                    <p>{product.productSize}</p>
                  </div>
                  <strong>${product.productPrice.toFixed(2)}</strong>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="home-empty-state">
            Products will appear here when available.
          </div>
        )}
      </div>
    </section>
  );
}
