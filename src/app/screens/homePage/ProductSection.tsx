import { Product } from "../../lib/types/product";
import { Link } from "react-router-dom";

interface ProductSectionProps {
  title: string;
  kicker: string;
  products: Product[];
}

export default function ProductSection({ title, kicker, products }: ProductSectionProps) {
  return (
    <section className="home-product-section" aria-label={title}>
      <div className="home-section-container">
        <div className="section-heading">
          <div>
            <span className="section-kicker">{kicker}</span>
            <h2>{title}</h2>
          </div>
          <Link className="text-link" to="/products">View all <span aria-hidden="true">↗</span></Link>
        </div>
        {products.length > 0 ? (
          <div className="home-product-grid">
            {products.slice(0, 4).map((product) => (
              <Link className="home-product-card" to={`/products/${product._id}`} key={product._id}>
                <div className="home-product-image">
                  {product.productImages?.[0] ? (
                    <img src={product.productImages[0]} alt={product.productName} />
                  ) : (
                    <span className="product-image-placeholder" aria-hidden="true">ATHLEX</span>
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
          <div className="home-empty-state">Products will appear here when available.</div>
        )}
      </div>
    </section>
  );
}
