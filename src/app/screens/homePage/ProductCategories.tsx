import { Container } from "@mui/material";
import { Link } from "react-router-dom";
import { ProductCollection } from "../../lib/enums/product.enum";

const categories = [
  {
    title: "Gym Wear",
    collection: ProductCollection.CLOTHES,
    image: "/img/training-partners.jpg",
  },
  {
    title: "Equipment",
    collection: ProductCollection.EQUIPMENT,
    image: "/img/dumbbells.jpg",
  },
  {
    title: "Supplements",
    collection: ProductCollection.SUPPLEMENT,
    image: "/img/whey-protein.jpg",
  },
  {
    title: "Other",
    collection: ProductCollection.OTHER,
    image: "/img/apparel-flatlay.jpg",
  },
];

export default function ProductCategories() {
  return (
    <section className="home-categories" aria-labelledby="categories-title">
      <Container className="home-section-container">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Find your fit</span>
            <h2 id="categories-title">Shop by category</h2>
          </div>
          <p>
            Everyday essentials for training, recovery, and everything between.
          </p>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              className={`category-card category-card-${index + 1}`}
              key={category.collection}
              to={`/products?collection=${category.collection}`}
              style={{
                //@ts-ignore
                backgroundImage: `url("${process.env.PUBLIC_URL}${category.image}")`,
                backgroundPosition: "center",
              }}
            >
              <span className="category-card-shade" />
              <span className="category-card-copy">
                <span>{category.title}</span>
                <span className="category-card-action">
                  Explore <span aria-hidden="true">↗</span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
