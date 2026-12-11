import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Link } from "react-router-dom";
import AspectRatio from "@mui/joy/AspectRatio";
import Card from "@mui/joy/Card";
import CardOverflow from "@mui/joy/CardOverflow";
import Typography from "@mui/joy/Typography";
import { CssVarsProvider } from "@mui/joy/styles";

import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveNewProducts } from "./selector"; // selector
import { Product } from "../../lib/types/product";
import { serverApi } from "../../lib/config";
import { ProductCollection } from "../../lib/enums/product.enum";

/** REDUX SLICE & SELECTOR*/
// DEFINE "selector +data"
const newProductsRetriever = createSelector(
  retrieveNewProducts,
  (newProducts) => ({ newProducts }), // selector
);

export default function NewProducts() {
  const { newProducts } = useSelector(newProductsRetriever);

  return (
    <div className={"new-products-frame"}>
      <Container>
        <Stack className={"main"}>
          <div className="home-product-heading">
            <div>
              <span className="home-product-kicker">Just landed</span>
              <Box className={"category-title"}>New arrivals</Box>
            </div>
            <Link className="home-products-view-all" to="/products">
              View all <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <Stack className={"cards-frame"}>
            <CssVarsProvider>
              {newProducts.length !== 0 ? (
                newProducts.map((product: Product) => {
                  const imagePath = product.productImages[0] // product.productImage'larni 1-img ni olib berish
                    ? `${serverApi.replace(/\/+$/, "")}/${product.productImages[0].replace(/^\/+/, "")}`
                    : undefined;

                  const sizeVolume =
                    product.productCollection === ProductCollection.SUPPLEMENT &&
                    product.productVolume > 0
                      ? `${product.productVolume} g`
                      : product.productSize;

                  return (
                    <Link
                      className="home-backend-product-link"
                      to={`/products/${product._id}`}
                      key={product._id}
                    >
                      <Card variant="outlined" className="card">
                        <CardOverflow>
                          <AspectRatio ratio="0.86">
                            <img src={imagePath} alt={product.productName} />
                          </AspectRatio>
                        </CardOverflow>

                        <CardOverflow variant="soft" className="product-detail">
                          <Stack className="info">
                            <Stack
                              className="product-info-row"
                              flexDirection={"row"}
                            >
                              <Typography className="title" noWrap>
                                {product.productName}
                              </Typography>
                              <Typography className="price">
                                ${product.productPrice.toFixed(2)}
                              </Typography>
                            </Stack>
                            <Typography className="product-measure">
                              {sizeVolume}
                            </Typography>
                          </Stack>
                        </CardOverflow>
                      </Card>
                    </Link>
                  );
                })
              ) : (
                <Box className="no-data">New products are not available!</Box>
              )}
            </CssVarsProvider>
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
