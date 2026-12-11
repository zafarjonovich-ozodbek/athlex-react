import { Link } from "react-router-dom";
import {
  ProductCollection,
  ProductSize,
  ProductStatus,
} from "../../lib/enums/product.enum";
import { Product } from "../../lib/types/product";

const mockDate = new Date("2026-12-01T00:00:00.000Z");

export const mockNewArrivals: Product[] = [
  {
    _id: "mock-new-training-tee",
    productStatus: ProductStatus.PROCESS,
    productCollection: ProductCollection.CLOTHES,
    productName: "Everyday Training Set",
    productPrice: 48,
    productLeftCount: 18,
    productSize: ProductSize.NORMAL,
    productVolume: 0,
    productDesc: "Lightweight training apparel set.",
    productImages: ["/img/apparel-flatlay.jpg"],
    productViews: 0,
    createdAt: mockDate,
    upadtedAt: mockDate,
  },
  {
    _id: "mock-new-run-trainer",
    productStatus: ProductStatus.PROCESS,
    productCollection: ProductCollection.CLOTHES,
    productName: "Tempo Run Trainer",
    productPrice: 86,
    productLeftCount: 12,
    productSize: ProductSize.NORMAL,
    productVolume: 0,
    productDesc: "Daily running shoe with a cushioned feel.",
    productImages: ["/img/training-shoes.jpg"],
    productViews: 0,
    createdAt: mockDate,
    upadtedAt: mockDate,
  },
  {
    _id: "mock-new-hex-dumbbell",
    productStatus: ProductStatus.PROCESS,
    productCollection: ProductCollection.EQUIPMENT,
    productName: "Hex Dumbbell Pair",
    productPrice: 64,
    productLeftCount: 9,
    productSize: ProductSize.NORMAL,
    productVolume: 0,
    productDesc: "Rubber-coated strength training dumbbells.",
    productImages: ["/img/dumbbells.jpg"],
    productViews: 0,
    createdAt: mockDate,
    upadtedAt: mockDate,
  },
  {
    _id: "mock-new-whey-vanilla",
    productStatus: ProductStatus.PROCESS,
    productCollection: ProductCollection.SUPPLEMENT,
    productName: "Whey Protein · Vanilla",
    productPrice: 42,
    productLeftCount: 16,
    productSize: ProductSize.NORMAL,
    productVolume: 900,
    productDesc: "Vanilla whey protein powder for post-workout shakes.",
    productImages: ["/img/whey-protein.jpg"],
    productViews: 0,
    createdAt: mockDate,
    upadtedAt: mockDate,
  },
];

export default function NewProducts() {
  return (
    <section className="home-product-section" aria-label="New arrivals">
      <div className="home-section-container">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Just landed</span>
            <h2>New arrivals</h2>
          </div>
          <Link className="text-link" to="/products">
            View all <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {mockNewArrivals.length > 0 ? (
          <div className="home-product-grid">
            {mockNewArrivals.slice(0, 4).map((product) => (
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
