import { useSelector } from "react-redux";
import { RootState } from "../../store";
import ProductSection from "./ProductSection";

export default function BestSellers() {
  const products = useSelector((state: RootState) => state.homePage.bestSellers);
  return <ProductSection title="Best sellers" kicker="Customer favorites" products={products} />;
}
