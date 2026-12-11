import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { CssVarsProvider } from "@mui/joy/styles";
import Card from "@mui/joy/Card";
import CardCover from "@mui/joy/CardCover";
import CardContent from "@mui/joy/CardContent";
import CardOverflow from "@mui/joy/CardOverflow";
import JoyStack from "@mui/joy/Stack";
import Typography from "@mui/joy/Typography";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveBestSellers } from "./selector";
import { Product } from "../../lib/types/product";
import { serverApi } from "../../lib/config";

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
          <Box className="category-title">Best Sellers</Box>
          <CssVarsProvider>
            <JoyStack direction="row" className="cards-frame">
              {bestSellers.length > 0 ? (
                bestSellers.map((ele: Product) => {
                  const imagePath = ele.productImages[0]
                    ? `${serverApi}/${ele.productImages[0]}`
                    : undefined;

                  return (
                    <Card className="card" key={ele._id}>
                      <CardCover>
                        {imagePath && (
                          <img src={imagePath} alt={ele.productName} />
                        )}
                      </CardCover>
                      <CardCover className="card-cover" />
                      <CardContent sx={{ justifyContent: "flex-end" }}>
                        <JoyStack
                          direction="row"
                          sx={{ justifyContent: "space-between" }}
                        >
                          <Typography
                            level="h2"
                            fontSize="lg"
                            textColor="#fff"
                            mb={1}
                          >
                            {ele.productName}
                          </Typography>
                          <Typography
                            sx={{
                              fontWeight: "md",
                              color: "neutral.300",
                              alignItems: "center",
                              display: "flex",
                            }}
                          >
                            {ele.productViews}
                            <VisibilityIcon
                              style={{ fontSize: 25, marginLeft: 5 }}
                            />
                          </Typography>
                        </JoyStack>
                      </CardContent>
                      <CardOverflow
                        sx={{
                          display: "flex",
                          gap: 1.5,
                          py: 1.5,
                          px: "var(--Card-padding)",
                          borderTop: "1px solid",
                          height: "60px",
                        }}
                      >
                        <Typography
                          startDecorator={<DescriptionOutlinedIcon />}
                          textColor="neutral.300"
                        >
                          {ele.productDesc}
                        </Typography>
                      </CardOverflow>
                    </Card>
                  );
                })
              ) : (
                <div className="no-data">
                  Best sellers are not available yet.
                </div>
              )}
            </JoyStack>
          </CssVarsProvider>
        </Stack>
      </Container>
    </div>
  );
}
