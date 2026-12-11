import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Link } from "react-router-dom";
import { CssVarsProvider } from "@mui/joy/styles";
import Card from "@mui/joy/Card";
import AspectRatio from "@mui/joy/AspectRatio";
import CardOverflow from "@mui/joy/CardOverflow";
import Typography from "@mui/joy/Typography";

import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveBestSellers } from "./selector";
import { Product } from "../../lib/types/product";
import { serverApi } from "../../lib/config";
import { ProductCollection } from "../../lib/enums/product.enum";

/** REDUX SLICE & SELECTOR*/
const bestSellersRetriever = createSelector(
  retrieveBestSellers,
  (bestSellers) => ({ bestSellers }),
);

export default function BestSellers() {
  const { bestSellers } = useSelector(bestSellersRetriever);

  return (
    <div className={"popular-dishes-frame"}>
      <Container>
        <Stack className="popular-section">
          <div className="home-product-heading">
            <div>
              <span className="home-product-kicker">Popular picks</span>
              <Box className="category-title">Best Sellers</Box>
            </div>
            <Link className="home-products-view-all" to="/products">
              View all <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <CssVarsProvider>
            <Stack direction="row" className="cards-frame">
              {bestSellers.length > 0 ? (
                bestSellers.map((ele: Product) => {
                  const imagePath = ele.productImages[0]
                    ? `${serverApi.replace(/\/+$/, "")}/${ele.productImages[0].replace(/^\/+/, "")}`
                    : undefined;

                  const measure =
                    ele.productCollection === ProductCollection.SUPPLEMENT &&
                    ele.productVolume > 0
                      ? `${ele.productVolume} g`
                      : ele.productSize;

                  return (
                    <Link
                      className="home-backend-product-link"
                      to={`/products/${ele._id}`}
                      key={ele._id}
                    >
                      <Card className="card">
                        <CardOverflow>
                          <AspectRatio ratio="0.86">
                            {imagePath ? (
                              <img src={imagePath} alt={ele.productName} />
                            ) : (
                              <div className="home-product-image-placeholder">
                                ATHLEX
                              </div>
                            )}
                          </AspectRatio>
                        </CardOverflow>
                        <CardOverflow className="product-detail">
                          <div className="product-info-row">
                            <Typography className="title">
                              {ele.productName}
                            </Typography>
                            <Typography className="price">
                              ${ele.productPrice.toFixed(2)}
                            </Typography>
                          </div>
                          <Typography className="product-measure">
                            {measure}
                          </Typography>
                        </CardOverflow>
                      </Card>
                    </Link>
                  );
                })
              ) : (
                <div className="no-data">
                  Best sellers are not available yet.
                </div>
              )}
            </Stack>
          </CssVarsProvider>
        </Stack>
      </Container>
    </div>
  );
}
