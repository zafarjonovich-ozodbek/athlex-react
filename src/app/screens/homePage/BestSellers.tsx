import { mockBestSellers } from "./mockProducts";
import ProductSection from "./ProductSection";

export default function BestSellers() {
  return <ProductSection title="Best sellers" kicker="Customer favorites" products={mockBestSellers} />;
}
