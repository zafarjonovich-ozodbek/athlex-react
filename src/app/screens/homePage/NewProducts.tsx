import { useSelector } from "react-redux";
import { RootState } from "../../store";
import ProductSection from "./ProductSection";

export default function NewProducts() {
  const products = useSelector((state: RootState) => state.homePage.newProducts);
  return <ProductSection title="New arrivals" kicker="Just landed" products={products} />;
}
