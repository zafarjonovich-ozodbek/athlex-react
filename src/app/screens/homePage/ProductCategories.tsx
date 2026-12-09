import { Container } from "@mui/material";
import { Link } from "react-router-dom";
import { ProductCollection } from "../../lib/enums/product.enum";

const categories = [
  { title: "Gym Wear", collection: ProductCollection.CLOTHES, position: "72% 56%" },
  { title: "Equipment", collection: ProductCollection.EQUIPMENT, position: "98% 70%" },
  { title: "Supplements", collection: ProductCollection.SUPPLEMENT, position: "83% 64%" },
  { title: "Other", collection: ProductCollection.OTHER, position: "60% 55%" },
];

export default function ProductCategories() {
  const image = `${process.env.PUBLIC_URL}/img/IMG_3090.PNG`;

  return (
    <section className="home-categories" aria-labelledby="categories-title">
      <Container className="home-section-container">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Find your fit</span>
            <h2 id="categories-title">Shop by category</h2>
          </div>
          <p>Everyday essentials for training, recovery, and everything between.</p>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              className={`category-card category-card-${index + 1}`}
              key={category.collection}
              to="/products"
              style={{ backgroundImage: `url("${image}")`, backgroundPosition: category.position }}
            >
              <span className="category-card-shade" />
              <span className="category-card-copy">
                <span>{category.title}</span>
                <span className="category-card-action">Explore <span aria-hidden="true">↗</span></span>
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
