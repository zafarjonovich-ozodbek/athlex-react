import { mockNewArrivals } from "./mockProducts";
import ProductSection from "./ProductSection";

export default function NewProducts() {
  return <ProductSection title="New arrivals" kicker="Just landed" products={mockNewArrivals} />;
}
