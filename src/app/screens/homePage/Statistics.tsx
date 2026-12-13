import React from "react";
import { Box, Container, Stack } from "@mui/material";
import Divider from "../../components/divider";

export default function Statistics() {
  return (
    <div className={"static-frame"}>
      <Container>
        <Stack className={"info"}>
          <Stack className={"static-box"}>
            <Box className={"static-num"}>7</Box>
            <Box className={"static-text"}>Store</Box>
          </Stack>

          <Divider height="64" width="2" bg="var(--athlex-accent)" />

          <Stack className={"static-box"}>
            <Box className={"static-num"}>8</Box>
            <Box className={"static-text"}>Experience</Box>
          </Stack>

          <Divider height="64" width="2" bg="var(--athlex-accent)" />

          <Stack className={"static-box"}>
            <Box className={"static-num"}>500+</Box>
            <Box className={"static-text"}>Products</Box>
          </Stack>

          <Divider height="64" width="2" bg="var(--athlex-accent)" />

          <Stack className={"static-box"}>
            <Box className={"static-num"}>2000+</Box>
            <Box className={"static-text"}>Clients</Box>
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
