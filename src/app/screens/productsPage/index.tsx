import { Route, Switch, useRouteMatch } from "react-router-dom"; //@ts-ignore
import ChosenProduct from "./ChosenProduct";
import Products from "./Products"; //@ts-ignore
import HomeNavbar from "../../components/headers/HomeNavbar"; //@ts-ignore
import "../../../css/products.css";
import { Member } from "../../lib/types/member";

interface ProductsPageProps {
  authMember: Member | null;
  onSignupOpen: () => void;
  setLoginOpen: (open: boolean) => void;
  handleLogoutRequest: () => Promise<void>;
}

export default function ProductsPage({
  authMember,
  onSignupOpen,
  setLoginOpen,
  handleLogoutRequest,
}: ProductsPageProps) {
  const products = useRouteMatch();
  console.log("products:", products);

  return (
    <>
      <HomeNavbar
        authMember={authMember}
        onSignupOpen={onSignupOpen}
        setLoginOpen={setLoginOpen}
        handleLogoutRequest={handleLogoutRequest}
      />
      <div className={"products-page"}>
        <Switch>
          <Route path={`${products.path}/:productId`}>
            <ChosenProduct />
          </Route>
          <Route path={`${products.path}`}>
            <Products />
          </Route>
        </Switch>
      </div>
    </>
  );
}
